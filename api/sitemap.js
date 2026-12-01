const BLOGGER_API_BASE = 'https://www.googleapis.com/blogger/v3';

const STATIC_PATHS = [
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

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export default async function handler(req, res) {
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'inkypinky.vercel.app';
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const siteOrigin = (process.env.VITE_SITE_URL || `${proto}://${host}`).replace(/\/+$/, '');

  const apiKey = (process.env.BLOGGER_API_KEY || process.env.VITE_BLOGGER_API_KEY || '').trim();
  const blogId = (process.env.BLOGGER_BLOG_ID || process.env.VITE_BLOGGER_BLOG_ID || '').trim();

  const urls = STATIC_PATHS.map((path) => ({
    loc: `${siteOrigin}${path}`,
    changefreq: path === '/' || path === '/articles' ? 'daily' : 'weekly',
    priority: path === '/' ? '1.0' : '0.8',
  }));

  if (apiKey && blogId) {
    try {
      let pageToken = '';
      for (let page = 0; page < 4; page += 1) {
        const endpoint = new URL(
          `${BLOGGER_API_BASE}/blogs/${encodeURIComponent(blogId)}/posts`
        );
        endpoint.searchParams.set('key', apiKey);
        endpoint.searchParams.set('status', 'live');
        endpoint.searchParams.set('fetchBodies', 'false');
        endpoint.searchParams.set('maxResults', '50');
        if (pageToken) endpoint.searchParams.set('pageToken', pageToken);

        const apiRes = await fetch(endpoint.toString());
        if (!apiRes.ok) break;

        const payload = await apiRes.json();
        for (const post of payload.items || []) {
          const slug = buildArticleSlug(post.title || 'story', post.id);
          urls.push({
            loc: `${siteOrigin}/article/${slug}`,
            lastmod: (post.updated || post.published || '').slice(0, 10),
            changefreq: 'weekly',
            priority: '0.9',
          });
        }
        if (!payload.nextPageToken) break;
        pageToken = payload.nextPageToken;
      }
    } catch {
      // Keep static URLs if Blogger API fails
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>${
      entry.lastmod ? `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>` : ''
    }
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=1800');
  res.status(200).send(xml);
}
