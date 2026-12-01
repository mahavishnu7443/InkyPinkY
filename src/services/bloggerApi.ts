import { getDemoArticles, getDemoBlogInfo } from '../data/demoPosts';
import type {
  Article,
  BlogInfo,
  BloggerBlogResponse,
  BloggerErrorCode,
  BloggerPostRaw,
  BloggerPostsListResponse,
  PaginatedArticles,
} from '../types/blogger';
import { mapBloggerBlogInfo, mapBloggerPostToArticle } from '../utils/bloggerMapper';
import { extractPostIdFromSlug, slugify } from '../utils/slug';

const BLOGGER_API_BASE = 'https://www.googleapis.com/blogger/v3';
const CACHE_TTL_MS = 5 * 60 * 1000;
const DEMO_STORAGE_KEY = 'inkypinky_demo_preview';

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const responseCache = new Map<string, CacheEntry<unknown>>();
const inflightRequests = new Map<string, Promise<unknown>>();

export class BloggerApiError extends Error {
  readonly code: BloggerErrorCode;
  readonly status?: number;

  constructor(code: BloggerErrorCode, message: string, status?: number) {
    super(message);
    this.name = 'BloggerApiError';
    this.code = code;
    this.status = status;
  }
}

function getEnvConfig(): { apiKey: string; blogId: string } {
  const apiKey = ((import.meta.env.VITE_BLOGGER_API_KEY as string | undefined) || '').trim();
  const blogId = ((import.meta.env.VITE_BLOGGER_BLOG_ID as string | undefined) || '').trim();
  return { apiKey, blogId };
}

function isPlaceholder(value: string, placeholders: string[]): boolean {
  if (!value) return true;
  return placeholders.includes(value.toLowerCase());
}

export function hasBloggerCredentials(): boolean {
  const { apiKey, blogId } = getEnvConfig();
  return (
    !isPlaceholder(apiKey, ['your_api_key', 'your_google_blogger_api_key']) &&
    !isPlaceholder(blogId, ['your_blog_id', 'your_blogger_blog_id'])
  );
}

export function isDemoModeEnabled(): boolean {
  if (hasBloggerCredentials()) return false;
  if ((import.meta.env.VITE_ENABLE_DEMO_MODE as string | undefined) === 'true') {
    return true;
  }
  if (typeof window !== 'undefined') {
    try {
      return window.sessionStorage.getItem(DEMO_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  }
  return false;
}

export function setDemoModeEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (enabled) {
      window.sessionStorage.setItem(DEMO_STORAGE_KEY, 'true');
    } else {
      window.sessionStorage.removeItem(DEMO_STORAGE_KEY);
    }
    clearBloggerCache();
  } catch {
    // Ignore storage access errors in restricted environments
  }
}

export function clearBloggerCache(): void {
  responseCache.clear();
  inflightRequests.clear();
}

function assertCredentials(): { apiKey: string; blogId: string } {
  const { apiKey, blogId } = getEnvConfig();
  if (isPlaceholder(apiKey, ['your_api_key', 'your_google_blogger_api_key'])) {
    throw new BloggerApiError(
      'MISSING_API_KEY',
      'Google Blogger API key is missing. Configure VITE_BLOGGER_API_KEY in your environment variables.'
    );
  }
  if (isPlaceholder(blogId, ['your_blog_id', 'your_blogger_blog_id'])) {
    throw new BloggerApiError(
      'MISSING_BLOG_ID',
      'Google Blogger Blog ID is missing. Configure VITE_BLOGGER_BLOG_ID in your environment variables.'
    );
  }
  return { apiKey, blogId };
}

function mapHttpErrorToBloggerError(
  status: number,
  resourceType: 'blog' | 'post' | 'list',
  payload?: { error?: { message?: string; errors?: Array<{ reason?: string }> } }
): BloggerApiError {
  const apiMessage = payload?.error?.message || '';
  const reason = payload?.error?.errors?.[0]?.reason || '';

  if (status === 429 || reason === 'dailyLimitExceeded' || reason === 'userRateLimitExceeded' || reason === 'quotaExceeded') {
    return new BloggerApiError(
      'QUOTA_EXCEEDED',
      'Google Blogger API request limit reached temporarily. Please wait a moment and try again.',
      status
    );
  }

  if (
    status === 400 &&
    (reason === 'keyInvalid' || apiMessage.toLowerCase().includes('api key'))
  ) {
    return new BloggerApiError(
      'INVALID_API_KEY',
      'The configured Google Blogger API key is invalid. Verify VITE_BLOGGER_API_KEY in Google Cloud Console.',
      status
    );
  }

  if (
    status === 403 &&
    (reason === 'accessNotConfigured' ||
      reason === 'ipRefererBlocked' ||
      reason === 'keyInvalid' ||
      apiMessage.toLowerCase().includes('key') ||
      apiMessage.toLowerCase().includes('referer'))
  ) {
    return new BloggerApiError(
      'INVALID_API_KEY',
      'Blogger API access was denied. Ensure Blogger API v3 is enabled and HTTP referrer restrictions allow this domain.',
      status
    );
  }

  if (status === 404) {
    if (resourceType === 'post') {
      return new BloggerApiError(
        'POST_NOT_FOUND',
        'We could not find the requested article. It may have been unpublished or moved.',
        status
      );
    }
    return new BloggerApiError(
      'BLOG_NOT_FOUND',
      'The configured Google Blogger blog could not be found. Verify VITE_BLOGGER_BLOG_ID.',
      status
    );
  }

  return new BloggerApiError(
    'HTTP_ERROR',
    apiMessage || `Unable to retrieve content from Google Blogger (HTTP ${status}).`,
    status
  );
}

