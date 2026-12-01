const BLOGGER_API_BASE = 'https://www.googleapis.com/blogger/v3';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function decodePostId(token) {
  if (!token) return null;
  if (/^\d+$/.test(token)) return token;
  if (token.startsWith('b') && token.length > 1) {
    const body = token.slice(1);
    if (!/^[0-9a-z]+$/i.test(body)) return null;
    try {
      let value = 0n;
      for (const ch of body.toLowerCase()) {
        const digit = parseInt(ch, 36);
        if (Number.isNaN(digit)) return null;
        value = value * 36n + BigInt(digit);
      }
      return value.toString(10);
    } catch {
      return null;
    }
  }
  return null;
}

function extractPostIdFromSlug(slug) {
  const trimmed = (slug || '').trim();
  if (/^\d+$/.test(trimmed)) return trimmed;
  const idx = trimmed.lastIndexOf('--');
  if (idx !== -1) return decodePostId(trimmed.slice(idx + 2));
  return null;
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
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength).trim()}…`;
}

function extractFirstImage(html = '', images = [], siteOrigin = '') {
  if (Array.isArray(images) && images[0]?.url) {
    return images[0].url.replace(/^http:\/\//i, 'https://');
  }
  const match = /<img[^>]+src=["']([^"']+)["']/i.exec(html);
  if (match?.[1] && !match[1].includes('tracker')) {
    return match[1].replace(/^http:\/\//i, 'https://');
  }
  return `${siteOrigin}/images/default-article.svg`;
}

export default async function handler(req, res) {
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'inkypinky.vercel.app';
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const siteOrigin = (process.env.VITE_SITE_URL || `${proto}://${host}`).replace(/\/+$/, '');
  const route = String(req.query.route || '/');

  const apiKey = (process.env.BLOGGER_API_KEY || process.env.VITE_BLOGGER_API_KEY || '').trim();
  const blogId = (process.env.BLOGGER_BLOG_ID || process.env.VITE_BLOGGER_BLOG_ID || '').trim();

  let title = 'InkyPinky — A World of Ideas, Stories and Discoveries';
  let description =
    'InkyPinky is an independent digital magazine and multi-category publishing platform powered by Google Blogger.';
  let image = `${siteOrigin}/images/default-article.svg`;
  let type = 'website';
  let canonicalUrl = `${siteOrigin}${route.startsWith('/') ? route : `/${route}`}`;
  let jsonLd = null;

  if (apiKey && blogId && route.startsWith('/article/')) {
    const slug = route.replace(/^\/article\//, '').split('?')[0];
    const postId = extractPostIdFromSlug(slug);

    if (postId) {
      try {
        const apiUrl = `${BLOGGER_API_BASE}/blogs/${encodeURIComponent(blogId)}/posts/${encodeURIComponent(
          postId
        )}?fetchImages=true&key=${encodeURIComponent(apiKey)}`;
        const apiRes = await fetch(apiUrl);
        if (apiRes.ok) {
          const post = await apiRes.json();
          title = `${post.title} — InkyPinky`;
          description = stripHtml(post.content || '', 165) || description;
          image = extractFirstImage(post.content || '', post.images || [], siteOrigin);
          type = 'article';
          jsonLd = {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: post.title,
            description,
            image: [image],
            datePublished: post.published,
            dateModified: post.updated || post.published,
            author: {
              '@type': 'Person',
              name: post.author?.displayName || 'InkyPinky Editorial',
            },
            publisher: {
              '@type': 'Organization',
              name: 'InkyPinky',
            },
            mainEntityOfPage: {
              '@type': 'WebPage',
              '@id': canonicalUrl,
            },
          };
        }
      } catch {
        // Fallback cleanly to default InkyPinky metadata
      }
    }
  } else if (route.startsWith('/category/')) {
    const categorySlug = route.replace(/^\/category\//, '').split('?')[0];
    const readable = categorySlug
      .split('-')
      .filter(Boolean)
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .join(' ');
    if (readable) {
      title = `${readable} Stories — InkyPinky`;
      description = `Read curated articles, essays, and discoveries in ${readable} on InkyPinky.`;
    }
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');

  res.status(200).send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
    <link rel="icon" type="image/svg+xml" href="${escapeHtml(siteOrigin)}/favicon.svg" />
    <meta property="og:site_name" content="InkyPinky" />
    <meta property="og:type" content="${escapeHtml(type)}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
    <meta property="og:image" content="${escapeHtml(image)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(image)}" />
    ${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ''}
  </head>
  <body>
    <main>
      <h1>${escapeHtml(title)}</h1>
      <p>${escapeHtml(description)}</p>
      <p><a href="${escapeHtml(canonicalUrl)}">Read on InkyPinky</a></p>
    </main>
  </body>
</html>`);
}
