export interface SplitArticleHtml {
  beforeAdHtml: string;
  afterAdHtml: string;
  canInsertMidAd: boolean;
}

/**
 * Splits already-sanitized Blogger article HTML into two clean segments so a single
 * mid-article ad placement can sit naturally between sections without interrupting
 * every paragraph or breaking nested HTML tags.
 */
export function splitArticleHtmlForMidAd(sanitizedHtml: string): SplitArticleHtml {
  if (!sanitizedHtml) {
    return { beforeAdHtml: '', afterAdHtml: '', canInsertMidAd: false };
  }

  if (typeof DOMParser !== 'undefined') {
    const parser = new DOMParser();
    const doc = parser.parseFromString(sanitizedHtml, 'text/html');
    const blocks = Array.from(doc.body.children).filter(
      (el) => el.textContent?.trim() || el.querySelector('img, table')
    );

    if (blocks.length < 4) {
      return {
        beforeAdHtml: sanitizedHtml,
        afterAdHtml: '',
        canInsertMidAd: false,
      };
    }

    // Prefer splitting just before the second major section heading (h2/h3),
    // or around 45% through the top-level blocks if no mid heading exists.
    let splitIndex = -1;
    let headingSeen = 0;

    for (let i = 0; i < blocks.length; i += 1) {
      const tag = blocks[i].tagName.toLowerCase();
      if (tag === 'h2' || tag === 'h3') {
        headingSeen += 1;
        if (headingSeen >= 2 && i >= 2 && i <= blocks.length - 2) {
          splitIndex = i;
          break;
        }
      }
    }

    if (splitIndex === -1) {
      splitIndex = Math.max(2, Math.floor(blocks.length * 0.45));
    }

    if (splitIndex <= 0 || splitIndex >= blocks.length) {
      return {
        beforeAdHtml: sanitizedHtml,
        afterAdHtml: '',
        canInsertMidAd: false,
      };
    }

    const beforeAdHtml = blocks
      .slice(0, splitIndex)
      .map((el) => el.outerHTML)
      .join('\n');
    const afterAdHtml = blocks
      .slice(splitIndex)
      .map((el) => el.outerHTML)
      .join('\n');

    return {
      beforeAdHtml,
      afterAdHtml,
      canInsertMidAd: Boolean(beforeAdHtml && afterAdHtml),
    };
  }

  // Non-DOM fallback (e.g., SSR/Node)
  const parts = sanitizedHtml.split(/(?=<\/p>)/i);
  if (parts.length < 5) {
    return { beforeAdHtml: sanitizedHtml, afterAdHtml: '', canInsertMidAd: false };
  }
  const mid = Math.floor(parts.length * 0.45);
  return {
    beforeAdHtml: parts.slice(0, mid).join(''),
    afterAdHtml: parts.slice(mid).join(''),
    canInsertMidAd: true,
  };
}
