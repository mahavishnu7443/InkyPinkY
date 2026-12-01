export interface ScriptLoadOptions {
  src: string;
  async?: boolean;
  dataAttributes?: Record<string, string>;
  target?: HTMLElement | null;
}

const loadedScripts = new Set<string>();
const inflightScripts = new Map<string, Promise<void>>();
const failedScripts = new Set<string>();

/**
 * Safely loads an external ad network script at most once per unique src+zone key.
 * Prevents duplicate injections across React re-renders and StrictMode double mounts.
 * Never uses eval().
 */
export function loadExternalAdScript(options: ScriptLoadOptions): Promise<void> {
  if (typeof document === 'undefined') {
    return Promise.resolve();
  }

  const { src, async = true, dataAttributes = {}, target } = options;
  if (!src || !/^https:\/\//i.test(src)) {
    return Promise.reject(new Error('Invalid or non-HTTPS ad script URL.'));
  }

  const cacheKey = `${src}|${JSON.stringify(dataAttributes)}`;

  if (failedScripts.has(cacheKey)) {
    return Promise.reject(new Error('Ad script previously failed to load.'));
  }

  if (loadedScripts.has(cacheKey)) {
    return Promise.resolve();
  }

  const existingInflight = inflightScripts.get(cacheKey);
  if (existingInflight) {
    return existingInflight;
  }

  // Also check if a matching script tag already exists in the DOM
  const existingTag = document.querySelector<HTMLScriptElement>(
    `script[data-inkypinky-ad-key="${CSS.escape(cacheKey)}"]`
  );
  if (existingTag) {
    loadedScripts.add(cacheKey);
    return Promise.resolve();
  }

  const promise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = async;
    script.setAttribute('data-inkypinky-ad-key', cacheKey);
    script.setAttribute('data-cfasync', 'false');

    for (const [attr, val] of Object.entries(dataAttributes)) {
      if (val) {
        script.setAttribute(attr, val);
      }
    }

    script.onload = () => {
      loadedScripts.add(cacheKey);
      inflightScripts.delete(cacheKey);
      resolve();
    };

    script.onerror = () => {
      failedScripts.add(cacheKey);
      inflightScripts.delete(cacheKey);
      script.remove();
      reject(new Error(`Failed to load ad script: ${src}`));
    };

    const mountPoint = target || document.body || document.head;
    mountPoint.appendChild(script);
  });

  inflightScripts.set(cacheKey, promise);
  return promise;
}

export function resetAdScriptRegistryForTests(): void {
  loadedScripts.clear();
  inflightScripts.clear();
  failedScripts.clear();
}
