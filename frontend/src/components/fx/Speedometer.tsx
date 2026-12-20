import { useEffect, useId, useMemo, useRef } from 'react';
import { useReducedMotion } from '../../hooks/useInteractions';

const MAX_SPEED = 280;
const CX = 100;
const CY = 102;
const R = 72;
const START_DEG = 210;
const SWEEP_DEG = 240;
const LOOP_SECONDS = 16;

function polar(deg: number, radius: number): { x: number; y: number } {
  const rad = (deg * Math.PI) / 180;
  return { x: CX + radius * Math.cos(rad), y: CY - radius * Math.sin(rad) };
}
function smootherstep(x: number): number {
  const t = Math.min(1, Math.max(0, x));
  return t * t * t * (t * (t * 6 - 15) + 10);
}
function targetAt(t: number): number {
  const bell = t < 0.5 ? smootherstep(t / 0.5) : t < 0.86 ? 1 : 1 - smootherstep((t - 0.86) / 0.14);
  const dip1 = 18 * Math.exp(-Math.pow(t - 0.34, 2) / 0.008);
  const dip2 = 12 * Math.exp(-Math.pow(t - 0.62, 2) / 0.006);
  return Math.max(40, 60 + 180 * bell - (dip1 + dip2) * bell);
}

interface SpeedometerProps { label: string; }

export function Speedometer({ label }: SpeedometerProps): JSX.Element {
  const reduced = useReducedMotion();
  const uid = useId().replace(/:/g, '');
  const arcRef = useRef<SVGPathElement>(null);
  const needleRef = useRef<SVGGElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);

  const ticks = useMemo(() => {
    const list: { x1: number; y1: number; x2: number; y2: number; major: boolean; hot: boolean; key: number }[] = [];
    for (let v = 0; v <= MAX_SPEED; v += 10) {
      const deg = START_DEG - (v / MAX_SPEED) * SWEEP_DEG;
      const major = v % 40 === 0;
      const outer = polar(deg, R - 2);
      const inner = polar(deg, major ? R - 12 : R - 7);
      list.push({ x1: inner.x, y1: inner.y, x2: outer.x, y2: outer.y, major, hot: v >= 240, key: v });
    }
    return list;
  }, []);

  const labels = useMemo(() => [0, 80, 160, 240, 280].map((v) => {
    const p = polar(START_DEG - (v / MAX_SPEED) * SWEEP_DEG, R - 22);
    return { v, x: p.x, y: p.y };
  }), []);

  const arcPath = useMemo(() => {
    const s = polar(START_DEG, R);
    const e = polar(START_DEG - SWEEP_DEG, R);
    return `M ${s.x.toFixed(2)} ${s.y.toFixed(2)} A ${R} ${R} 0 1 1 ${e.x.toFixed(2)} ${e.y.toFixed(2)}`;
  }, []);

  useEffect(() => {
    const arc = arcRef.current;
    const needle = needleRef.current;
    const readout = readoutRef.current;
    if (!arc || !needle || !readout) return;

    const paint = (v: number): void => {
      const t = Math.min(1, Math.max(0, v / MAX_SPEED));
      arc.setAttribute('stroke-dasharray', `${(t * 100).toFixed(2)} 100`);
      needle.setAttribute('transform', `rotate(${(t * SWEEP_DEG - 120).toFixed(2)} ${CX} ${CY})`);
      readout.textContent = String(Math.round(v));
      const hot = t > 0.88;
      arc.style.filter = hot ? 'drop-shadow(0 0 14px rgb(var(--accent-primary) / 0.9))' : 'drop-shadow(0 0 8px rgb(var(--accent-primary) / 0.5))';
      needle.style.filter = hot ? 'drop-shadow(0 0 12px rgb(var(--accent-soft) / 0.95))' : 'drop-shadow(0 0 6px rgb(var(--accent-primary) / 0.8))';
    };

    if (reduced) { paint(196); return; }

    let raf = 0;
    let running = false;
    let inView = true;
    let pageVisible = document.visibilityState === 'visible';
    let elapsed = 0;
    let value = targetAt(0);
    let last = performance.now();

    const loop = (now: number): void => {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;
      const target = targetAt((elapsed % LOOP_SECONDS) / LOOP_SECONDS);
      value += (target - value) * (1 - Math.exp(-dt * 3.5));
      paint(value);
      raf = requestAnimationFrame(loop);
    };
    const update = (): void => {
      const should = inView && pageVisible;
      if (should && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
      else if (!should && running) { running = false; cancelAnimationFrame(raf); }
    };
    const host = needle.closest('svg');
    const io = new IntersectionObserver((entries) => { inView = entries[0]?.isIntersecting ?? true; update(); }, { threshold: 0.2 });
    if (host) io.observe(host);
    const onVisibility = (): void => { pageVisible = document.visibilityState === 'visible'; update(); };
    document.addEventListener('visibilitychange', onVisibility);
    paint(value);
    update();
    return () => { running = false; cancelAnimationFrame(raf); io.disconnect(); document.removeEventListener('visibilitychange', onVisibility); };
  }, [reduced]);

  return (
    <div className="relative flex h-full w-full items-center justify-center" role="img" aria-label={`${label}: спидометр скорости загрузки`}>
      <svg viewBox="0 0 200 140" className="h-full w-auto max-w-full" aria-hidden="true">
        <defs>
          <linearGradient id={`arc-${uid}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="55%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
          <linearGradient id={`needle-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E879F9" />
            <stop offset="100%" stopColor="#4F46E5" />
          </linearGradient>
        </defs>
        <path d={arcPath} fill="none" stroke="rgb(255 255 255 / 0.08)" strokeWidth="7" strokeLinecap="round" />
        <path ref={arcRef} d={arcPath} fill="none" stroke={`url(#arc-${uid})`} strokeWidth="7" strokeLinecap="round" pathLength={100} strokeDasharray="0 100" className="speedo-arc" />
        {ticks.map((t) => (
          <line key={t.key} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2}
            stroke={t.hot ? '#8B5CF6' : t.major ? 'rgb(244 244 245 / 0.55)' : 'rgb(244 244 245 / 0.22)'}
            strokeWidth={t.major ? 2 : 1} />
        ))}
        {labels.map((l) => (
          <text key={l.v} x={l.x} y={l.y} textAnchor="middle" dominantBaseline="middle" fontSize="7" fontWeight="600"
            fill="rgb(161 161 170 / 0.9)" style={{ fontFamily: '"Inter Variable", Arial, sans-serif' }}>{l.v}</text>
        ))}
        <g ref={needleRef} className="speedo-needle">
          <polygon points={`${CX},${CY - 58} ${CX - 3.5},${CY} ${CX + 3.5},${CY}`} fill={`url(#needle-${uid})`} />
          <circle cx={CX} cy={CY} r="7" fill="rgb(var(--bg-secondary))" stroke="#8B5CF6" strokeWidth="2" />
        </g>
        <circle cx={CX} cy={CY} r="2.5" fill="#E879F9" />
      </svg>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center gap-2">
        <span className="font-sans text-3xl font-extrabold tabular-nums text-ink">
          <span ref={readoutRef}>0</span>
          <span className="ml-1.5 text-[10px] font-bold uppercase tracking-[0.24em] text-ink-faint">km/h</span>
        </span>
        <span className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-widest text-accent-soft opacity-80">
          <span className="live-dot h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          live
        </span>
      </div>
    </div>
  );
}