"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Minimal client-side persisted state. Falls back silently if localStorage
 * is unavailable (private mode, SSR, etc.) — the app just keeps working
 * in-memory for that session.
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      // Intentional: hydrating React state from localStorage can only
      // happen after mount, there is no external-system subscription to
      // attach instead.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw != null) setValue(JSON.parse(raw) as T);
    } catch {
      // ignore
    } finally {
      setHydrated(true);
    }
  }, [key]);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved =
          typeof next === "function" ? (next as (prev: T) => T)(prev) : next;
        try {
          window.localStorage.setItem(key, JSON.stringify(resolved));
        } catch {
          // ignore
        }
        return resolved;
      });
    },
    [key],
  );

  return [value, update, hydrated] as const;
}

export interface AureaStats {
  sessions: number;
  minutes: number;
  breathCycles: number;
  favoriteMantras: string[];
  lastVisit: string | null;
}

export const defaultStats: AureaStats = {
  sessions: 0,
  minutes: 0,
  breathCycles: 0,
  favoriteMantras: [],
  lastVisit: null,
};
