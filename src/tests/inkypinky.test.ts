import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildArticleSlug,
  categoryLabelToSlug,
  decodePostId,
  encodePostId,
  extractPostIdFromSlug,
  slugify,
} from '../utils/slug';
import { mapBloggerPostToArticle } from '../utils/bloggerMapper';
import { extractFeaturedImage, extractPlainTextExcerpt } from '../utils/sanitizeHtml';
import {
  BloggerApiError,
  clearBloggerCache,
  getPosts,
  getPostById,
  getPostBySlug,
  searchPosts,
} from '../services/bloggerApi';
import {
  getAdvertisingConfig,
  isPlacementActive,
  resolveActiveNetworkForPlacement,
} from '../config/adConfig';
import { splitArticleHtmlForMidAd } from '../utils/articleAdSplit';

describe('Slug and Post ID Mapping', () => {
  it('produces deterministic, collision-free slugs even for identical titles', () => {
    const slugA = buildArticleSlug('Future of Writing', '5839201948271638291');
    const slugB = buildArticleSlug('Future of Writing', '5839201948271638292');

    expect(slugA).not.toBe(slugB);
    expect(extractPostIdFromSlug(slugA)).toBe('5839201948271638291');
    expect(extractPostIdFromSlug(slugB)).toBe('5839201948271638292');
  });

  it('losslessly encodes and decodes large numeric Blogger post IDs', () => {
    const original = '8472910384712398412';
    const token = encodePostId(original);
    expect(decodePostId(token)).toBe(original);
  });

  it('converts category labels consistently into slugs', () => {
    expect(slugify("Editor's Picks")).toBe('editors-picks');
    expect(categoryLabelToSlug('Science')).toBe('science');
  });
});

describe('Blogger Content Mapping', () => {
  it('extracts plain-text excerpts and strips HTML cleanly', () => {
    const html = '<p>Hello <strong>world</strong> &amp; readers!</p><script>alert(1)</script>';
    expect(extractPlainTextExcerpt(html, 100)).toBe('Hello world & readers!');
  });

  it('skips tracking pixels and falls back to default editorial cover image', () => {
    const trackerHtml =
      '<img src="https://blogger.googleusercontent.com/tracker/123" width="1" height="1" />';
    const fallback = extractFeaturedImage(trackerHtml);
    expect(fallback.hasCustomImage).toBe(false);
    expect(fallback.url).toBe('/images/default-article.svg');

    const withImage = extractFeaturedImage(
      '<p>Lead</p><img src="http://example.com/photo.jpg" alt="Photo" />'
    );
    expect(withImage.hasCustomImage).toBe(true);
    expect(withImage.url).toBe('https://example.com/photo.jpg');
  });

  it('maps raw BloggerPostRaw fields into frontend Article model', () => {
    const article = mapBloggerPostToArticle({
      id: '1234567890123456789',
      title: 'Understanding Quantum Optics',
      published: '2026-10-12T10:00:00Z',
      url: 'https://example.blogspot.com/2026/10/quantum.html',
      labels: ['Science', 'Technology'],
      author: { displayName: 'Ada Lovelace' },
      content: '<p>Light behaves in fascinating ways.</p>',
    });

    expect(article.title).toBe('Understanding Quantum Optics');
    expect(article.primaryCategory?.slug).toBe('science');
    expect(article.categories).toHaveLength(2);
    expect(article.author.displayName).toBe('Ada Lovelace');
    expect(extractPostIdFromSlug(article.slug)).toBe('1234567890123456789');
  });
});

