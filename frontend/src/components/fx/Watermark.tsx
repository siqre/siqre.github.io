import { useLayoutEffect, useRef } from 'react';
import { useReducedMotion } from '../../hooks/useInteractions';
import { gsap } from '../../lib/gsap';

interface WatermarkProps {
  word: string;
  className?: string;
}

/** Гигантское контурное слово секции с медленным скролл-параллаксом. */
export function Watermark({ word, className }: WatermarkProps): JSX.Element {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    const el = ref.current;
    const host = el?.parentElement;
    if (!el || !host || reduced) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { yPercent: 16 },
        {
          yPercent: -16,
          ease: 'none',
          scrollTrigger: { trigger: host, start: 'top bottom', end: 'bottom top', scrub: 1.2 },
        },
      );
    }, host);
    return () => ctx.revert();
  }, [reduced, word]);

  return (
    <span ref={ref} aria-hidden="true" className={`watermark ${className ?? ''}`}>
      {word}
    </span>
  );
}