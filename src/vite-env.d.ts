/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_BLOGGER_API_KEY?: string;
  readonly VITE_BLOGGER_BLOG_ID?: string;
  readonly VITE_SITE_URL?: string;
  readonly VITE_EDITORS_PICKS_LABEL?: string;
  readonly VITE_ENABLE_DEMO_MODE?: string;
  readonly VITE_NEWSLETTER_ENDPOINT?: string;
  readonly VITE_CONTACT_ENDPOINT?: string;

  // Advertising Master & Dev Preview Toggles
  readonly VITE_ADSTERRA_ENABLED?: string;
  readonly VITE_MONETAG_ENABLED?: string;
  readonly VITE_MONETAG_META_TOKEN?: string;
  readonly VITE_ENABLE_AD_PLACEHOLDERS?: string;

  // Optional Per-Placement Overrides (HOME_MID, HOME_BOTTOM, ARTICLE_MID, ARTICLE_BOTTOM, SIDEBAR_DESKTOP, FOOTER_TOP)
  readonly [key: `VITE_AD_PLACEMENT_${string}`]: string | undefined;
  readonly [key: `VITE_AD_NETWORK_${string}`]: string | undefined;
  readonly [key: `VITE_ADSTERRA_${string}`]: string | undefined;
  readonly [key: `VITE_MONETAG_${string}`]: string | undefined;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