async function fetchBloggerJson<T>(
  path: string,
  params: Record<string, string | number | boolean | undefined>,
  resourceType: 'blog' | 'post' | 'list'
): Promise<T> {
  const { apiKey, blogId } = assertCredentials();
  const url = new URL(`${BLOGGER_API_BASE}/blogs/${encodeURIComponent(blogId)}${path}`);

  url.searchParams.set('key', apiKey);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      url.searchParams.set(key, String(value));
    }
  });

  const cacheKey = url.toString();
  const now = Date.now();
  const cached = responseCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.data as T;
  }

  const inflight = inflightRequests.get(cacheKey);
  if (inflight) {
    return inflight as Promise<T>;
  }

  const promise = (async () => {
    let response: Response;
    try {
      response = await fetch(cacheKey, {
        headers: {
          Accept: 'application/json',
        },
      });
    } catch {
      throw new BloggerApiError(
        'NETWORK_ERROR',
        'Unable to connect to Google Blogger. Please check your internet connection and try again.'
      );
    }

    if (!response.ok) {
      let errorPayload: { error?: { message?: string; errors?: Array<{ reason?: string }> } } | undefined;
      try {
        errorPayload = (await response.json()) as typeof errorPayload;
      } catch {
        // Response was not JSON
      }
      throw mapHttpErrorToBloggerError(response.status, resourceType, errorPayload);
    }

    const data = (await response.json()) as T;
    responseCache.set(cacheKey, {
      data,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });
    return data;
  })().finally(() => {
    inflightRequests.delete(cacheKey);
  });

  inflightRequests.set(cacheKey, promise);
  return promise;
}

export async function getBlogInfo(): Promise<BlogInfo> {
  if (isDemoModeEnabled()) {
    return getDemoBlogInfo();
  }
  const raw = await fetchBloggerJson<BloggerBlogResponse>('', {}, 'blog');
  return mapBloggerBlogInfo(raw);
}

export interface GetPostsOptions {
  maxResults?: number;
  pageToken?: string;
  label?: string;
  orderBy?: 'published' | 'updated';
}

export async function getPosts(options: GetPostsOptions = {}): Promise<PaginatedArticles> {
  const { maxResults = 9, pageToken, label, orderBy = 'published' } = options;

  if (isDemoModeEnabled()) {
    const all = getDemoArticles();
    const filtered = label
      ? all.filter((a) =>
          a.labels.some((l) => l.toLowerCase() === label.toLowerCase() || slugify(l) === slugify(label))
        )
      : all;
    const offset = pageToken ? Number(pageToken) || 0 : 0;
    const slice = filtered.slice(offset, offset + maxResults);
    const nextOffset = offset + maxResults < filtered.length ? String(offset + maxResults) : undefined;
    return { articles: slice, nextPageToken: nextOffset };
  }

  const raw = await fetchBloggerJson<BloggerPostsListResponse>(
    '/posts',
    {
      status: 'live',
      fetchBodies: true,
      fetchImages: true,
      orderBy,
      maxResults: Math.min(Math.max(maxResults, 1), 50),
      pageToken,
      labels: label,
    },
    'list'
  );

  return {
    articles: (raw.items || []).map(mapBloggerPostToArticle),
    nextPageToken: raw.nextPageToken,
  };
}

export async function getPostById(postId: string): Promise<Article> {
  const cleanId = postId.trim();
  if (!cleanId) {
    throw new BloggerApiError('POST_NOT_FOUND', 'Article identifier is missing.');
  }

  if (isDemoModeEnabled()) {
    const found = getDemoArticles().find((a) => a.id === cleanId);
    if (!found) {
      throw new BloggerApiError('POST_NOT_FOUND', 'Article not found in demo preview.', 404);
    }
    return found;
  }

  const raw = await fetchBloggerJson<BloggerPostRaw>(
    `/posts/${encodeURIComponent(cleanId)}`,
    {
      fetchImages: true,
    },
    'post'
  );

  return mapBloggerPostToArticle(raw);
}

