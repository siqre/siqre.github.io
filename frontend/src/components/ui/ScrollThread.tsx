import { useEffect, useRef, useState } from 'react';
import { useConfig } from '../../state/ConfigContext';
import { useScroll } from '../../state/ScrollContext';

interface ThreadNode {
  href: string;
  label: string;
  top: number;
}

export function ScrollThread(): JSX.Element {
  const { config } = useConfig();
  const { scrollTo } = useScroll();
  const fillRef = useRef<HTMLDivElement>(null);
  const [nodes, setNodes] = useState<ThreadNode[]>([]);
  const [active, setActive] = useState('');

  useEffect(() => {
    const compute = (): void => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setNodes(
        config.nav.map((item) => {
          const el = document.getElementById(item.href.slice(1));
          if (!el || max <= 0) return { href: item.href, label: item.label, top: 0 };
          const top = (el.offsetTop - window.innerHeight * 0.35) / max;
          return { href: item.href, label: item.label, top: Math.min(1, Math.max(0, top)) };
        }),
      );
    };
    compute();
    window.addEventListener('resize', compute);
    window.addEventListener('siqre:sections-changed', compute);
    return () => {
      window.removeEventListener('resize', compute);
      window.removeEventListener('siqre:sections-changed', compute);
    };
  }, [config.nav]);

  useEffect(() => {
    let raf = 0;
    let queued = false;
    const paint = (): void => {
      queued = false;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (fillRef.current) fillRef.current.style.transform = `scaleY(${p})`;
      let current = '';
      for (const node of nodes) if (p >= node.top - 0.015) current = node.href;
      setActive(current);
    };
    const onScroll = (): void => {
      if (!queued) {
        queued = true;
        raf = requestAnimationFrame(paint);
      }
    };
    paint();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, [nodes]);

  return (
    <nav className="pointer-events-none fixed bottom-0 right-4 top-0 z-40 hidden sm:block md:right-7" aria-label="Нить прогресса чтения">
      <div className="pointer-events-auto relative mx-auto h-full w-px bg-white/10">
        <div ref={fillRef} className="thread-line absolute inset-0 origin-top scale-y-0" />
        {nodes.map((node) => (
          <button
            key={node.href}
            type="button"
            onClick={() => scrollTo(node.href)}
            style={{ top: `${node.top * 100}%` }}
            className="tooltip group absolute left-1/2 grid h-6 w-6 -translate-x-1/2 -translate-y-1/2 place-items-center"
            data-tip={node.label}
            aria-label={node.label}
          >
            {active === node.href && (
              <>
                <span className="thread-ripple absolute inset-1 rounded-full border border-accent/70" aria-hidden="true" />
                <span className="thread-node-active absolute inset-0 rounded-full bg-accent/20" aria-hidden="true" />
              </>
            )}
            <span
              className={`h-2 w-2 rounded-full transition-all duration-300 ${
                active === node.href ? 'scale-125 bg-accent shadow-glow-sm' : 'bg-white/25 group-hover:bg-white/60'
              }`}
              aria-hidden="true"
            />
          </button>
        ))}
      </div>
    </nav>
  );
}