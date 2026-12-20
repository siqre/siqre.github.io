import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CornerDownLeft, Moon, RotateCcw, Search, Sparkles, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useConfig } from '../../state/ConfigContext';
import { useScroll } from '../../state/ScrollContext';
import { useSound } from '../../state/SoundContext';
import { useTheme, type ThemeId } from '../../state/ThemeContext';

interface Command { id: string; label: string; hint: string; group: 'Навигация' | 'Кейсы' | 'Действия'; run: () => void; }
const THEME_LABEL: Record<ThemeId, string> = { indigo: 'Indigo', crimson: 'Crimson', emerald: 'Emerald' };

export function CommandPalette(): JSX.Element {
  const { config } = useConfig();
  const { scrollTo } = useScroll();
  const { play } = useSound();
  const { theme, setTheme, cycleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  useFocusTrap(panelRef, open);

  const commands = useMemo<Command[]>(() => {
    const nav: Command[] = config.nav.map((item) => ({ id: `nav-${item.href}`, label: item.label, hint: 'Перейти к секции', group: 'Навигация', run: () => scrollTo(item.href) }));
    const cases: Command[] = config.showcase.cases.map((c) => ({
      id: `case-${c.id}`, label: c.title, hint: c.category, group: 'Кейсы',
      run: () => { scrollTo('#cases'); window.history.replaceState(null, '', `?case=${c.id}`); window.dispatchEvent(new CustomEvent('siqre:open-case', { detail: c.id })); },
    }));
    const actions: Command[] = [
      { id: 'act-top', label: 'Наверх', hint: 'Вернуться к hero', group: 'Действия', run: () => scrollTo(0) },
      { id: 'act-contact', label: 'Оставить заявку', hint: 'Форма контакта', group: 'Действия', run: () => scrollTo('#contact') },
      { id: 'act-preloader', label: 'Показать прелоадер', hint: 'Демо для клиента', group: 'Действия', run: () => { try { window.sessionStorage.removeItem('siqre:visited'); window.sessionStorage.setItem('siqre:demo-preload', '1'); } catch { /* noop */ } window.location.reload(); } },
      { id: 'act-theme', label: `Тема: ${THEME_LABEL[theme]} → следующая`, hint: 'Сменить палитру', group: 'Действия', run: cycleTheme },
      ...(['indigo', 'crimson', 'emerald'] as ThemeId[]).map((t) => ({ id: `theme-${t}`, label: `Тема ${THEME_LABEL[t]}`, hint: 'Палитра дизайн-системы', group: 'Действия' as const, run: () => setTheme(t) })),
    ];
    return [...nav, ...cases, ...actions];
  }, [config, scrollTo, theme, setTheme, cycleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) => `${c.label} ${c.hint} ${c.group}`.toLowerCase().includes(q));
  }, [commands, query]);

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent): void => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setOpen((o) => !o); setQuery(''); setCursor(0); }
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => { setCursor(0); }, [query]);

  const exec = (command: Command): void => { play('click'); setOpen(false); command.run(); };

  const onListKey = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.key === 'ArrowDown') { event.preventDefault(); setCursor((c) => Math.min(filtered.length - 1, c + 1)); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); setCursor((c) => Math.max(0, c - 1)); }
    else if (event.key === 'Enter') { event.preventDefault(); const cmd = filtered[cursor]; if (cmd) exec(cmd); }
  };

  const onListScroll = (): void => {
    const el = document.elementFromPoint(pointerRef.current.x, pointerRef.current.y);
    const item = el?.closest<HTMLElement>('[data-index]');
    if (item) setCursor(Number(item.dataset.index));
  };

  useEffect(() => {
    const node = listRef.current?.querySelector<HTMLElement>(`[data-index="${cursor}"]`);
    node?.scrollIntoView({ block: 'nearest' });
  }, [cursor]);

  let lastGroup = '';

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[85] flex items-start justify-center px-4 pt-[12vh]">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="modal-scrim absolute inset-0" onClick={() => setOpen(false)} aria-hidden="true" />
          <motion.div
            ref={panelRef}
            role="dialog" aria-modal="true" aria-label="Командная палитра"
            initial={{ opacity: 0, y: -16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -16, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="glass relative w-full max-w-xl overflow-hidden rounded-2xl shadow-glow"
            onKeyDown={onListKey}
            onPointerMove={(e) => { pointerRef.current = { x: e.clientX, y: e.clientY }; }}
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
              <Search size={16} className="text-accent-soft" aria-hidden="true" />
              <input ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Куда перейти? Что сделать?" className="flex-1 bg-transparent text-sm font-medium text-ink outline-none placeholder:text-ink-faint" aria-label="Поиск команд" />
              <kbd className="kbd">Esc</kbd>
              <button type="button" onClick={() => setOpen(false)} className="text-ink-faint hover:text-ink" aria-label="Закрыть палитру"><X size={16} aria-hidden="true" /></button>
            </div>
            <p className="sr-only" aria-live="polite">{`Найдено команд: ${filtered.length}`}</p>
            <div ref={listRef} onScroll={onListScroll} className="max-h-[46vh] overflow-y-auto p-2">
              {filtered.length === 0 && <p className="px-4 py-8 text-center text-sm text-ink-faint">Ничего не найдено. Попробуйте «кейсы», «тема», «контакт».</p>}
              {filtered.map((command, index) => {
                const showGroup = command.group !== lastGroup;
                lastGroup = command.group;
                return (
                  <div key={command.id}>
                    {showGroup && <p className="px-3 pb-1 pt-3 text-[10px] font-bold uppercase tracking-[0.28em] text-ink-faint">{command.group}</p>}
                    <button
                      type="button" data-index={index}
                      onClick={() => exec(command)} onMouseEnter={() => setCursor(index)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors duration-150 ${index === cursor ? 'bg-accent/15 text-ink' : 'text-ink-muted hover:bg-white/5'}`}
                    >
                      {command.id === 'act-preloader' ? <RotateCcw size={14} className="shrink-0 text-accent-soft" aria-hidden="true" /> : command.group === 'Действия' ? <Sparkles size={14} className="shrink-0 text-accent-soft" aria-hidden="true" /> : command.group === 'Кейсы' ? <Moon size={14} className="shrink-0 text-accent-soft" aria-hidden="true" /> : <ArrowRight size={14} className="shrink-0 text-accent-soft" aria-hidden="true" />}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold">{command.label}</span>
                        <span className="block truncate text-[11px] text-ink-faint">{command.hint}</span>
                      </span>
                      {index === cursor && <CornerDownLeft size={14} className="shrink-0 text-accent-soft" aria-hidden="true" />}
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center gap-3 border-t border-white/10 px-4 py-2 text-[10px] text-ink-faint">
              <span className="flex items-center gap-1"><kbd className="kbd">↑</kbd><kbd className="kbd">↓</kbd> навигация</span>
              <span className="flex items-center gap-1"><kbd className="kbd">Enter</kbd> выбрать</span>
              <span className="ml-auto flex items-center gap-1"><kbd className="kbd">Ctrl</kbd><kbd className="kbd">K</kbd> вызов</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}