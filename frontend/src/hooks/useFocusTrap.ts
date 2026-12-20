import { useEffect, type RefObject } from 'react';

const BACKGROUND_SELECTOR = 'header, footer, main, nav[aria-label="Нить прогресса чтения"]';

/** Ловушка фокуса: Tab циклится внутри container, фон получает inert, фокус возвращается. */
export function useFocusTrap(ref: RefObject<HTMLElement>, active: boolean): void {
  useEffect(() => {
    const container = ref.current;
    if (!container || !active) return;

    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const background = Array.from(document.querySelectorAll<HTMLElement>(BACKGROUND_SELECTOR));
    background.forEach((el) => el.setAttribute('inert', ''));

    const focusable = (): HTMLElement[] =>
      Array.from(
        container.querySelectorAll<HTMLElement>(
          'a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])',
        ),
      );

    const first = focusable()[0];
    first?.focus();

    const onKey = (event: KeyboardEvent): void => {
      if (event.key !== 'Tab') return;
      const items = focusable();
      if (items.length === 0) return;
      const firstEl = items[0];
      const lastEl = items[items.length - 1];
      if (event.shiftKey && document.activeElement === firstEl) {
        event.preventDefault();
        lastEl.focus();
      } else if (!event.shiftKey && document.activeElement === lastEl) {
        event.preventDefault();
        firstEl.focus();
      }
    };
    container.addEventListener('keydown', onKey);

    return () => {
      container.removeEventListener('keydown', onKey);
      background.forEach((el) => el.removeAttribute('inert'));
      previous?.focus();
    };
  }, [ref, active]);
}