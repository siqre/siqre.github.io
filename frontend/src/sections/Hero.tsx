import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { LogoSlot } from '../components/fx/LogoSlot';
import { MagneticButton } from '../components/fx/MagneticButton';
import { useReducedMotion } from '../hooks/useInteractions';
import { useConfig } from '../state/ConfigContext';
import { useScroll } from '../state/ScrollContext';

function TypewriterText({ text, delay = 0 }: { text: string; delay?: number }): JSX.Element {
  const reduced = useReducedMotion();
  const [displayed, setDisplayed] = useState('');
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (reduced) { setDisplayed(text); setDone(true); return; }
    const timer = window.setTimeout(() => setStarted(true), delay);
    return () => window.clearTimeout(timer);
  }, [delay, reduced, text]);

  useEffect(() => {
    if (!started || reduced) return;
    let i = 0;
    const interval = window.setInterval(() => {
      i += 1;
      if (i <= text.length) setDisplayed(text.slice(0, i));
      else { setDone(true); window.clearInterval(interval); }
    }, 24);
    return () => window.clearInterval(interval);
  }, [started, text, reduced]);

  return <span>{displayed}{!done && <span className="animate-pulse text-accent-soft">|</span>}</span>;
}

interface HeroProps { ready: boolean; }

export function Hero({ ready }: HeroProps): JSX.Element {
  const { config } = useConfig();
  const { scrollTo } = useScroll();

  const cascade = (delay: number) => ({
    initial: { opacity: 0, y: 24, filter: 'blur(8px)' },
    animate: ready ? { opacity: 1, y: 0, filter: 'blur(0px)' } : { opacity: 0, y: 24, filter: 'blur(8px)' },
    transition: { duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] as const },
  });

  return (
    <section id="top" className="relative flex min-h-[100svh] items-center overflow-hidden pb-16 pt-24 md:pb-20 md:pt-28" aria-label="Главный экран">
      <div className="section-shell relative z-10 grid items-center gap-8 !py-0 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <motion.span {...cascade(0.15)} className="chip">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" aria-hidden="true" />
            {config.hero.badge}
          </motion.span>
          <h1
            id="hero-title"
            className="mt-6 font-display text-[clamp(2rem,8vw,4.5rem)] font-black leading-[1.04] tracking-tight text-ink transition-opacity duration-300 md:mt-7"
            style={{ opacity: ready ? 1 : 0 }}
            aria-label={config.hero.titleLines.join(' ')}
          >
            {config.hero.titleLines.map((line, index) =>
              index === config.hero.accentLine ? (
                <span key={`${line}-${index}`} className="shimmer-text shimmer-glow block">{line}</span>
              ) : (
                <span key={`${line}-${index}`} className="block">{line}</span>
              ),
            )}
          </h1>
          <motion.p {...cascade(0.32)} className="mt-5 max-w-xl text-base font-medium leading-relaxed text-ink-muted md:mt-7 md:text-lg">
            <TypewriterText text={config.hero.subtitle} delay={1200} />
          </motion.p>
          <motion.div {...cascade(0.44)} className="mt-6 flex flex-wrap items-center gap-3 md:mt-9 md:gap-4">
            <MagneticButton onClick={() => scrollTo('#contact')}>{config.hero.ctaPrimary}<ArrowRight size={16} aria-hidden="true" /></MagneticButton>
            <MagneticButton variant="ghost" onClick={() => scrollTo('#cases')}>{config.hero.ctaSecondary}<ArrowDownRight size={16} aria-hidden="true" /></MagneticButton>
          </motion.div>
          <motion.div {...cascade(0.56)} className="mt-6 flex flex-wrap gap-2 md:mt-10 md:gap-3">
            {config.hero.chips.map((chip) => (
              <span key={chip} className="rounded-full border border-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-ink-muted md:px-4 md:text-[11px]">{chip}</span>
            ))}
          </motion.div>
        </div>

        <motion.div {...cascade(0.38)} className="relative mx-auto w-full max-w-[320px] md:max-w-[480px]">
          <div className="relative grid aspect-square place-items-center">
            <div className="absolute inset-8 -z-10 rounded-full bg-accent/25 blur-[60px] md:blur-[80px]" aria-hidden="true" />
            <LogoSlot animated className="h-auto w-full" />
          </div>
        </motion.div>
      </div>

      <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 md:bottom-6 md:gap-3" aria-hidden="true">
        <span className="text-[9px] font-bold uppercase tracking-[0.4em] text-ink-faint md:text-[10px]">Scroll</span>
        <span className="scroll-cue-line" />
      </div>
    </section>
  );
}