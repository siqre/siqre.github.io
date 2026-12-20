import { motion } from 'framer-motion';
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AuroraBackground, type SectionId } from './components/fx/AuroraBackground';
import { Marquee } from './components/fx/Marquee';
import { Preloader } from './components/fx/Preloader';
import { CookieConsent } from './components/ui/CookieConsent';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { ScrollThread } from './components/ui/ScrollThread';
import { ScrollProgress } from './components/ui/ScrollProgress';
import { SectionSkeleton } from './components/ui/SectionSkeleton';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { useKonami } from './hooks/useKonami';
import { ScrollProvider, type ScrollApi } from './state/ScrollContext';
import { ConfigProvider, useConfig } from './state/ConfigContext';
import { SoundProvider } from './state/SoundContext';
import { ThemeProvider } from './state/ThemeContext';
import { ToastProvider, useToast } from './state/ToastContext';
import { Hero } from './sections/Hero';

const Compare = lazy(() => import('./sections/Compare').then((m) => ({ default: m.Compare })));
const Bento = lazy(() => import('./sections/Bento').then((m) => ({ default: m.Bento })));
const Showcase = lazy(() => import('./sections/Showcase').then((m) => ({ default: m.Showcase })));
const Process = lazy(() => import('./sections/Process').then((m) => ({ default: m.Process })));
const Faq = lazy(() => import('./sections/Faq').then((m) => ({ default: m.Faq })));
const Bot = lazy(() => import('./sections/Bot').then((m) => ({ default: m.Bot })));
const Contact = lazy(() => import('./sections/Contact').then((m) => ({ default: m.Contact })));

function RefreshOnMount(): null {
  useEffect(() => {
    const raf = requestAnimationFrame(() => window.dispatchEvent(new Event('siqre:sections-changed')));
    return () => cancelAnimationFrame(raf);
  }, []);
  return null;
}

function LazySection({ children }: { children: ReactNode }): JSX.Element {
  return (
    <Suspense fallback={<SectionSkeleton />}>
      <RefreshOnMount />
      {children}
    </Suspense>
  );
}

function Shell(): JSX.Element {
  const { config } = useConfig();
  const { push } = useToast();
  const [ready, setReady] = useState(false);
  const [bgSection, setBgSection] = useState<SectionId>('hero');
  const lockCountRef = useRef(0);
  const auroraWrapRef = useRef<HTMLDivElement>(null);
  const easterTimerRef = useRef(0);

  useEffect(() => {
    console.info('%c SIQRE ', 'background:#4F46E5;color:#fff;font-weight:900;border-radius:4px;padding:2px 6px', 'инженерия цифровых впечатлений');
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get('reset') === '1') {
      try { window.sessionStorage.removeItem('siqre:visited'); } catch { /* noop */ }
      url.searchParams.delete('reset');
      window.history.replaceState(null, '', url.toString());
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('preload-locked', !ready);
    return () => document.documentElement.classList.remove('preload-locked');
  }, [ready]);

  useEffect(() => {
    let raf = 0;
    let queued = false;
    const paint = (): void => {
      queued = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (p < 0.12) setBgSection('hero');
      else if (p > 0.82) setBgSection('footer');
      else setBgSection('mid');
    };
    const onScroll = (): void => { if (!queued) { queued = true; raf = requestAnimationFrame(paint); } };
    paint();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); };
  }, []);

  useEffect(() => {
    const wrap = auroraWrapRef.current;
    if (!wrap) return;
    let raf = 0;
    let queued = false;
    const paint = (): void => {
      queued = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      wrap.style.filter = `hue-rotate(${(p * 18).toFixed(1)}deg)`;
      wrap.style.opacity = String(1 - p * 0.4);
    };
    const onScroll = (): void => { if (!queued) { queued = true; raf = requestAnimationFrame(paint); } };
    paint();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); };
  }, [ready]);

  const unlockEaster = useCallback((): void => {
    document.body.classList.add('siqre-easter');
    push('success', 'Секрет найден ✦', 'Аврора вышла из берегов.');
    window.clearTimeout(easterTimerRef.current);
    easterTimerRef.current = window.setTimeout(() => document.body.classList.remove('siqre-easter'), 5000);
  }, [push]);
  useKonami(unlockEaster);
  useEffect(() => () => window.clearTimeout(easterTimerRef.current), []);

  const scrollTo = useCallback((target: number | string, immediate = false): void => {
    if (typeof target === 'number') { window.scrollTo({ top: target, behavior: immediate ? 'auto' : 'smooth' }); return; }
    const element = document.querySelector(target);
    if (element) {
      const top = element.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({ top, behavior: immediate ? 'auto' : 'smooth' });
    }
  }, []);
  const lock = useCallback((): void => { lockCountRef.current += 1; document.documentElement.classList.add('scroll-locked'); }, []);
  const unlock = useCallback((): void => {
    lockCountRef.current = Math.max(0, lockCountRef.current - 1);
    if (lockCountRef.current === 0) document.documentElement.classList.remove('scroll-locked');
  }, []);
  const scrollApi = useMemo<ScrollApi>(() => ({ scrollTo, lock, unlock }), [scrollTo, lock, unlock]);

  return (
    <ScrollProvider api={scrollApi}>
      <a href="#main" className="skip-link">К содержимому</a>
      <div ref={auroraWrapRef} className="fixed inset-0 -z-10">
        <AuroraBackground className="h-full w-full" section={bgSection} />
      </div>
      <div className="noise-texture" aria-hidden="true" />
      {!ready && <Preloader onDone={() => setReady(true)} />}
      {ready && (
        <>
          <ScrollProgress />
          <Header />
          <ScrollThread />
          <motion.main id="main" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, ease: 'easeOut' }}>
            <ErrorBoundary fallback={null}><Hero ready={ready} /></ErrorBoundary>
            <section className="marquee-band" aria-hidden="true">
              <Marquee items={config.marquee.items} />
              <Marquee items={config.marquee.items} reverse className="mt-3 opacity-70" />
            </section>
            <LazySection><Compare /></LazySection>
            <LazySection><Bento /></LazySection>
            <LazySection><Showcase /></LazySection>
            <LazySection><Process /></LazySection>
            <LazySection><Faq /></LazySection>
            <LazySection><Bot /></LazySection>
            <LazySection><Contact /></LazySection>
          </motion.main>
          <Footer />
          <CookieConsent />
        </>
      )}
    </ScrollProvider>
  );
}

export default function App(): JSX.Element {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ConfigProvider>
          <ToastProvider>
            <SoundProvider>
              <Shell />
            </SoundProvider>
          </ToastProvider>
        </ConfigProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}