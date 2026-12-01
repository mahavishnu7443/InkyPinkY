import DOMPurify from 'dompurify';
import { SITE_CONFIG } from '../config/siteConfig';
import type { BloggerImageRaw } from '../types/blogger';

const TRACKER_IMAGE_PATTERNS = [
  'feedburner.com',
  'blogger.googleusercontent.com/tracker',
  'bp.blogspot.com/tracker',
  'pixel.',
  '1x1',
];

function normalizeImageUrl(url: string): string {
  const trimmed = url.trim();
  if (trimmed.startsWith('http://')) {
    return `https://${trimmed.slice(7)}`;
  }
  return trimmed;
}

function isSuitableImageUrl(url: string): boolean {
  if (!url) return false;
  const lower = url.toLowerCase();
  if (lower.startsWith('data:image/gif')) return false;
  if (TRACKER_IMAGE_PATTERNS.some((pattern) => lower.includes(pattern))) return false;
  return (
    lower.startsWith('https://') ||
    lower.startsWith('http://') ||
    lower.startsWith('/')
  );
}

/**
 * Extracts the best featured image from Blogger's images array or article HTML.
 * Falls back to the InkyPinky editorial SVG cover when none exists.
 */
export function extractFeaturedImage(
  htmlContent: string,
  bloggerImages?: BloggerImageRaw[]
): { url: string; hasCustomImage: boolean } {
  if (bloggerImages && bloggerImages.length > 0) {
    for (const img of bloggerImages) {
      if (img?.url && isSuitableImageUrl(img.url)) {
        return { url: normalizeImageUrl(img.url), hasCustomImage: true };
      }
    }
  }

  const imgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
  let match: RegExpExecArray | null;
  while ((match = imgRegex.exec(htmlContent)) !== null) {
    const tag = match[0];
    const src = match[1];
    // Skip explicit 1x1 tracking images
    if (/\bwidth=["']?1["']?/i.test(tag) && /\bheight=["']?1["']?/i.test(tag)) {
      continue;
    }
    if (isSuitableImageUrl(src)) {
      return { url: normalizeImageUrl(src), hasCustomImage: true };
    }
  }

  return {
    url: SITE_CONFIG.defaultArticleImage,
    hasCustomImage: false,
  };
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/&hellip;/gi, '…')
    .replace(/&#(\d+);/g, (_, num: string) => String.fromCharCode(Number(num)));
}

/**
 * Generates a clean plain-text excerpt from raw Blogger HTML content.
 */
export function extractPlainTextExcerpt(htmlContent: string, maxLength = 168): string {
  if (!htmlContent) return '';

  const stripped = htmlContent
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<\/(p|div|h[1-6]|li|blockquote|br)>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');

  const cleaned = decodeHtmlEntities(stripped).replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  if (cleaned.length <= maxLength) return cleaned;

  const truncated = cleaned.slice(0, maxLength);
  const lastSpace = truncated.lastIndexOf(' ');
  const safeEnd = lastSpace > maxLength * 0.6 ? lastSpace : maxLength;
  return `${truncated.slice(0, safeEnd).trim()}…`;
}

export function calculateReadingTime(htmlContent: string): number {
  const plain = extractPlainTextExcerpt(htmlContent, 20000);
  if (!plain) return 1;
  const wordCount = plain.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(wordCount / 210));
}

/**
 * Sanitizes Blogger HTML safely while preserving rich editorial formatting
 * (headings, paragraphs, lists, links, images, blockquotes, and tables).
 */
export function sanitizeArticleHtml(rawHtml: string): string {
  if (!rawHtml) return '';

  if (typeof window === 'undefined') {
    return rawHtml
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/\son\w+="[^"]*"/gi, '');
  }

  const sanitized = DOMPurify.sanitize(rawHtml, {
    ALLOWED_TAGS: [
      'h1',
      'h2',
      'h3',
      'h4',
      'h5',
      'h6',
      'p',
      'br',
      'hr',
      'strong',
      'b',
      'em',
      'i',
      'u',
      's',
      'del',
      'mark',
      'small',
      'sub',
      'sup',
      'blockquote',
      'q',
      'cite',
      'ul',
      'ol',
      'li',
      'a',
      'img',
      'figure',
      'figcaption',
      'picture',
      'source',
      'table',
      'thead',
      'tbody',
      'tfoot',
      'tr',
      'th',
      'td',
      'caption',
      'pre',
      'code',
      'div',
      'span',
    ],
    ALLOWED_ATTR: [
      'href',
      'target',
      'rel',
      'title',
      'src',
      'srcset',
      'sizes',
      'alt',
      'loading',
      'class',
      'colspan',
      'rowspan',
      'scope',
      'id',
    ],
    ALLOW_DATA_ATTR: false,
  });

  // Post-process DOM to wrap tables for responsive horizontal scrolling,
  // enforce lazy loading on images, and secure external links.
  const parser = new DOMParser();
  const doc = parser.parseFromString(sanitized, 'text/html');

  doc.querySelectorAll('a').forEach((anchor) => {
    const href = anchor.getAttribute('href') || '';
    if (/^https?:\/\//i.test(href)) {
      anchor.setAttribute('target', '_blank');
      anchor.setAttribute('rel', 'noopener noreferrer');
    }
  });

  doc.querySelectorAll('img').forEach((img) => {
    const src = img.getAttribute('src') || '';
    if (src.startsWith('http://')) {
      img.setAttribute('src', normalizeImageUrl(src));
    }
    img.setAttribute('loading', 'lazy');
    if (!img.getAttribute('alt')) {
      img.setAttribute('alt', 'Article illustration');
    }
  });

  doc.querySelectorAll('table').forEach((table) => {
    if (table.parentElement?.classList.contains('table-wrapper')) return;
    const wrapper = doc.createElement('div');
    wrapper.className = 'table-wrapper';
    table.parentNode?.insertBefore(wrapper, table);
    wrapper.appendChild(table);
  });

  return doc.body.innerHTML;
}
