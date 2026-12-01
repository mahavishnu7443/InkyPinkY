import { useEffect, useRef, useState } from 'react';
import type { MonetagSlotConfig } from '../../types/ads';
import { loadExternalAdScript } from '../../utils/adScriptLoader';

interface MonetagAdProps {
  config: MonetagSlotConfig;
  placementLabel: string;
  onError?: () => void;
}

/**
 * Renders an official Monetag placement script once per unique zone/script configuration.
 * Remains completely inactive until officially configured and enabled by the publisher.
 */
export function MonetagAd({ config, placementLabel, onError }: MonetagAdProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const initializedKeyRef = useRef<string>('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!config.enabled || !config.scriptSrc) return;

    const initKey = `${config.scriptSrc}|${config.zoneId || ''}|${config.containerId || ''}`;
    if (initializedKeyRef.current === initKey) return;
    initializedKeyRef.current = initKey;

    loadExternalAdScript({
      src: config.scriptSrc,
      async: true,
      dataAttributes: config.zoneId ? { 'data-zone': config.zoneId } : {},
      target: containerRef.current,
    }).catch(() => {
      setFailed(true);
      onError?.();
    });
  }, [config.enabled, config.scriptSrc, config.zoneId, config.containerId, onError]);

  if (!config.enabled || !config.scriptSrc || failed) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      aria-label={`Advertisement — ${placementLabel}`}
      className="flex w-full justify-center overflow-hidden"
    >
      {config.containerId && <div id={config.containerId} className="w-full" />}
    </div>
  );
}
