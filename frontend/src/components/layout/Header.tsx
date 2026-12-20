import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Volume2, VolumeX, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { MagneticButton } from '../fx/MagneticButton';
import { ScrollProgress } from '../ui/ScrollProgress';
import { useConfig } from '../../state/ConfigContext';
import { useScroll } from '../../state/ScrollContext';
import { useSound } from '../../state/SoundContext';

export function Header(): JSX.Element {
  const { config } = useConfig();
  const { scrollTo, lock, unlock } = useScroll();
  const { enabled, toggle, play } = useSound();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState('');

  useEffect(() => {
    const onScroll = (): void => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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

  useEffect(() => {
    if (!menuOpen) return;
    lock();
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      unlock();
    };
  }, [menuOpen, lock, unlock]);

  const go = (target: number | string): void => {
    setMenuOpen(false);
    scrollTo(target);
  };

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled ? 'border-b border-white/5 bg-bg-primary/85 py-3 backdrop-blur-xl' : 'bg-transparent py-4 md:py-5'
        }`}
      >
        <div className="relative mx-auto flex w-full max-w-[1600px] items-center justify-between px-4 md:px-10">
          {/* Только текст SIQRE — без иконки, без бейджа */}
          <button type="button" onClick={() => go(0)} className="flex items-center gap-2" aria-label={`${config.brand.name} — наверх`}>
            <span className="font-display text-lg font-black tracking-tight shimmer-text md:text-xl">SIQRE</span>
          </button>

          <nav className="hidden items-center gap-5 md:flex lg:gap-6" aria-label="Основная навигация">
            {config.nav.map((item) => {
              const isActive = active === item.href;
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => {
                    play('hover');
                    go(item.href);
                  }}
                  className={`relative py-1 text-sm font-semibold transition-colors duration-300 ${isActive ? 'text-ink' : 'text-ink-muted hover:text-ink'}`}
                  aria-current={isActive ? 'true' : undefined}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute -bottom-0.5 left-0 h-[2px] w-full rounded-full bg-accent shadow-glow-sm"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 md:gap-3">
            <button
              type="button"
              onClick={toggle}
              aria-pressed={enabled}
              aria-label={enabled ? 'Выключить звук интерфейса' : 'Включить звук интерфейса'}
              className={`grid h-9 w-9 place-items-center rounded-full border transition-all duration-300 ${
                enabled ? 'border-accent bg-accent/15 text-accent-soft shadow-glow-sm' : 'border-white/15 text-ink-faint hover:border-accent/50 hover:text-ink'
              }`}
            >
              {enabled ? <Volume2 size={15} aria-hidden="true" /> : <VolumeX size={15} aria-hidden="true" />}
            </button>
            <MagneticButton className="hidden !px-5 !py-2.5 lg:inline-flex" onClick={() => go('#contact')}>
              {config.hero.ctaPrimary}
            </MagneticButton>
            <button
              type="button"
              className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-ink md:hidden"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={16} aria-hidden="true" /> : <Menu size={16} aria-hidden="true" />}
            </button>
          </div>
          <ScrollProgress />
        </div>
      </motion.header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[60] flex flex-col justify-center bg-bg-primary/95 px-6 backdrop-blur-xl md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Мобильное меню"
          >
            <button
              type="button"
              className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-white/15 text-ink"
              aria-label="Закрыть меню"
              onClick={() => setMenuOpen(false)}
            >
              <X size={18} aria-hidden="true" />
            </button>
            <nav className="flex flex-col gap-5" aria-label="Мобильная навигация">
              {config.nav.map((item, index) => (
                <motion.button
                  key={item.href}
                  type="button"
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.08 + index * 0.06, duration: 0.4 }}
                  onClick={() => go(item.href)}
                  className="text-left font-display text-2xl font-black text-ink transition-colors hover:text-accent-soft"
                >
                  {item.label}
                </motion.button>
              ))}
            </nav>
            <div className="mt-8">
              <MagneticButton onClick={() => go('#contact')}>{config.hero.ctaPrimary}</MagneticButton>
            </div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mt-10 flex flex-col gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-ink-faint"
            >
              <span>{config.contacts.email}</span>
              <span>{config.contacts.location}</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}