import { useEffect, useMemo, useRef, useState } from 'react';
import type { AdsterraSlotConfig } from '../../types/ads';
import { loadExternalAdScript } from '../../utils/adScriptLoader';

interface AdsterraAdProps {
  config: AdsterraSlotConfig;
  placementLabel: string;
  onError?: () => void;
}

/**
 * Renders an official Adsterra ad placement.
 * - Banner format (bannerKey + scriptSrc): rendered inside a sandboxed/scoped iframe
 *   with JSON-serialized atOptions so multiple banners never collide and eval() is never used.
 * - Native / script format (scriptSrc + optional containerId): loads the official script once.
 */
export function AdsterraAd({ config, placementLabel, onError }: AdsterraAdProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const initializedKeyRef = useRef<string>('');
  const [failed, setFailed] = useState(false);

  const width = config.width || 300;
  const height = config.height || 250;

  const bannerSrcDoc = useMemo(() => {
    if (!config.bannerKey || !config.scriptSrc) return '';

    const optionsJson = JSON.stringify({
      key: config.bannerKey,
      format: 'iframe',
      height,
      width,
      params: {},
    });

    const safeScriptSrc = config.scriptSrc.replace(/"/g, '&quot;');

    return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      html, body { margin: 0; padding: 0; overflow: hidden; background: transparent; display: flex; justify-content: center; align-items: center; }
    </style>
  </head>
  <body>
    <script type="text/javascript">
      var atOptions = ${optionsJson};
    </script>
    <script type="text/javascript" src="${safeScriptSrc}"></script>
  </body>
</html>`;
  }, [config.bannerKey, config.scriptSrc, height, width]);

  useEffect(() => {
    if (!config.enabled || !config.scriptSrc || config.bannerKey) return;

    const initKey = `${config.scriptSrc}|${config.containerId || ''}`;
    if (initializedKeyRef.current === initKey) return;
    initializedKeyRef.current = initKey;

    loadExternalAdScript({
      src: config.scriptSrc,
      async: true,
      target: containerRef.current,
    }).catch(() => {
      setFailed(true);
      onError?.();
    });
  }, [config.enabled, config.scriptSrc, config.containerId, config.bannerKey, onError]);

  if (!config.enabled || !config.scriptSrc || failed) {
    return null;
  }

  if (config.bannerKey) {
    return (
      <div className="flex w-full justify-center overflow-hidden">
        <iframe
          title={`Advertisement — ${placementLabel}`}
          srcDoc={bannerSrcDoc}
          width={width}
          height={height}
          loading="lazy"
          scrolling="no"
          sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-same-origin"
          className="max-w-full border-0 bg-transparent"
          style={{ width: `${width}px`, height: `${height}px` }}
          onError={() => {
            setFailed(true);
            onError?.();
          }}
        />
      </div>
    );
  }

  return (
    <div ref={containerRef} className="flex w-full justify-center overflow-hidden">
      {config.containerId && <div id={config.containerId} className="w-full" />}
    </div>
  );
}
