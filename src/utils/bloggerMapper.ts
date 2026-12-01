import type { Article, ArticleCategory, BlogInfo, BloggerBlogResponse, BloggerPostRaw } from '../types/blogger';
import { formatEditorialDate } from './date';
import {
  calculateReadingTime,
  extractFeaturedImage,
  extractPlainTextExcerpt,
  sanitizeArticleHtml,
} from './sanitizeHtml';
import { buildArticleSlug, categoryLabelToSlug } from './slug';

function normalizeAuthorAvatar(url?: string): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed || trimmed.includes('b16-rounded.gif')) return undefined;
  if (trimmed.startsWith('//')) return `https:${trimmed}`;
  if (trimmed.startsWith('http://')) return `https://${trimmed.slice(7)}`;
  return trimmed;
}

export function mapBloggerLabelsToCategories(labels?: string[]): ArticleCategory[] {
  if (!labels || labels.length === 0) return [];
  const seen = new Set<string>();
  const categories: ArticleCategory[] = [];

  for (const rawLabel of labels) {
    const clean = rawLabel.trim();
    if (!clean) continue;
    const slug = categoryLabelToSlug(clean);
    if (seen.has(slug)) continue;
    seen.add(slug);
    categories.push({ name: clean, slug });
  }

  return categories;
}

export function mapBloggerPostToArticle(raw: BloggerPostRaw): Article {
  const rawHtml = raw.content || '';
  const sanitizedHtml = sanitizeArticleHtml(rawHtml);
  const { url: featuredImage, hasCustomImage } = extractFeaturedImage(rawHtml, raw.images);
  const labels = (raw.labels || []).map((l) => l.trim()).filter(Boolean);
  const categories = mapBloggerLabelsToCategories(labels);
  const title = raw.title?.trim() || 'Untitled Story';

  return {
    id: raw.id,
    slug: buildArticleSlug(title, raw.id),
    title,
    excerpt: extractPlainTextExcerpt(rawHtml, 168),
    contentHtml: sanitizedHtml,
    publishedAt: raw.published,
    updatedAt: raw.updated || raw.published,
    formattedDate: formatEditorialDate(raw.published),
    readingTimeMinutes: calculateReadingTime(rawHtml),
    featuredImage,
    hasCustomImage,
    labels,
    categories,
    primaryCategory: categories[0] ?? null,
    author: {
      id: raw.author?.id,
      displayName: raw.author?.displayName?.trim() || 'InkyPinky Editorial',
      imageUrl: normalizeAuthorAvatar(raw.author?.image?.url),
      profileUrl: raw.author?.url,
    },
    bloggerUrl: raw.url,
  };
}

export function mapBloggerBlogInfo(raw: BloggerBlogResponse): BlogInfo {
  return {
    id: raw.id,
    name: raw.name,
    description: raw.description || '',
    url: raw.url,
    totalPosts: raw.posts?.totalItems,
    language: raw.locale?.language,
  };
}
