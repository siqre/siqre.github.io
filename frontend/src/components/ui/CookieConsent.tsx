import { Cookie } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSound } from '../../state/SoundContext';

const STORAGE_KEY = 'siqre:cookies';

export function CookieConsent(): JSX.Element | null {
  const { play } = useSound();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let stored: string | null = null;
    try { stored = window.localStorage.getItem(STORAGE_KEY); } catch { stored = null; }
    if (stored !== null) return;
    const timer = window.setTimeout(() => setVisible(true), 1400);
    return () => window.clearTimeout(timer);
  }, []);

  const choose = (value: 'all' | 'essential'): void => {
    play('click');
    try { window.localStorage.setItem(STORAGE_KEY, value); } catch { /* noop */ }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Согласие на использование cookie"
      className="cookie-bar glass fixed bottom-6 left-1/2 z-[9997] w-[min(560px,calc(100vw-2rem))] -translate-x-1/2 rounded-2xl p-5 shadow-glow"
    >
      <div className="flex items-start gap-4">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent-soft">
          <Cookie size={18} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-ink">Мы используем cookie</p>
          <p className="mt-1 text-xs font-medium leading-relaxed text-ink-muted">
            Cookie и локальное хранилище нужны для работы сайта, запоминания ваших предпочтений
            (звук, прогресс) и анонимной статистики. Никакой передачи данных третьим лицам.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={() => choose('all')} className="btn-gradient rounded-full px-5 py-2 text-xs font-bold text-white shadow-glow-sm">
              Принять все
            </button>
            <button type="button" onClick={() => choose('essential')} className="rounded-full border border-white/15 px-5 py-2 text-xs font-bold text-ink-muted transition-colors hover:border-accent/50 hover:text-ink">
              Только необходимые
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}