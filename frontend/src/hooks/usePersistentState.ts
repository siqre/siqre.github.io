import { useCallback, useState } from 'react';

/** Состояние, переживающее перезагрузку (sessionStorage), с безопасным fallback. */
export function usePersistentState<T>(key: string, initial: T): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = window.sessionStorage.getItem(key);
      if (raw !== null) return JSON.parse(raw) as T;
    } catch {
      /* приватный режим / повреждённые данные */
    }
    return initial;
  });

  const set = useCallback(
    (next: T): void => {
      setValue(next);
      try {
        window.sessionStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* noop */
      }
    },
    [key],
  );

  return [value, set];
}