export async function getPostBySlug(slug: string): Promise<Article> {
  const trimmed = slug.trim();
  if (!trimmed) {
    throw new BloggerApiError('POST_NOT_FOUND', 'Invalid article URL.');
  }

  const extractedId = extractPostIdFromSlug(trimmed);
  if (extractedId) {
    return getPostById(extractedId);
  }

  // Fallback for plain title slugs without encoded post ID: scan recent pages
  const targetSlug = slugify(trimmed);
  let pageToken: string | undefined;
  const maxPagesToScan = 4;

  for (let page = 0; page < maxPagesToScan; page += 1) {
    const result = await getPosts({ maxResults: 25, pageToken });
    const match = result.articles.find(
      (article) =>
        slugify(article.title) === targetSlug ||
        article.slug === trimmed ||
        article.bloggerUrl.toLowerCase().includes(`/${targetSlug}.html`)
    );
    if (match) return match;
    if (!result.nextPageToken) break;
    pageToken = result.nextPageToken;
  }

  throw new BloggerApiError(
    'POST_NOT_FOUND',
    'We could not find an article matching that address.',
    404
  );
}

export async function getPostsByLabel(
  label: string,
  options: Omit<GetPostsOptions, 'label'> = {}
): Promise<PaginatedArticles> {
  return getPosts({ ...options, label });
}

export async function searchPosts(
  query: string,
  options: { pageSize?: number; page?: number } = {}
): Promise<{ articles: Article[]; totalMatching: number; hasMore: boolean }> {
  const cleanQuery = query.trim();
  const pageSize = options.pageSize ?? 9;
  const page = Math.max(1, options.page ?? 1);

  if (!cleanQuery) {
    return { articles: [], totalMatching: 0, hasMore: false };
  }

  if (isDemoModeEnabled()) {
    const lower = cleanQuery.toLowerCase();
    const matched = getDemoArticles().filter(
      (a) =>
        a.title.toLowerCase().includes(lower) ||
        a.excerpt.toLowerCase().includes(lower) ||
        a.contentHtml.toLowerCase().includes(lower) ||
        a.labels.some((l) => l.toLowerCase().includes(lower))
    );
    const start = (page - 1) * pageSize;
    return {
      articles: matched.slice(start, start + pageSize),
      totalMatching: matched.length,
      hasMore: start + pageSize < matched.length,
    };
  }

  // Blogger API v3 /posts/search accepts q, fetchBodies, and orderBy
  const raw = await fetchBloggerJson<BloggerPostsListResponse>(
    '/posts/search',
    {
      q: cleanQuery,
      fetchBodies: true,
      orderBy: 'published',
    },
    'list'
  );

  const mapped = (raw.items || []).map(mapBloggerPostToArticle);
  const start = (page - 1) * pageSize;
  const sliced = mapped.slice(start, start + pageSize);

  return {
    articles: sliced,
    totalMatching: mapped.length,
    hasMore: start + pageSize < mapped.length,
  };
}

export async function getLatestPosts(limit = 6): Promise<Article[]> {
  const result = await getPosts({ maxResults: limit, orderBy: 'published' });
  return result.articles;
}

export async function getFeaturedPosts(label: string, limit = 4): Promise<Article[]> {
  if (!label.trim()) return [];
  const result = await getPostsByLabel(label, { maxResults: limit, orderBy: 'published' });
  return result.articles;
}

/**
 * Fetches up to `maxPosts` published posts to discover active labels/categories.
 */
export async function getPublishedLabelsSummary(
  maxPages = 2
): Promise<Map<string, { label: string; count: number; sampleImage?: string }>> {
  const summary = new Map<string, { label: string; count: number; sampleImage?: string }>();
  let pageToken: string | undefined;

  for (let i = 0; i < maxPages; i += 1) {
    const res = await getPosts({ maxResults: 30, pageToken });
    for (const article of res.articles) {
      for (const label of article.labels) {
        const key = slugify(label);
        if (!key) continue;
        const existing = summary.get(key);
        if (existing) {
          existing.count += 1;
          if (!existing.sampleImage && article.hasCustomImage) {
            existing.sampleImage = article.featuredImage;
          }
        } else {
          summary.set(key, {
            label,
            count: 1,
            sampleImage: article.hasCustomImage ? article.featuredImage : undefined,
          });
        }
      }
    }
    if (!res.nextPageToken) break;
    pageToken = res.nextPageToken;
  }

  return summary;
}
