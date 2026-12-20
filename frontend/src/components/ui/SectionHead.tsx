import { motion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { Reveal } from '../fx/Reveal';
import { ShimmerText } from '../fx/ShimmerText';
import { useReducedMotion } from '../../hooks/useInteractions';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#§∆';

function DecodeKicker({ text }: { text: string }): JSX.Element {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (reduced) { element.textContent = text; return; }
    let raf = 0;
    let started = false;
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (!entry?.isIntersecting || started) return;
      started = true;
      observer.disconnect();
      const startedAt = performance.now();
      const tick = (now: number): void => {
        const p = Math.min(1, (now - startedAt) / 620);
        const revealed = Math.floor(p * text.length);
        let out = '';
        for (let i = 0; i < text.length; i += 1) out += i < revealed || text[i] === ' ' ? text[i] : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        element.textContent = out;
        if (p < 1) raf = requestAnimationFrame(tick);
        else element.textContent = text;
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    observer.observe(element);
    return () => { observer.disconnect(); cancelAnimationFrame(raf); };
  }, [text, reduced]);
  return <span ref={ref} className="kicker">{text}</span>;
}

interface SectionHeadProps { kicker: string; title: string; subtitle?: string; align?: 'left' | 'center'; }

export function SectionHead({ kicker, title, subtitle, align = 'left' }: SectionHeadProps): JSX.Element {
  const centered = align === 'center';
  const reduced = useReducedMotion();
  return (
    <div className={centered ? 'text-center' : ''}>
      <DecodeKicker text={kicker} />
      <span className="relative mt-4 inline-block overflow-hidden">
        <ShimmerText as="h2" text={title} className="section-title !mt-0" />
        {!reduced && (
          <>
            <motion.span aria-hidden="true" className="title-sweep" initial={{ x: '-130%' }} whileInView={{ x: '130%' }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: 1.2, delay: 0.3, ease: [0.22, 1, 0.36, 1] }} />
            <motion.span aria-hidden="true" className="title-sweep title-sweep--second" initial={{ x: '-130%' }} whileInView={{ x: '130%' }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: 1.2, delay: 0.5, ease: [0.22, 1, 0.36, 1] }} />
          </>
        )}
      </span>
      {subtitle !== undefined && (
        <Reveal delay={0.1}><p className={`section-sub ${centered ? 'section-sub-center' : ''}`}>{subtitle}</p></Reveal>
      )}
    </div>
  );
}