describe('Blogger API v3 Service & Error Handling', () => {
  afterEach(() => {
    clearBloggerCache();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('throws MISSING_API_KEY when credentials are absent', async () => {
    vi.stubEnv('VITE_BLOGGER_API_KEY', '');
    vi.stubEnv('VITE_BLOGGER_BLOG_ID', '');

    await expect(getPosts()).rejects.toMatchObject({
      name: 'BloggerApiError',
      code: 'MISSING_API_KEY',
    });
  });

  it('fetches posts, individual post by slug, and search results via Blogger API v3 endpoints', async () => {
    vi.stubEnv('VITE_BLOGGER_API_KEY', 'test-api-key');
    vi.stubEnv('VITE_BLOGGER_BLOG_ID', '999888777');

    const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/posts/search')) {
        return new Response(
          JSON.stringify({
            items: [
              {
                id: '555666777',
                title: 'Search Hit Story',
                published: '2026-11-01T00:00:00Z',
                url: 'https://example.blogspot.com/2026/11/search.html',
                content: '<p>Matched content</p>',
                labels: ['News'],
              },
            ],
          }),
          { status: 200 }
        );
      }
      if (url.includes('/posts/555666777')) {
        return new Response(
          JSON.stringify({
            id: '555666777',
            title: 'Search Hit Story',
            published: '2026-11-01T00:00:00Z',
            url: 'https://example.blogspot.com/2026/11/search.html',
            content: '<p>Full body</p>',
          }),
          { status: 200 }
        );
      }
      return new Response(
        JSON.stringify({
          nextPageToken: 'PAGE_2_TOKEN',
          items: [
            {
              id: '111222333',
              title: 'First Live Post',
              published: '2026-11-10T00:00:00Z',
              url: 'https://example.blogspot.com/2026/11/first.html',
              content: '<p>Article body</p>',
              labels: ['Technology'],
            },
          ],
        }),
        { status: 200 }
      );
    });

    vi.stubGlobal('fetch', mockFetch);

    const list = await getPosts({ maxResults: 9 });
    expect(list.articles).toHaveLength(1);
    expect(list.nextPageToken).toBe('PAGE_2_TOKEN');

    const single = await getPostBySlug(buildArticleSlug('Search Hit Story', '555666777'));
    expect(single.id).toBe('555666777');

    const searchResult = await searchPosts('Matched');
    expect(searchResult.articles).toHaveLength(1);
    expect(searchResult.articles[0].title).toBe('Search Hit Story');
  });

  it('maps HTTP 403 / 404 / 429 API failures to structured BloggerApiError codes', async () => {
    vi.stubEnv('VITE_BLOGGER_API_KEY', 'bad-key');
    vi.stubEnv('VITE_BLOGGER_BLOG_ID', '999888777');

    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            error: { message: 'API key not valid.', errors: [{ reason: 'keyInvalid' }] },
          }),
          { status: 400 }
        )
      )
    );

    await expect(getPosts()).rejects.toBeInstanceOf(BloggerApiError);
    await expect(getPosts()).rejects.toMatchObject({ code: 'INVALID_API_KEY' });

    clearBloggerCache();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ error: { message: 'Not Found' } }), { status: 404 }))
    );

    await expect(getPostById('404040')).rejects.toMatchObject({ code: 'POST_NOT_FOUND' });
  });
});

describe('Advertising System (Adsterra & Monetag)', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('keeps both networks and all placements disabled by default without fake ads', () => {
    const config = getAdvertisingConfig();
    expect(config.adsterraEnabled).toBe(false);
    expect(config.monetagEnabled).toBe(false);
    expect(resolveActiveNetworkForPlacement('home_mid', config)).toBeNull();
    expect(resolveActiveNetworkForPlacement('article_mid', config)).toBeNull();
    expect(resolveActiveNetworkForPlacement('sidebar_desktop', config)).toBeNull();
    expect(isPlacementActive('footer_top', config)).toBe(false);
  });

  it('activates only configured placements when the corresponding network is enabled', () => {
    vi.stubEnv('VITE_ADSTERRA_ENABLED', 'true');
    vi.stubEnv('VITE_MONETAG_ENABLED', 'false');
    vi.stubEnv('VITE_ADSTERRA_HOME_MID_SRC', 'https://cdn.example-adsterra.test/invoke.js');
    vi.stubEnv('VITE_ADSTERRA_HOME_MID_KEY', 'sample_key_token');
    vi.stubEnv('VITE_MONETAG_ARTICLE_BOTTOM_SRC', 'https://cdn.example-monetag.test/tag.min.js');

    const config = getAdvertisingConfig();
    expect(resolveActiveNetworkForPlacement('home_mid', config)).toBe('adsterra');
    // Monetag is disabled globally, so article_bottom remains inactive
    expect(resolveActiveNetworkForPlacement('article_bottom', config)).toBeNull();
    // Unconfigured placements remain inactive
    expect(resolveActiveNetworkForPlacement('home_bottom', config)).toBeNull();

    // Enabling Monetag activates article_bottom independently
    vi.stubEnv('VITE_MONETAG_ENABLED', 'true');
    const updatedConfig = getAdvertisingConfig();
    expect(resolveActiveNetworkForPlacement('article_bottom', updatedConfig)).toBe('monetag');

    // Per-placement disable switch turns off a slot without clearing codes
    vi.stubEnv('VITE_AD_PLACEMENT_HOME_MID', 'false');
    const disabledSlotConfig = getAdvertisingConfig();
    expect(resolveActiveNetworkForPlacement('home_mid', disabledSlotConfig)).toBeNull();
  });

  it('splits long sanitized article HTML for a single mid-article ad and leaves short articles intact', () => {
    const shortHtml = '<p>Paragraph one.</p><p>Paragraph two.</p>';
    const shortResult = splitArticleHtmlForMidAd(shortHtml);
    expect(shortResult.canInsertMidAd).toBe(false);
    expect(shortResult.beforeAdHtml).toBe(shortHtml);

    const longHtml =
      '<p>Lead paragraph.</p><p>Second paragraph.</p><p>Third paragraph.</p><p>Fourth paragraph.</p><p>Fifth paragraph.</p>';
    const longResult = splitArticleHtmlForMidAd(longHtml);
    expect(longResult.canInsertMidAd).toBe(true);
    expect(longResult.beforeAdHtml.length).toBeGreaterThan(0);
    expect(longResult.afterAdHtml.length).toBeGreaterThan(0);
  });
});
