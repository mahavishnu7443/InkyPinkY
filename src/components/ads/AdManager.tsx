import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { getAdvertisingConfig } from '../../config/adConfig';
import type { AdvertisingConfig } from '../../types/ads';

const AdvertisingContext = createContext<AdvertisingConfig | null>(null);

/**
 * Global advertising coordinator.
 * - Exposes parsed advertising configuration to AdSlot components.
 * - Injects Monetag site verification <meta name="monetag"> tag ONLY when configured.
 */
export function AdManager({ children }: { children: ReactNode }) {
  const config = useMemo(() => getAdvertisingConfig(), []);

  useEffect(() => {
    if (typeof document === 'undefined') return;

    const existing = document.head.querySelector<HTMLMetaElement>('meta[name="monetag"]');

    if (!config.monetagMetaToken) {
      if (existing) existing.remove();
      return;
    }

    const meta = existing || document.createElement('meta');
    meta.setAttribute('name', 'monetag');
    meta.setAttribute('content', config.monetagMetaToken);
    if (!existing) {
      document.head.appendChild(meta);
    }
  }, [config.monetagMetaToken]);

  return (
    <AdvertisingContext.Provider value={config}>{children}</AdvertisingContext.Provider>
  );
}

export function useAdvertisingConfig(): AdvertisingConfig {
  const ctx = useContext(AdvertisingContext);
  return ctx ?? getAdvertisingConfig();
}
