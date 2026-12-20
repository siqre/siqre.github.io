import { ArrowRight, Bot, Layers, MousePointerClick, Rocket, TrendingUp, Zap } from 'lucide-react';
import { Reveal } from '../components/fx/Reveal';
import { Speedometer } from '../components/fx/Speedometer';
import { SpotlightCard } from '../components/fx/SpotlightCard';
import { MagneticButton } from '../components/fx/MagneticButton';
import { SectionHead } from '../components/ui/SectionHead';
import { useConfig } from '../state/ConfigContext';
import { useScroll } from '../state/ScrollContext';
import type { BentoItem } from '../types/site';

const ICONS = [Zap, MousePointerClick, TrendingUp, Bot, Layers, Rocket];

function BarsViz(): JSX.Element {
  const heights = [40, 65, 50, 80, 58, 90, 70];
  return (
    <div className="flex h-full w-full items-end gap-1.5" aria-hidden="true">
      {heights.map((h, i) => (
        <div key={i} className="viz-bar" style={{ height: `${h}%`, animationDelay: `${i * 0.18}s`, animationDuration: `${1.6 + i * 0.13}s` }} />
      ))}
    </div>
  );
}

function OrbitViz(): JSX.Element {
  return (
    <div className="relative mx-auto h-full max-h-[130px] w-full max-w-[130px]" aria-hidden="true">
      <span className="absolute inset-0 rounded-full border border-accent/25" />
      <span className="absolute inset-3 animate-spin-slow rounded-full border border-dashed border-accent/20" />
      <span className="viz-orbit absolute inset-0"><span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 rounded-full bg-accent shadow-glow-sm md:h-2.5 md:w-2.5" /></span>
      <span className="absolute inset-0 m-auto h-3 w-3 animate-pulse rounded-full bg-accent-soft md:h-4 md:w-4" />
    </div>
  );
}

