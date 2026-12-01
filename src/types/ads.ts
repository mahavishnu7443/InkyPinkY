export type AdNetwork = 'adsterra' | 'monetag';

export type AdPlacementId =
  | 'home_mid'
  | 'home_bottom'
  | 'article_mid'
  | 'article_bottom'
  | 'sidebar_desktop'
  | 'footer_top';

export interface AdsterraSlotConfig {
  enabled: boolean;
  /** Official Adsterra script URL (for banner invoke.js or native/social script) */
  scriptSrc: string;
  /** Official Adsterra banner key when using atOptions banner format */
  bannerKey?: string;
  /** Official Adsterra container element ID when using Native Banner format */
  containerId?: string;
  width?: number;
  height?: number;
  format?: 'iframe' | 'native';
}

export interface MonetagSlotConfig {
  enabled: boolean;
  /** Official Monetag script URL provided in your Monetag dashboard */
  scriptSrc: string;
  /** Official Monetag zone ID (if required by the chosen format's script tag) */
  zoneId?: string;
  /** Optional container ID for in-page formats */
  containerId?: string;
  width?: number;
  height?: number;
}

export interface AdPlacementConfig {
  id: AdPlacementId;
  label: string;
  enabled: boolean;
  preferredNetwork?: AdNetwork;
  defaultWidth: number;
  defaultHeight: number;
  responsiveLabel: string;
  adsterra: AdsterraSlotConfig;
  monetag: MonetagSlotConfig;
}

export interface AdvertisingConfig {
  adsterraEnabled: boolean;
  monetagEnabled: boolean;
  monetagMetaToken: string;
  devPlaceholdersEnabled: boolean;
  placements: Record<AdPlacementId, AdPlacementConfig>;
}
