type VitalEntry = { name: string; value: number };

function report(entry: VitalEntry): void {
  if (import.meta.env.DEV) {
    console.info(`[siqre vitals] ${entry.name}: ${entry.value.toFixed(entry.name === 'CLS' ? 3 : 0)}`);
  }
  window.dispatchEvent(new CustomEvent('siqre:vital', { detail: entry }));
}

function observe(type: string, handler: (entry: PerformanceEntry) => void): void {
  if (!('PerformanceObserver' in window)) return;
  try {
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) handler(entry);
    });
    observer.observe({ type, buffered: true } as PerformanceObserverInit);
  } catch {
    /* тип не поддерживается браузером */
  }
}

/** Инициализация Core Web Vitals: вызывается один раз из App. */
export function initVitals(): void {
  observe('largest-contentful-paint', (entry) => report({ name: 'LCP', value: entry.startTime }));

  let cls = 0;
  observe('layout-shift', (entry) => {
    const e = entry as PerformanceEntry & { hadRecentInput?: boolean; value?: number };
    if (!e.hadRecentInput) cls += e.value ?? 0;
    report({ name: 'CLS', value: cls });
  });

  observe('event', (entry) => {
    const e = entry as PerformanceEntry & { duration?: number; interactionId?: number };
    if (e.interactionId && (e.duration ?? 0) > 40) report({ name: 'INP', value: e.duration ?? 0 });
  });
}