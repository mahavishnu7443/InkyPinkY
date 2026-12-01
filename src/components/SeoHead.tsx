import { useEffect } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';
import { toAbsoluteUrl, type SeoMetadataInput } from '../utils/seo';

function upsertMetaTag(attrName: 'name' | 'property', attrValue: string, content: string) {
  if (!content) return;
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMetaTag(attrName: 'name' | 'property', attrValue: string) {
  const el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (el) el.remove();
}

export function SeoHead({
  title,
  description = SITE_CONFIG.description,
  canonicalPath = '/',
  image = SITE_CONFIG.defaultArticleImage,
  type = 'website',
  publishedAt,
  updatedAt,
  authorName,
  section,
  tags,
  structuredData,
}: SeoMetadataInput) {
  const fullTitle = title.includes(SITE_CONFIG.name) ? title : `${title} — ${SITE_CONFIG.name}`;
  const canonicalUrl = toAbsoluteUrl(canonicalPath);
  const absoluteImage = toAbsoluteUrl(image);

  useEffect(() => {
    document.title = fullTitle;

    upsertMetaTag('name', 'description', description);
    upsertMetaTag('property', 'og:site_name', SITE_CONFIG.name);
    upsertMetaTag('property', 'og:title', fullTitle);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:type', type);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('property', 'og:image', absoluteImage);

    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', fullTitle);
    upsertMetaTag('name', 'twitter:description', description);
    upsertMetaTag('name', 'twitter:image', absoluteImage);

    let canonicalEl = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', canonicalUrl);

    if (type === 'article') {
      if (publishedAt) upsertMetaTag('property', 'article:published_time', publishedAt);
      if (updatedAt) upsertMetaTag('property', 'article:modified_time', updatedAt);
      if (authorName) upsertMetaTag('property', 'article:author', authorName);
      if (section) upsertMetaTag('property', 'article:section', section);
    } else {
      removeMetaTag('property', 'article:published_time');
      removeMetaTag('property', 'article:modified_time');
      removeMetaTag('property', 'article:author');
      removeMetaTag('property', 'article:section');
    }

    // Remove previous dynamic JSON-LD nodes
    document.head
      .querySelectorAll('script[data-inkypinky-jsonld="true"]')
      .forEach((node) => node.remove());

    if (structuredData) {
      const items = Array.isArray(structuredData) ? structuredData : [structuredData];
      for (const item of items) {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.setAttribute('data-inkypinky-jsonld', 'true');
        script.text = JSON.stringify(item);
        document.head.appendChild(script);
      }
    }
  }, [
    fullTitle,
    description,
    canonicalUrl,
    absoluteImage,
    type,
    publishedAt,
    updatedAt,
    authorName,
    section,
    tags,
    structuredData,
  ]);

  return null;
}
