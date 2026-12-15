"use client";

import { useEffect, useRef, useState } from "react";
import { SYMBOL, TOKEN_CONFIG } from "@/config/token.config";
import styles from "./Preloader.module.css";

/**
 * 0.8s terminal boot. The whole sequence is pure CSS (an animated
 * @property integer drives the counter), so it runs before hydration and
 * never blocks rendering or SEO — the page is fully server-rendered
 * underneath. React only unmounts the overlay once the slice-out finishes.
 */
export function Preloader() {
  const [done, setDone] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const finish = () => setDone(true);
    const onEnd = (e: AnimationEvent) => {
      if (e.target === root && e.animationName.includes("exit")) finish();
    };
    root.addEventListener("animationend", onEnd);
    // Safety net in case animations are disabled or throttled.
    const t = setTimeout(finish, 1600);
    return () => {
      root.removeEventListener("animationend", onEnd);
      clearTimeout(t);
    };
  }, []);

  if (done) return null;

  return (
    <div ref={rootRef} className={styles.root} data-preloader aria-hidden>
      <div className={`${styles.panel} ${styles.panelTop}`} />
      <div className={`${styles.panel} ${styles.panelBottom}`} />
      <svg className={styles.slash} viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <linearGradient id="preloader-seam" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="var(--accent-primary)" stopOpacity="0" />
            <stop offset="0.3" stopColor="var(--accent-primary)" />
            <stop offset="0.55" stopColor="#ffffff" />
            <stop offset="0.8" stopColor="var(--accent-secondary)" />
            <stop offset="1" stopColor="var(--accent-secondary)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <line x1="0" y1="58" x2="100" y2="42" className={styles.seam} />
      </svg>

      <div className={styles.hud}>
        <div className={styles.row}>
          <span className={styles.tag}>{`${SYMBOL} // BOOT`}</span>
          <span className={styles.tag}>{TOKEN_CONFIG.chain.networkLabel}</span>
        </div>

        <div className={styles.counterWrap}>
          <span className={styles.counter} />
          <span className={styles.pct}>%</span>
        </div>

        <div className={styles.bar}>
          <span className={styles.barFill} />
        </div>

        <div className={styles.row}>
          <span className={styles.status}>
            <span className={styles.caret}>&gt;</span> SYNCING SOLANA RPC
          </span>
          <span className={styles.status}>SLOT OK</span>
        </div>
      </div>
    </div>
  );
}
