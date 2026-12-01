/**
 * Converts any label or article title into a clean, URL-safe kebab-case slug.
 */
export function slugify(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
}

/**
 * Encodes a Blogger post ID into a compact token for collision-free article slugs.
 * Numeric Blogger IDs are base36-encoded (reversible in O(1) via decodePostId).
 */
export function encodePostId(postId: string): string {
  const trimmed = postId.trim();
  if (/^\d+$/.test(trimmed)) {
    return `b${BigInt(trimmed).toString(36)}`;
  }
  return `r${trimmed.replace(/[^a-zA-Z0-9_-]/g, '')}`;
}

/**
 * Decodes an encoded post ID token back to the original Blogger post ID.
 */
export function decodePostId(token: string): string | null {
  if (!token) return null;

  if (/^\d+$/.test(token)) {
    return token;
  }

  if (token.startsWith('b') && token.length > 1) {
    const body = token.slice(1);
    if (!/^[0-9a-z]+$/i.test(body)) return null;
    try {
      let value = 0n;
      for (const char of body.toLowerCase()) {
        const digit = parseInt(char, 36);
        if (Number.isNaN(digit)) return null;
        value = value * 36n + BigInt(digit);
      }
      return value.toString(10);
    } catch {
      return null;
    }
  }

  if (token.startsWith('r') && token.length > 1) {
    return token.slice(1);
  }

  return null;
}

/**
 * Builds a clean, human-readable, collision-free article slug:
 * e.g., "the-art-of-slow-reading--b1k4m9x2p"
 */
export function buildArticleSlug(title: string, postId: string): string {
  const base = slugify(title) || 'story';
  return `${base}--${encodePostId(postId)}`;
}

/**
 * Extracts the Blogger post ID from an article slug when present.
 */
export function extractPostIdFromSlug(slug: string): string | null {
  const trimmed = slug.trim();
  if (!trimmed) return null;

  if (/^\d+$/.test(trimmed)) {
    return trimmed;
  }

  const separatorIndex = trimmed.lastIndexOf('--');
  if (separatorIndex !== -1) {
    const token = trimmed.slice(separatorIndex + 2);
    return decodePostId(token);
  }

  return null;
}

export function categoryLabelToSlug(label: string): string {
  return slugify(label) || 'general';
}
