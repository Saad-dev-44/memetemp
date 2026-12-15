"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import styles from "./Toast.module.css";

type ToastTone = "success" | "info" | "danger";

interface ToastItem {
  id: number;
  title: string;
  message?: string;
  tone: ToastTone;
  leaving: boolean;
}

interface ToastApi {
  notify: (title: string, message?: string, tone?: ToastTone) => void;
}

const ToastContext = createContext<ToastApi>({ notify: () => {} });

export function useToast(): ToastApi {
  return useContext(ToastContext);
}

const LIFETIME = 2600;
const EXIT = 380;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const idRef = useRef(0);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach(clearTimeout);
      pending.clear();
    };
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const t = setTimeout(() => {
      timers.current.delete(t);
      fn();
    }, ms);
    timers.current.add(t);
  }, []);

  const notify = useCallback(
    (title: string, message?: string, tone: ToastTone = "success") => {
      idRef.current += 1;
      const id = idRef.current;
      setToasts((list) => [...list.slice(-2), { id, title, message, tone, leaving: false }]);
      schedule(() => {
        setToasts((list) => list.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
        schedule(() => setToasts((list) => list.filter((t) => t.id !== id)), EXIT);
      }, LIFETIME);
    },
    [schedule],
  );

  const api = useMemo(() => ({ notify }), [notify]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className={styles.stack} role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={styles.toast} data-tone={t.tone} data-leaving={t.leaving || undefined}>
            <span className={styles.icon} aria-hidden>
              {t.tone === "danger" ? "!" : "✓"}
            </span>
            <div className={styles.body}>
              <p className={styles.title}>{t.title}</p>
              {t.message ? <p className={styles.message}>{t.message}</p> : null}
            </div>
            <span className={styles.timer} style={{ animationDuration: `${LIFETIME}ms` }} aria-hidden />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
