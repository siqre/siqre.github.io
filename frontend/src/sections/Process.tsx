import { Code2, Compass, PenTool, Rocket } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Watermark } from '../components/fx/Watermark';
import { SectionHead } from '../components/ui/SectionHead';
import { useConfig } from '../state/ConfigContext';

const ICONS = [Compass, PenTool, Code2, Rocket];
const TINTS = ['from-indigo-500/20', 'from-violet-500/20', 'from-fuchsia-500/20', 'from-blue-500/20'];

export function Process(): JSX.Element {
  const { config } = useConfig();
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const cards = cardRefs.current.filter((el): el is HTMLDivElement => el !== null);
    if (cards.length === 0) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = cards.indexOf(entry.target as HTMLDivElement);
            if (idx >= 0) setActiveIndex(idx);
          }
        }
      },
      { threshold: 0.5 },
    );
    cards.forEach((card) => io.observe(card));
    return () => io.disconnect();
  }, [config.process.steps]);

  return (
    <section id="process" className="section-shell cv-auto overflow-hidden" aria-labelledby="process-title">
      <Watermark word="МЕТОД" className="-left-[4%] top-8" />
      <div className="relative z-10">
        <SectionHead kicker="// Процесс" title={config.process.title} subtitle={config.process.subtitle} />

        <div className="relative mt-8 flex flex-col gap-4 md:mt-16 md:gap-6">
          {config.process.steps.map((step, index) => {
            const Icon = ICONS[index % ICONS.length];
            const isActive = index === activeIndex;
            return (
              <div
                key={step.id}
                ref={(el) => { cardRefs.current[index] = el; }}
                className={`stack-card glass-flow transition-all duration-500 ${isActive ? 'border-accent/50 shadow-glow' : ''}`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className={`pointer-events-none absolute inset-0 rounded-3xl bg-gradient-to-br ${TINTS[index % TINTS.length]} to-transparent transition-opacity duration-500 ${isActive ? 'opacity-100' : 'opacity-40'}`} aria-hidden="true" />
                <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:gap-10">
                  <div className="flex items-center gap-4 md:w-44 md:shrink-0 md:flex-col md:items-start">
                    <span className={`font-display text-5xl font-black leading-none transition-all duration-500 md:text-6xl lg:text-7xl ${isActive ? 'shimmer-text shimmer-glow' : 'text-accent/60'}`}>{step.phase}</span>
                    
                    {/* ИКОНКА БЕЗ DRAW-ICON: Рендерится напрямую через Lucide */}
                    <span
                      className={`grid h-10 w-10 place-items-center rounded-xl border transition-all duration-500 md:h-12 md:w-12 ${
                        isActive 
                          ? 'scale-110 border-accent/60 bg-accent/20 text-accent-soft shadow-glow-sm' 
                          : 'border-accent/40 bg-accent/10 text-accent-soft'
                      }`}
                    >
                      <Icon size={20} strokeWidth={1.5} aria-hidden="true" className="md:size-[22px]" />
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 md:gap-3">
                      <h3 className={`font-display text-xl font-extrabold tracking-tight transition-colors duration-500 md:text-2xl ${isActive ? 'text-ink' : 'text-ink/90'}`}>{step.title}</h3>
                      <span className="chip text-[9px] md:text-[10px]">{step.duration}</span>
                    </div>
                    <p className={`mt-2 max-w-2xl text-sm font-medium leading-relaxed transition-colors duration-500 md:mt-3 md:text-base ${isActive ? 'text-ink-muted' : 'text-ink-muted/80'}`}>{step.text}</p>
                  </div>
                </div>
              </div>
            );
          })}
          <div className="h-4 md:h-8" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}