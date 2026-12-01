import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const siteUrl = (process.env.VITE_SITE_URL || 'https://inkypinky.vercel.app').replace(/\/+$/, '');
const apiKey = (process.env.BLOGGER_API_KEY || process.env.VITE_BLOGGER_API_KEY || '').trim();
const blogId = (process.env.BLOGGER_BLOG_ID || process.env.VITE_BLOGGER_BLOG_ID || '').trim();

const STATIC_ROUTES = [
  '/',
  '/articles',
  '/about',
  '/contact',
  '/privacy-policy',
  '/category/technology',
  '/category/education',
  '/category/science',
  '/category/lifestyle',
  '/category/entertainment',
  '/category/news',
  '/category/business',
  '/category/travel',
];

function slugify(input = '') {
  return String(input)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
}

function encodePostId(postId) {
  const trimmed = String(postId).trim();
  if (/^\d+$/.test(trimmed)) {
    return `b${BigInt(trimmed).toString(36)}`;
  }
  return `r${trimmed.replace(/[^a-zA-Z0-9_-]/g, '')}`;
}

function buildArticleSlug(title, postId) {
  return `${slugify(title) || 'story'}--${encodePostId(postId)}`;
}

function stripHtml(html = '', maxLength = 165) {
  const clean = html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
  return clean.length <= maxLength ? clean : `${clean.slice(0, maxLength).trim()}…`;
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function extractImage(html = '', images = []) {
  if (Array.isArray(images) && images[0]?.url) {
    return images[0].url.replace(/^http:\/\//i, 'https://');
  }
  const match = /<img[^>]+src=["']([^"']+)["']/i.exec(html);
  if (match?.[1] && !match[1].includes('tracker')) {
    return match[1].replace(/^http:\/\//i, 'https://');
  }
  return `${siteUrl}/images/default-article.svg`;
}

async function main() {
  if (!fs.existsSync(distDir)) {
    console.warn('[seo] dist directory not found; skipping SEO asset generation.');
    return;
  }

  // Write updated robots.txt with absolute sitemap URL
  fs.writeFileSync(
    path.join(distDir, 'robots.txt'),
    `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
    'utf8'
  );

  const sitemapEntries = STATIC_ROUTES.map((route) => ({
    loc: `${siteUrl}${route}`,
    changefreq: route === '/' || route === '/articles' ? 'daily' : 'weekly',
    priority: route === '/' ? '1.0' : '0.8',
  }));

  // If real Blogger credentials are provided at build time, prerender article HTML & populate sitemap
  const hasRealCredentials =
    apiKey &&
    blogId &&
    apiKey !== 'your_google_blogger_api_key' &&
    blogId !== 'your_blogger_blog_id';

  if (hasRealCredentials) {
    try {
      const templateHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
      let pageToken = '';
      let prerenderedCount = 0;

      for (let page = 0; page < 4; page += 1) {
        const url = new URL(
          `https://www.googleapis.com/blogger/v3/blogs/${encodeURIComponent(blogId)}/posts`
        );
        url.searchParams.set('key', apiKey);
        url.searchParams.set('status', 'live');
        url.searchParams.set('fetchBodies', 'true');
        url.searchParams.set('fetchImages', 'true');
        url.searchParams.set('maxResults', '50');
        if (pageToken) url.searchParams.set('pageToken', pageToken);

        const res = await fetch(url.toString());
        if (!res.ok) break;

        const data = await res.json();
        for (const post of data.items || []) {
          const slug = buildArticleSlug(post.title || 'story', post.id);
          const canonical = `${siteUrl}/article/${slug}`;
          const description = escapeHtml(stripHtml(post.content || '', 165));
          const title = escapeHtml(`${post.title} — InkyPinky`);
          const image = escapeHtml(extractImage(post.content || '', post.images || []));

          sitemapEntries.push({
            loc: canonical,
            lastmod: (post.updated || post.published || '').slice(0, 10),
            changefreq: 'weekly',
            priority: '0.9',
          });

          const headInjection = `
    <title>${title}</title>
    <meta name="description" content="${description}" />
    <link rel="canonical" href="${escapeHtml(canonical)}" />
    <meta property="og:type" content="article" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:url" content="${escapeHtml(canonical)}" />
    <meta property="og:image" content="${image}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <meta name="twitter:image" content="${image}" />`;

          const articleHtml = templateHtml
            .replace(/<title>[\s\S]*?<\/title>/i, '')
            .replace(/<meta\s+name="description"[\s\S]*?\/>/i, '')
            .replace('</head>', `${headInjection}\n  </head>`);

          const targetDir = path.join(distDir, 'article', slug);
          fs.mkdirSync(targetDir, { recursive: true });
          fs.writeFileSync(path.join(targetDir, 'index.html'), articleHtml, 'utf8');
          prerenderedCount += 1;
        }

        if (!data.nextPageToken) break;
        pageToken = data.nextPageToken;
      }

      console.log(`[seo] Prerendered ${prerenderedCount} article pages into dist/article/.`);
    } catch (err) {
      console.warn('[seo] Skipping build-time Blogger prerendering:', err.message);
    }
  }

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries
  .map(
    (entry) => `  <url>
    <loc>${entry.loc}</loc>${
      entry.lastmod ? `\n    <lastmod>${entry.lastmod}</lastmod>` : ''
    }
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
  console.log(`[seo] Generated dist/sitemap.xml (${sitemapEntries.length} URLs).`);
}

main();
