import { useEffect, useState } from 'react';
import { useConfig } from '../../state/ConfigContext';
import { useScroll } from '../../state/ScrollContext';

/** Боковой индикатор секций слева: активная точка вытягивается в мини-капсулу. */
export function RightRail(): JSX.Element {
  const { config } = useConfig();
  const { scrollTo } = useScroll();
  const [active, setActive] = useState('');

  useEffect(() => {
    let observer: IntersectionObserver | null = null;
    const rebuild = (): void => {
      observer?.disconnect();
      const sections = config.nav
        .map((item) => document.getElementById(item.href.slice(1)))
        .filter((el): el is HTMLElement => el !== null);
      if (sections.length === 0) return;
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) if (entry.isIntersecting) setActive(`#${entry.target.id}`);
        },
        { rootMargin: '-40% 0px -55% 0px', threshold: 0 },
      );
      sections.forEach((section) => observer?.observe(section));
    };
    rebuild();
    window.addEventListener('siqre:sections-changed', rebuild);
    return () => {
      observer?.disconnect();
      window.removeEventListener('siqre:sections-changed', rebuild);
    };
  }, [config.nav]);

  return (
    <nav className="fixed left-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-start gap-3 lg:flex" aria-label="Быстрая навигация">
      <button type="button" onClick={() => scrollTo(0)} className="rail-dot" aria-label="На главный экран" title="Наверх" />
      {config.nav.map((item) => (
        <button
          key={item.href}
          type="button"
          onClick={() => scrollTo(item.href)}
          className={`rail-dot ${active === item.href ? 'rail-dot--active' : ''}`}
          aria-label={item.label}
          title={item.label}
        />
      ))}
    </nav>
  );
}