// ИСПРАВЛЕНИЕ ПУСТОТЫ В КАРТОЧКЕ 02
function PulseViz(): JSX.Element {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center gap-4" aria-hidden="true">
      <div className="relative h-24 w-24">
        {[0, 1, 2].map((i) => (
          <span 
            key={i} 
            className="absolute inset-0 rounded-full border border-accent/30"
            style={{ animation: `ping-ring 2s cubic-bezier(0, 0, 0.2, 1) infinite ${i * 0.6}s` }} 
          />
        ))}
        <span className="absolute inset-0 m-auto h-3 w-3 rounded-full bg-accent shadow-glow-sm animate-pulse" />
      </div>
      
      {/* Крупные, заметные теги вместо мелких чипов */}
      <div className="flex flex-wrap justify-center gap-2 mt-2">
        {['Magnetic', 'Haptic', 'Sound'].map((tag) => (
          <span key={tag} className="rounded-lg border border-accent/20 bg-accent/5 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-accent-soft shadow-sm">
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}

function GridViz(): JSX.Element {
  return (
    <div className="mx-auto grid h-full max-h-[130px] w-full max-w-[130px] grid-cols-3 gap-2" aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => (
        <span key={i} className="viz-cell rounded-lg border border-accent/20" style={{ animationDelay: `${i * 0.22}s` }} />
      ))}
    </div>
  );
}

function Viz({ item }: { item: BentoItem }): JSX.Element | null {
  switch (item.viz) {
    case 'spark': return <Speedometer label={item.title} />;
    case 'bars': return <BarsViz />;
    case 'orbit': return <OrbitViz />;
    case 'pulse': return <PulseViz />;
    case 'grid': return <GridViz />;
    case 'none': return null;
  }
}

function HoverLine(): JSX.Element {
  return <span aria-hidden="true" className="pointer-events-none absolute inset-x-6 top-0 h-px origin-left scale-x-0 bg-gradient-to-r from-transparent via-accent to-transparent transition-transform duration-300 group-hover:scale-x-100" />;
}

export function Bento(): JSX.Element {
  const { config } = useConfig();
  const { scrollTo } = useScroll();
  const [flagship, second, third, fourth, fifth, finale] = config.bento.items;
  const middles = [second, third, fourth, fifth];

  return (
    <section id="studio" className="section-shell cv-auto" aria-labelledby="studio-title">
      <SectionHead kicker="// Преимущества" title={config.bento.title} subtitle={config.bento.subtitle} />
      <div className="mt-8 grid grid-cols-1 gap-3 md:mt-14 md:grid-cols-2 md:gap-4 xl:grid-cols-3">
        <Reveal className="md:col-span-2">
          <SpotlightCard className="glass-flow group grid h-full gap-5 p-5 transition-transform duration-300 md:gap-6 md:p-8">
            <HoverLine />
            <div className="flex flex-col">
              <div className="flex items-center justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-2xl border border-accent/35 bg-accent/10 text-accent-soft transition-all duration-300 group-hover:scale-110 group-hover:bg-accent/20 group-hover:shadow-glow-sm md:h-11 md:w-11">
                  <Zap size={18} aria-hidden="true" className="transition-transform duration-300 group-hover:rotate-12 md:size-[20px]" />
                </span>
                <span className="font-display text-xl font-black tabular-nums text-white/10 transition-colors duration-300 group-hover:text-accent/40 md:text-2xl">01</span>
              </div>
              <h3 className="mt-5 font-display text-xl font-extrabold tracking-tight text-ink md:mt-6 md:text-2xl">{flagship.title}</h3>
              <p className="mt-3 flex-1 text-sm font-medium leading-relaxed text-ink-muted">{flagship.text}</p>
              {flagship.metric && (
                <p className="mt-5 flex items-baseline gap-2 border-t border-white/5 pt-4">
                  <span className="shimmer-text font-display text-2xl font-black md:text-3xl">{flagship.metric.value}</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-ink-faint md:text-[11px]">{flagship.metric.label}</span>
                </p>
              )}
            </div>
            <div className="h-48 md:h-auto md:min-h-[240px]"><Viz item={flagship} /></div>
          </SpotlightCard>
        </Reveal>

        {middles.map((item, index) => {
          const Icon = ICONS[(index + 1) % ICONS.length];
          return (
            <Reveal key={item.id} delay={(index % 3) * 0.08}>
              <SpotlightCard className="glass-flow group flex h-full flex-col p-5 transition-transform duration-300 md:p-6">
                <HoverLine />
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-2xl border border-accent/35 bg-accent/10 text-accent-soft transition-all duration-300 group-hover:scale-110 group-hover:bg-accent/20 group-hover:shadow-glow-sm md:h-11 md:w-11">
                    <Icon size={18} aria-hidden="true" className="transition-transform duration-300 group-hover:rotate-12 md:size-[20px]" />
                  </span>
                  <span className="font-display text-xl font-black tabular-nums text-white/10 transition-colors duration-300 group-hover:text-accent/40 md:text-2xl">{String(index + 2).padStart(2, '0')}</span>
                </div>
                
                <div className="mt-5 h-32 md:mt-6 md:h-36">
                  {item.viz !== 'none' ? <Viz item={item} /> : item.metric && (
                    <p className="text-glow flex h-full items-center font-display text-4xl font-black text-accent md:text-5xl">{item.metric.value}</p>
                  )}
                </div>

                <h3 className="mt-5 font-display text-lg font-extrabold tracking-tight text-ink md:mt-6">{item.title}</h3>
                
                {/* Подзаголовок для плотности */}
                {item.viz === 'pulse' && (
                  <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-accent-soft md:text-[11px]">Каждое касание — отклик</p>
                )}
                
                <p className="mt-2 flex-1 text-sm font-medium leading-relaxed text-ink-muted">{item.text}</p>
                
                <p className="mt-4 flex items-baseline gap-2 border-t border-white/5 pt-4 md:mt-5">
                  {item.metric ? (
                    <>
                      <span className="shimmer-text font-display text-lg font-black md:text-xl">{item.metric.value}</span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-ink-faint">{item.metric.label}</span>
                    </>
                  ) : <span className="chip text-[9px]">siqre standard</span>}
                </p>
              </SpotlightCard>
            </Reveal>
          );
        })}

        <Reveal delay={0.3} className="md:col-span-2 xl:col-span-3">
          <SpotlightCard className="glass-flow group flex flex-col items-start gap-5 p-6 transition-transform duration-300 md:flex-row md:items-center md:gap-7 md:p-9">
            <HoverLine />
            <div className="flex items-center gap-4 md:gap-5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-accent/35 bg-accent/10 text-accent-soft transition-all duration-300 group-hover:scale-110 group-hover:bg-accent/20 group-hover:shadow-glow-sm md:h-12 md:w-12">
                <Rocket size={20} aria-hidden="true" className="transition-transform duration-300 group-hover:rotate-12 md:size-[22px]" />
              </span>
              {finale.metric && <p className="text-glow font-display text-4xl font-black text-accent md:text-5xl lg:text-6xl">{finale.metric.value}</p>}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-lg font-extrabold tracking-tight text-ink md:text-xl lg:text-2xl">{finale.title}</h3>
              <p className="mt-2 max-w-2xl text-sm font-medium leading-relaxed text-ink-muted">{finale.text}</p>
            </div>
            <MagneticButton onClick={() => scrollTo('#cases')} className="shrink-0">Смотреть кейсы<ArrowRight size={16} aria-hidden="true" /></MagneticButton>
          </SpotlightCard>
        </Reveal>
      </div>
    </section>
  );
}