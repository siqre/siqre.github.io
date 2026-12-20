interface MarqueeProps { items: string[]; reverse?: boolean; className?: string; }

function Dot(): JSX.Element {
  return <span className="mq-dot" aria-hidden="true" />;
}

function Row({ items, hidden }: { items: string[]; hidden: boolean }): JSX.Element {
  return (
    <div className="flex shrink-0 items-center gap-8 pr-8" aria-hidden={hidden || undefined}>
      {items.map((item, index) => (
        <span key={`${item}-${index}`} className="flex items-center gap-8 whitespace-nowrap">
          <span className="shimmer-text font-display text-xl font-black tracking-tight md:text-2xl">SIQRE</span>
          <Dot />
          <span className="text-sm font-bold uppercase tracking-[0.26em] text-ink-muted">{item}</span>
          <Dot />
          <span className="text-hollow font-display text-xl font-black tracking-tight md:text-2xl">SIQRE</span>
          <Dot />
        </span>
      ))}
    </div>
  );
}

export function Marquee({ items, reverse = false, className }: MarqueeProps): JSX.Element {
  return (
    <div className={`overflow-hidden ${className ?? ''}`}>
      <div className={`marquee-track ${reverse ? 'marquee-track--reverse' : ''}`}>
        <Row items={items} hidden={false} />
        <Row items={items} hidden={true} />
      </div>
    </div>
  );
}