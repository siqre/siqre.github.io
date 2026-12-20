import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { FALLBACK_CONFIG, loadSiteConfig } from '../config/siteConfig';
import type { SiteConfig } from '../types/site';

type ApiSource = 'api' | 'fallback';

interface ConfigContextValue { config: SiteConfig; source: ApiSource; loading: boolean; }
const ConfigContext = createContext<ConfigContextValue | null>(null);

export function ConfigProvider({ children }: { children: ReactNode }): JSX.Element {
  const [config, setConfig] = useState<SiteConfig>(FALLBACK_CONFIG);
  const [source, setSource] = useState<ApiSource>('fallback');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let alive = true;
    void loadSiteConfig().then((loaded) => {
      if (!alive) return;
      setConfig(loaded.config);
      setSource(loaded.source);
      setLoading(false);
    });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    document.title = config.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', config.meta.description);
  }, [config]);

  const value = useMemo<ConfigContextValue>(() => ({ config, source, loading }), [config, source, loading]);
  return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>;
}

export function useConfig(): ConfigContextValue {
  const ctx = useContext(ConfigContext);
  if (!ctx) throw new Error('useConfig должен вызываться внутри ConfigProvider');
  return ctx;
}