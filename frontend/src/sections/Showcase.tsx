import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Link2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { MagneticButton } from '../components/fx/MagneticButton';
import { ShimmerText } from '../components/fx/ShimmerText';
import { SitePreview, type PreviewKind } from '../components/fx/SitePreview';
import { SpotlightCard } from '../components/fx/SpotlightCard';
import { Reveal } from '../components/fx/Reveal';
import { Watermark } from '../components/fx/Watermark';
import { SectionHead } from '../components/ui/SectionHead';
import { useConfig } from '../state/ConfigContext';
import { useScroll } from '../state/ScrollContext';
import { useToast } from '../state/ToastContext';
import type { CaseStudy } from '../types/site';

export function Showcase(): JSX.Element {
  const { config } = useConfig();
  const { scrollTo } = useScroll();
  const { push } = useToast();
  const cases = config.showcase.cases;
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useState<CaseStudy | null>(null);
  const [copied, setCopied] = useState(false);

  const openCase = (id: string): void => { const found = cases.find((c) => c.id === id); if (found) setActive(found); };

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('case');
    if (id) openCase(id);
    const onOpen = (event: Event): void => openCase((event as CustomEvent<string>).detail);
    window.addEventListener('siqre:open-case', onOpen);
    return () => window.removeEventListener('siqre:open-case', onOpen);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cases]);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (active) url.searchParams.set('case', active.id); else url.searchParams.delete('case');
    window.history.replaceState(null, '', url.toString());
  }, [active]);

  // ФИКС СКРОЛЛА: блокируем body, но скролл внутри модалки работает
  useEffect(() => {
    if (!active) return;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const prevOverflow = document.body.style.overflow;
    const prevPadding = document.body.style.paddingRight;
    document.body.style.overflow = 'hidden';
    document.body.style.paddingRight = `${scrollbarWidth}px`;

    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();

    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') { setActive(null); return; }
      if (event.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = panel.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,textarea,select,[tabindex]:not([tabindex="-1"])');
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPadding;
      previous?.focus();
    };
  }, [active]);

  const share = async (): Promise<void> => {
    const url = window.location.href;
    const nav = navigator as Navigator & { share?: (data: { url: string }) => Promise<void> };
    if (nav.share) { try { await nav.share({ url }); return; } catch { /* fallthrough */ } }
    try { await navigator.clipboard.writeText(url); } catch { /* noop */ }
    setCopied(true);
    push('success', 'Ссылка скопирована', 'Отправьте её — кейс откроется сразу.');
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <section id="cases" className="section-shell cv-auto overflow-hidden" aria-labelledby="cases-title">
      <Watermark word="РАБОТЫ" className="-right-[6%] top-4" />
      <div className="relative z-10">
        <SectionHead kicker="// Портфолио" title={config.showcase.title} subtitle={config.showcase.subtitle} align="center" />
        <div className="mt-8 grid grid-cols-1 gap-4 md:mt-16 md:grid-cols-2 md:gap-6 xl:grid-cols-3">
          {cases.map((caseItem, index) => (
            <Reveal key={caseItem.id} delay={(index % 3) * 0.08}>
              <SpotlightCard
                role="button" tabIndex={0} aria-label={`Открыть разбор: ${caseItem.title}`}
                className="case-card-hover flex h-full cursor-pointer flex-col gap-4 p-4 md:gap-5 md:p-5"
                onClick={() => setActive(caseItem)}
                onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setActive(caseItem); } }}
              >
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.2em] text-ink-faint">
                  <span className="text-accent-soft">{String(index + 1).padStart(2, '0')}</span><span>{caseItem.year}</span>
                </div>
                <SitePreview kind={caseItem.kind as PreviewKind} className="aspect-[16/10] w-full" />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-accent-soft">{caseItem.category}</p>
                  <h3 className="mt-2 font-display text-lg font-extrabold tracking-tight text-ink md:text-xl">{caseItem.title}</h3>
                  <p className="mt-2 line-clamp-2 text-sm font-medium text-ink-muted">{caseItem.summary}</p>
                </div>
                <div className="mt-auto flex flex-wrap gap-2">
                  {caseItem.tags.map((tag) => (<span key={tag} className="rounded-full border border-white/10 px-3 py-1 text-[11px] font-medium text-ink-muted">{tag}</span>))}
                </div>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {active && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 md:p-8">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="modal-scrim absolute inset-0" onClick={() => setActive(null)} aria-hidden="true" />
            <motion.div
              ref={panelRef} role="dialog" aria-modal="true" aria-labelledby="case-modal-title"
              initial={{ opacity: 0, y: 48, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 48, scale: 0.97 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="glass relative max-h-[86vh] w-full max-w-3xl overflow-y-auto rounded-2xl p-5 md:rounded-3xl md:p-10"
              style={{ touchAction: 'auto', WebkitOverflowScrolling: 'touch' }}
            >
              <div className="absolute right-3 top-3 flex gap-2 md:right-4 md:top-4">
                <button type="button" onClick={() => void share()} className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-ink transition-colors hover:border-accent hover:text-accent-soft" aria-label="Поделиться кейсом">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span key={copied ? 'ok' : 'link'} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} transition={{ duration: 0.2 }}>
                      {copied ? <Check size={16} className="text-accent" aria-hidden="true" /> : <Link2 size={16} aria-hidden="true" />}
                    </motion.span>
                  </AnimatePresence>
                </button>
                <button ref={closeRef} type="button" onClick={() => setActive(null)} className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-ink transition-colors hover:border-accent hover:text-accent-soft" aria-label="Закрыть разбор"><X size={16} aria-hidden="true" /></button>
              </div>
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-accent-soft">{active.category} · {active.year}</p>
              <ShimmerText as="h3" text={active.title} className="mt-3 block pr-20 font-display text-xl font-black md:pr-24 md:text-2xl lg:text-3xl" />
              <SitePreview kind={active.kind as PreviewKind} className="mt-5 aspect-[16/9] w-full md:mt-6" />
              <p className="mt-5 text-sm font-medium leading-relaxed text-ink-muted md:mt-6 md:text-base">{active.summary}</p>
              <div className="mt-6 grid gap-4 md:mt-8 md:grid-cols-2 md:gap-6">
                <div className="rounded-2xl border border-white/10 p-4 md:p-5"><p className="text-[10px] font-bold uppercase tracking-[0.28em] text-ink-faint">Задача</p><p className="mt-3 text-sm font-medium leading-relaxed text-ink-muted">{active.challenge}</p></div>
                <div className="rounded-2xl border border-accent/25 bg-accent/5 p-4 md:p-5"><p className="text-[10px] font-bold uppercase tracking-[0.28em] text-accent-soft">Решение</p><p className="mt-3 text-sm font-medium leading-relaxed text-ink-muted">{active.solution}</p></div>
              </div>
              <ul className="mt-6 flex flex-col gap-3 md:mt-8">
                {active.results.map((result) => (<li key={result} className="flex items-center gap-3 text-sm font-medium text-ink"><Check size={16} className="shrink-0 text-accent" aria-hidden="true" />{result}</li>))}
              </ul>
              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 md:mt-9">
                <div className="flex flex-wrap gap-2">{active.tags.map((tag) => (<span key={tag} className="chip">{tag}</span>))}</div>
                <MagneticButton onClick={() => { setActive(null); scrollTo('#contact'); }}>Хочу так же<ArrowRight size={15} aria-hidden="true" /></MagneticButton>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}