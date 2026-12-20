import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Zap } from 'lucide-react';
import { useRef, type KeyboardEvent } from 'react';
import { BrandMark } from '../components/fx/BrandMark';
import { MagneticButton } from '../components/fx/MagneticButton';
import { ShimmerText } from '../components/fx/ShimmerText';
import { SectionHead } from '../components/ui/SectionHead';
import { usePersistentState } from '../hooks/usePersistentState';
import { useConfig } from '../state/ConfigContext';
import { useScroll } from '../state/ScrollContext';
import { useSound } from '../state/SoundContext';

export function Faq(): JSX.Element {
  const { config } = useConfig();
  const { play } = useSound();
  const { scrollTo } = useScroll();
  const [openId, setOpenId] = usePersistentState<string>('siqre:faq', config.faq.items[0]?.id ?? '');
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const openItem = config.faq.items.find((item) => item.id === openId) ?? config.faq.items[0];
  const openIndex = config.faq.items.findIndex((item) => item.id === openId);

  const pick = (id: string): void => { play('click'); setOpenId(id); };

  const onTabKey = (event: KeyboardEvent<HTMLElement>, index: number): void => {
    const count = config.faq.items.length;
    let next = index;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % count;
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index - 1 + count) % count;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = count - 1;
    else return;
    event.preventDefault();
    setOpenId(config.faq.items[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <section id="faq" className="section-shell cv-auto" aria-labelledby="faq-title">
      <SectionHead kicker="// FAQ" title={config.faq.title} subtitle="Коротко о главном. Остальное расскажет бот — он ниже." />
      <div className="mt-10 grid gap-6 lg:mt-14 lg:grid-cols-[1fr_1.15fr] lg:gap-8">
        <div className="flex flex-col gap-2.5 md:gap-3" role="tablist" aria-label="Вопросы" aria-orientation="vertical">
          {config.faq.items.map((item, index) => {
            const active = item.id === openId;
            return (
              <button
                key={item.id}
                ref={(el) => { tabRefs.current[index] = el; }}
                type="button" role="tab" id={`faq-tab-${item.id}`}
                aria-selected={active} aria-controls={`faq-panel-${item.id}`} tabIndex={active ? 0 : -1}
                onClick={() => pick(item.id)} onKeyDown={(event) => onTabKey(event, index)}
                className={`faq-item-btn ${active ? 'border-accent/60 bg-accent/10 shadow-glow-sm' : 'border-white/10 bg-bg-secondary/40 hover:border-accent/40'}`}
              >
                <span className={`font-display text-lg font-black tabular-nums ${active ? 'shimmer-text' : 'text-accent/50'}`}>{String(index + 1).padStart(2, '0')}</span>
                <span className={`flex-1 text-sm font-bold md:text-base ${active ? 'text-ink' : 'text-ink-muted'}`}>{item.q}</span>
                <span className={`h-2 w-2 shrink-0 rounded-full transition-all duration-300 ${active ? 'bg-accent shadow-glow-sm' : 'bg-white/15'}`} aria-hidden="true" />
              </button>
            );
          })}
        </div>

        <div className="relative hidden lg:block">
          <div className="panel sticky top-28 overflow-hidden rounded-3xl p-9">
            <div className="mesh-vivid pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
            <span className="faq-ghost pointer-events-none absolute -right-4 -top-8 font-display font-black" aria-hidden="true">
              {String(openIndex + 1).padStart(2, '0')}
            </span>
            <div className="relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={openItem.id} id={`faq-panel-${openItem.id}`} role="tabpanel" aria-labelledby={`faq-tab-${openItem.id}`}
                  initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  <ShimmerText as="div" text={String(openIndex + 1).padStart(2, '0')} glow className="faq-answer-num font-display font-black" />
                  <h3 className="mt-4 font-display text-xl font-extrabold tracking-tight text-ink">{openItem.q}</h3>
                  <p className="mt-4 text-base font-medium leading-relaxed text-ink-muted">{openItem.a}</p>
                </motion.div>
              </AnimatePresence>
              <div className="mt-8 flex items-center gap-4 border-t border-white/10 pt-6">
                <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-accent/40 bg-bg-primary/70">
                  <BrandMark animated className="h-8 w-auto" />
                  <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-bg-primary bg-emerald-400" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-ink">Бот siqre на связи</p>
                  <p className="flex items-center gap-1 text-[11px] font-semibold text-accent-soft"><Zap size={11} aria-hidden="true" />среднее время ответа: 2 сек</p>
                </div>
                <MagneticButton variant="ghost" className="!px-4 !py-2" onClick={() => scrollTo('#bot')}>
                  Спросить<ArrowRight size={14} aria-hidden="true" />
                </MagneticButton>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:hidden">
          <AnimatePresence initial={false}>
            {openItem && (
              <motion.div
                key={openItem.id} id={`faq-panel-${openItem.id}`} role="tabpanel"
                initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden"
              >
                <div className="panel rounded-3xl p-6">
                  <h3 className="font-display text-lg font-extrabold tracking-tight text-ink">{openItem.q}</h3>
                  <p className="mt-3 text-sm font-medium leading-relaxed text-ink-muted">{openItem.a}</p>
                  <MagneticButton variant="ghost" className="mt-5 w-full" onClick={() => scrollTo('#bot')}>Спросить бота 24/7<ArrowRight size={15} aria-hidden="true" /></MagneticButton>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}