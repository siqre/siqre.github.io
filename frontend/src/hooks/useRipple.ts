import { useEffect, type RefObject } from 'react';

/** Material-ripple на pointerdown: тактильный отклик без зависимостей. */
export function useRipple(ref: RefObject<HTMLElement>): void {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onDown = (event: PointerEvent): void => {
      const rect = el.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2;
      const span = document.createElement('span');
      span.className = 'ripple';
      span.style.width = `${size}px`;
      span.style.height = `${size}px`;
      span.style.left = `${event.clientX - rect.left - size / 2}px`;
      span.style.top = `${event.clientY - rect.top - size / 2}px`;
      el.appendChild(span);
      window.setTimeout(() => span.remove(), 600);
    };
    el.addEventListener('pointerdown', onDown);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.querySelectorAll('.ripple').forEach((node) => node.remove());
    };
  }, [ref]);
}