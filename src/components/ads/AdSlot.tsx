import { useCallback, useState } from 'react';
import { resolveActiveNetworkForPlacement } from '../../config/adConfig';
import type { AdPlacementId } from '../../types/ads';
import { useAdvertisingConfig } from './AdManager';
import { AdsterraAd } from './AdsterraAd';
import { MonetagAd } from './MonetagAd';

interface AdSlotProps {
  placement: AdPlacementId;
  className?: string;
}

/**
 * Universal advertisement slot component.
 * - Returns null immediately if advertising is disabled or unconfigured (no empty boxes).
 * - Renders safe wireframe placeholders ONLY in local development when explicitly opted in.
 * - Clearly labels sponsored placements so ads are never confused with navigation.
 */
export function AdSlot({ placement, className = '' }: AdSlotProps) {
  const config = useAdvertisingConfig();
  const [hasError, setHasError] = useState(false);

  const placementConfig = config.placements[placement];
  const activeNetwork = resolveActiveNetworkForPlacement(placement, config);

  const handleError = useCallback(() => {
    setHasError(true);
  }, []);

  if (!placementConfig || !placementConfig.enabled || hasError) {
    return null;
  }

  // Safe development-only placeholder mode (stripped in production builds)
  if (!activeNetwork && config.devPlaceholdersEnabled) {
    return (
      <aside
        aria-label={`Development advertisement placeholder: ${placementConfig.label}`}
        className={`my-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D6CFC4] bg-[#F6F2EB]/80 px-4 py-6 text-center ${className}`}
        style={{ minHeight: `${Math.min(placementConfig.defaultHeight, 250)}px` }}
      >
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
          Advertisement Slot (Dev Preview)
        </span>
        <span className="mt-1 text-xs font-medium text-zinc-700">
          {placementConfig.label} &middot; {placementConfig.responsiveLabel}
        </span>
      </aside>
    );
  }

  if (!activeNetwork) {
    return null;
  }

  const slotHeight =
    activeNetwork === 'adsterra'
      ? placementConfig.adsterra.height || placementConfig.defaultHeight
      : placementConfig.monetag.height || placementConfig.defaultHeight;

  return (
    <aside
      aria-label={`Advertisement: ${placementConfig.label}`}
      className={`my-6 flex flex-col items-center justify-center rounded-2xl border border-[#ECE7DF] bg-white/80 px-3 py-3.5 ${className}`}
    >
      <span className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-400 select-none">
        Advertisement
      </span>

      <div
        className="flex w-full items-center justify-center overflow-hidden"
        style={{ minHeight: `${slotHeight}px` }}
      >
        {activeNetwork === 'adsterra' ? (
          <AdsterraAd
            config={placementConfig.adsterra}
            placementLabel={placementConfig.label}
            onError={handleError}
          />
        ) : (
          <MonetagAd
            config={placementConfig.monetag}
            placementLabel={placementConfig.label}
            onError={handleError}
          />
        )}
      </div>
    </aside>
  );
}
