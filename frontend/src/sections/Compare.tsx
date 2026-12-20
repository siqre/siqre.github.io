import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { Reveal } from '../components/fx/Reveal';
import { SectionHead } from '../components/ui/SectionHead';
import { usePersistentState } from '../hooks/usePersistentState';
import { clamp } from '../lib/format';
import { useConfig } from '../state/ConfigContext';

function BeforeMock(): JSX.Element {
  return (
    <div className="flex h-full flex-col bg-[#181818] p-4 font-serif text-neutral-400 md:p-8" aria-hidden="true">
      <div className="border-b border-neutral-700 pb-3">
        <p className="text-base font-bold text-neutral-300 md:text-lg">МОЯ ФИРМА ™</p>
        <p className="mt-1 text-[10px] underline md:text-xs">Главная | Услуги | Контакты | Гостевая книга</p>
      </div>
      <p className="mt-4 text-lg text-neutral-300 md:mt-5 md:text-xl">Добро пожаловать на наш сайт!</p>
      <p className="mt-2 max-w-sm text-[10px] leading-relaxed md:text-xs">Мы рады приветствовать вас. Наш сайт находится в разработке.</p>
      <div className="mt-4 grid max-w-md grid-cols-2 gap-2 md:mt-5">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="border border-neutral-700 bg-neutral-800 p-2 text-[9px] md:p-3 md:text-[10px]">
            Раздел сайта {index + 1}
            <div className="mt-2 h-1.5 w-3/4 bg-neutral-700" />
          </div>
        ))}
      </div>
      <div className="mt-auto pt-3 text-[9px] text-neutral-500 md:pt-4 md:text-[10px]">Счётчик: 001337</div>
    </div>
  );
}

function AfterMock(): JSX.Element {
  return (
    <div className="mesh-vivid relative flex h-full flex-col items-center overflow-hidden p-4 md:p-8" aria-hidden="true">
      <div className="media-grid pointer-events-none absolute inset-0 opacity-40" />
      <div className="glass relative flex items-center gap-2 rounded-full px-4 py-1.5 md:gap-3 md:px-5 md:py-2">
        <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-glow-sm md:h-2 md:w-2" />
        <span className="font-display text-[10px] font-extrabold tracking-widest text-ink md:text-xs">SIQRE FLAGSHIP</span>
      </div>
      <div className="relative mt-4 flex flex-1 flex-col items-center justify-center text-center md:mt-5">
        <p className="mt-2 font-display text-xl font-black leading-tight text-ink md:mt-3 md:text-2xl lg:text-4xl">
          САЙТ, КОТОРЫЙ
          <span className="shimmer-text block">ПРОДАЁТ 24/7</span>
        </p>
      </div>
    </div>
  );
}

export function Compare(): JSX.Element {
  const { config } = useConfig();
  const [savedPos, setSavedPos] = usePersistentState<number>('siqre:compare', 50);
  const containerRef = useRef<HTMLDivElement>(null);
  const afterRef = useRef<HTMLDivElement>(null);
  const dividerRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef(savedPos);
  const displayRef = useRef(savedPos);
  const draggingRef = useRef(false);
  const rafRef = useRef(0);
  const runningRef = useRef(false);
  const lastRef = useRef(0);
  const ensureLoopRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    const paint = (value: number): void => {
      const after = afterRef.current;
      const divider = dividerRef.current;
      const handle = handleRef.current;
      if (after) after.style.clipPath = `inset(0 0 0 ${value}%)`;
      if (divider) divider.style.left = `${value}%`;
      if (handle) {
        handle.style.left = `${value}%`;
        handle.setAttribute('aria-valuenow', String(Math.round(value)));
      }
    };

    const loop = (now: number): void => {
      if (!runningRef.current) return;
      const dt = Math.min(0.05, (now - lastRef.current) / 1000);
      lastRef.current = now;
      const delta = targetRef.current - displayRef.current;
      if (Math.abs(delta) < 0.05 && !draggingRef.current) {
        displayRef.current = targetRef.current;
        paint(displayRef.current);
        runningRef.current = false;
        setSavedPos(Math.round(targetRef.current));
        return;
      }
      displayRef.current += delta * (1 - Math.exp(-dt * 14));
      paint(displayRef.current);
      rafRef.current = requestAnimationFrame(loop);
    };

    ensureLoopRef.current = () => {
      if (runningRef.current) return;
      runningRef.current = true;
      lastRef.current = performance.now();
      rafRef.current = requestAnimationFrame(loop);
    };
    paint(displayRef.current);
  }, []);

  const setTargetFromClientX = (clientX: number): void => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    targetRef.current = clamp(((clientX - rect.left) / rect.width) * 100, 4, 96);
    ensureLoopRef.current();
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>): void => {
    draggingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    setTargetFromClientX(event.clientX);
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>): void => { 
    if (draggingRef.current) setTargetFromClientX(event.clientX); 
  };
  const onPointerUp = (): void => { 
    draggingRef.current = false; 
    ensureLoopRef.current();
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.key === 'ArrowLeft') targetRef.current = clamp(targetRef.current - 4, 4, 96);
    else if (event.key === 'ArrowRight') targetRef.current = clamp(targetRef.current + 4, 4, 96);
    else return;
    event.preventDefault();
    ensureLoopRef.current();
  };

  return (
    <section id="compare" className="section-shell cv-auto" aria-labelledby="compare-title">
      <SectionHead kicker="// Сравнение" title={config.compare.title} subtitle={config.compare.subtitle} align="center" />
      <Reveal delay={0.15}>
        <div
          ref={containerRef}
          className="relative mx-auto mt-8 h-[320px] max-w-4xl cursor-ew-resize touch-none select-none overflow-hidden rounded-2xl border border-white/10 md:mt-14 md:h-[440px] md:rounded-3xl"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div className="absolute inset-0">
            <BeforeMock />
          </div>
          <div ref={afterRef} className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${savedPos}%)` }}>
            <AfterMock />
          </div>
          <div ref={dividerRef} className="compare-divider absolute bottom-0 top-0 w-[2px]" style={{ left: `${savedPos}%` }} aria-hidden="true" />
          <div
            ref={handleRef}
            role="slider"
            tabIndex={0}
            aria-label="Разделитель сравнения"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={savedPos}
            onKeyDown={onKeyDown}
            className="glass absolute top-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center rounded-full border-accent text-accent-soft shadow-glow md:h-12 md:w-12"
            style={{ left: `${savedPos}%`, touchAction: 'none' }}
          >
            <span className="flex items-center" aria-hidden="true">
              <ChevronLeft size={12} className="md:size-[14px]" />
              <ChevronRight size={12} className="md:size-[14px]" />
            </span>
          </div>
        </div>
      </Reveal>
    </section>
  );
}