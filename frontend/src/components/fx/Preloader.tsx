import { animate, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useInteractions';

interface PreloaderProps { onDone: () => void; }

const COUNT_MS = 900;
const VISIT_KEY = 'siqre:visited';
const DEMO_KEY = 'siqre:demo-preload';

export function Preloader({ onDone }: PreloaderProps): JSX.Element {
  const reduced = useReducedMotion();
  const wordRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<'load' | 'flip' | 'exit'>('load');
  const [demo, setDemo] = useState(false);
  const doneRef = useRef(false);
  const skipRef = useRef(false);

  const finish = (): void => {
    if (doneRef.current) return;
    doneRef.current = true;
    try { window.sessionStorage.setItem(VISIT_KEY, '1'); window.sessionStorage.removeItem(DEMO_KEY); } catch { /* noop */ }
    onDone();
  };

  useEffect(() => {
    let isDemo = false;
    let visited = false;
    try {
      isDemo = window.sessionStorage.getItem(DEMO_KEY) === '1' || new URLSearchParams(window.location.search).get('reset') === '1';
      visited = window.sessionStorage.getItem(VISIT_KEY) === '1';
    } catch { /* noop */ }
    setDemo(isDemo);
    if (reduced || (visited && !isDemo)) {
      const t = window.setTimeout(finish, 120);
      return () => window.clearTimeout(t);
    }

    const onSkip = (): void => { skipRef.current = true; finish(); };
    window.addEventListener('pointerdown', onSkip, { once: true });
    window.addEventListener('keydown', onSkip, { once: true });

    let raf = 0;
    let flipControls: { stop: () => void } | null = null;
    const startedAt = performance.now();

    const startFlip = (): void => {
      if (skipRef.current) return;
      setPhase('flip');
      const word = wordRef.current;
      const target = document.getElementById('hero-title');
      if (!word || !target) { window.setTimeout(finish, 150); return; }
      const from = word.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      const dx = to.left + to.width / 2 - (from.left + from.width / 2);
      const dy = to.top + to.height / 2 - (from.top + from.height / 2);
      const scale = to.width / Math.max(1, from.width);
      flipControls = animate(word, { x: dx, y: dy, scaleX: scale, scaleY: scale, opacity: 0 }, {
        duration: 0.7, ease: [0.22, 1, 0.36, 1],
        onComplete: () => { setPhase('exit'); window.setTimeout(finish, 180); },
      });
    };

    const tick = (now: number): void => {
      if (skipRef.current) return;
      const p = Math.min(1, (now - startedAt) / COUNT_MS);
      const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      const value = Math.round(eased * 100);
      if (counterRef.current) counterRef.current.textContent = String(value);
      if (barRef.current) barRef.current.style.width = `${value}%`;
      if (p < 1) raf = requestAnimationFrame(tick);
      else window.setTimeout(startFlip, 120);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      flipControls?.stop();
      window.removeEventListener('pointerdown', onSkip);
      window.removeEventListener('keydown', onSkip);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  return (
    <motion.div className="fixed inset-0 z-[100] cursor-pointer" aria-hidden="true" animate={{ opacity: phase === 'exit' ? 0 : 1 }} transition={{ duration: 0.25 }}>
      <div className="absolute inset-0 bg-bg-primary" />
      <div className="absolute inset-0 flex items-center justify-center">
        <span ref={wordRef} className={`shimmer-text shimmer-glow font-display text-5xl font-black tracking-tight md:text-7xl ${phase === 'load' ? 'preloader-breathe' : ''}`} style={{ transformOrigin: 'center center' }}>siqre</span>
      </div>
      {demo && <span className="chip absolute left-6 top-6">demo</span>}
      <div className="absolute bottom-10 right-8 font-display text-4xl font-black tabular-nums text-ink/30 md:text-6xl"><span ref={counterRef}>0</span></div>
      <div className="absolute bottom-0 left-0 h-[2px] w-full bg-white/5"><div ref={barRef} className="progress-gradient h-full w-0 shadow-glow-sm" /></div>
      <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[10px] font-bold uppercase tracking-[0.3em] text-ink-faint">клик / любая клавиша — пропустить</p>
    </motion.div>
  );
}