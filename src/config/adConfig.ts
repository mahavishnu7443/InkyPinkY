import type {
  AdNetwork,
  AdPlacementConfig,
  AdPlacementId,
  AdvertisingConfig,
} from '../types/ads';

interface PlacementSpec {
  id: AdPlacementId;
  envKey: string;
  label: string;
  defaultWidth: number;
  defaultHeight: number;
  responsiveLabel: string;
}

const PLACEMENT_SPECS: PlacementSpec[] = [
  {
    id: 'home_mid',
    envKey: 'HOME_MID',
    label: 'Homepage Mid-Feed',
    defaultWidth: 728,
    defaultHeight: 90,
    responsiveLabel: '728×90 / Responsive',
  },
  {
    id: 'home_bottom',
    envKey: 'HOME_BOTTOM',
    label: 'Homepage Bottom',
    defaultWidth: 728,
    defaultHeight: 90,
    responsiveLabel: '728×90 / Responsive',
  },
  {
    id: 'article_mid',
    envKey: 'ARTICLE_MID',
    label: 'In-Article Break',
    defaultWidth: 300,
    defaultHeight: 250,
    responsiveLabel: '300×250 / Native',
  },
  {
    id: 'article_bottom',
    envKey: 'ARTICLE_BOTTOM',
    label: 'Post-Article Banner',
    defaultWidth: 728,
    defaultHeight: 90,
    responsiveLabel: '728×90 / Native',
  },
  {
    id: 'sidebar_desktop',
    envKey: 'SIDEBAR_DESKTOP',
    label: 'Desktop Article Sidebar',
    defaultWidth: 300,
    defaultHeight: 250,
    responsiveLabel: '300×250 / 300×600',
  },
  {
    id: 'footer_top',
    envKey: 'FOOTER_TOP',
    label: 'Above Footer',
    defaultWidth: 728,
    defaultHeight: 90,
    responsiveLabel: '728×90 / Responsive',
  },
];

function readEnv(key: string): string {
  const env = import.meta.env as Record<string, string | undefined>;
  return (env[key] || '').trim();
}

function parseBool(value: string, fallback = false): boolean {
  if (!value) return fallback;
  return value.toLowerCase() === 'true';
}

function parseOptionalNumber(value: string): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

function normalizeScriptSrc(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('//')) return `https:${trimmed}`;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return '';
}

function buildPlacementConfig(spec: PlacementSpec): AdPlacementConfig {
  const placementEnabledRaw = readEnv(`VITE_AD_PLACEMENT_${spec.envKey}`);
  const preferredRaw = readEnv(`VITE_AD_NETWORK_${spec.envKey}`).toLowerCase();
  const preferredNetwork: AdNetwork | undefined =
    preferredRaw === 'adsterra' || preferredRaw === 'monetag' ? preferredRaw : undefined;

  const adsterraSrc = normalizeScriptSrc(readEnv(`VITE_ADSTERRA_${spec.envKey}_SRC`));
  const adsterraKey = readEnv(`VITE_ADSTERRA_${spec.envKey}_KEY`);
  const adsterraContainer = readEnv(`VITE_ADSTERRA_${spec.envKey}_CONTAINER_ID`);
  const adsterraWidth = parseOptionalNumber(readEnv(`VITE_ADSTERRA_${spec.envKey}_WIDTH`));
  const adsterraHeight = parseOptionalNumber(readEnv(`VITE_ADSTERRA_${spec.envKey}_HEIGHT`));
  const adsterraConfigured = Boolean(adsterraSrc);

  const monetagSrc = normalizeScriptSrc(readEnv(`VITE_MONETAG_${spec.envKey}_SRC`));
  const monetagZoneId = readEnv(`VITE_MONETAG_${spec.envKey}_ZONE_ID`);
  const monetagContainer = readEnv(`VITE_MONETAG_${spec.envKey}_CONTAINER_ID`);
  const monetagWidth = parseOptionalNumber(readEnv(`VITE_MONETAG_${spec.envKey}_WIDTH`));
  const monetagHeight = parseOptionalNumber(readEnv(`VITE_MONETAG_${spec.envKey}_HEIGHT`));
  const monetagConfigured = Boolean(monetagSrc);

  return {
    id: spec.id,
    label: spec.label,
    enabled: parseBool(placementEnabledRaw, true),
    preferredNetwork,
    defaultWidth: spec.defaultWidth,
    defaultHeight: spec.defaultHeight,
    responsiveLabel: spec.responsiveLabel,
    adsterra: {
      enabled: adsterraConfigured,
      scriptSrc: adsterraSrc,
      bannerKey: adsterraKey || undefined,
      containerId: adsterraContainer || undefined,
      width: adsterraWidth ?? spec.defaultWidth,
      height: adsterraHeight ?? spec.defaultHeight,
      format: adsterraKey ? 'iframe' : 'native',
    },
    monetag: {
      enabled: monetagConfigured,
      scriptSrc: monetagSrc,
      zoneId: monetagZoneId || undefined,
      containerId: monetagContainer || undefined,
      width: monetagWidth ?? spec.defaultWidth,
      height: monetagHeight ?? spec.defaultHeight,
    },
  };
}

/**
 * Evaluates central advertising configuration from Vite environment variables.
 * Both Adsterra and Monetag default to DISABLED until officially configured.
 * Development placeholders are strictly stripped from production builds.
 */
export function getAdvertisingConfig(): AdvertisingConfig {
  const placements = {} as Record<AdPlacementId, AdPlacementConfig>;
  for (const spec of PLACEMENT_SPECS) {
    placements[spec.id] = buildPlacementConfig(spec);
  }

  return {
    adsterraEnabled: parseBool(readEnv('VITE_ADSTERRA_ENABLED'), false),
    monetagEnabled: parseBool(readEnv('VITE_MONETAG_ENABLED'), false),
    monetagMetaToken: readEnv('VITE_MONETAG_META_TOKEN'),
    devPlaceholdersEnabled:
      import.meta.env.DEV && parseBool(readEnv('VITE_ENABLE_AD_PLACEHOLDERS'), false),
    placements,
  };
}

/**
 * Resolves which network (if any) should render for a given placement.
 * Returns null if advertising is disabled, placement is disabled, or no valid official code exists.
 */
export function resolveActiveNetworkForPlacement(
  placementId: AdPlacementId,
  config: AdvertisingConfig = getAdvertisingConfig()
): AdNetwork | null {
  const placement = config.placements[placementId];
  if (!placement || !placement.enabled) return null;

  const canUseAdsterra =
    config.adsterraEnabled && placement.adsterra.enabled && Boolean(placement.adsterra.scriptSrc);
  const canUseMonetag =
    config.monetagEnabled && placement.monetag.enabled && Boolean(placement.monetag.scriptSrc);

  if (placement.preferredNetwork === 'adsterra' && canUseAdsterra) return 'adsterra';
  if (placement.preferredNetwork === 'monetag' && canUseMonetag) return 'monetag';
  if (canUseAdsterra) return 'adsterra';
  if (canUseMonetag) return 'monetag';

  return null;
}

export function isPlacementActive(
  placementId: AdPlacementId,
  config: AdvertisingConfig = getAdvertisingConfig()
): boolean {
  if (config.devPlaceholdersEnabled && config.placements[placementId]?.enabled) {
    return true;
  }
  return resolveActiveNetworkForPlacement(placementId, config) !== null;
}
