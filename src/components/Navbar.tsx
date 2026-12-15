"use client";

import { useCallback, useEffect, useState, type MouseEvent } from "react";
import { SYMBOL, TOKEN_CONFIG } from "@/config/token.config";
import { CutButton } from "./CutButton";
import { Emblem } from "./Emblem";
import { IconArrow, IconTelegram, IconX } from "./Icons";
import { useSmoothScroll } from "./SmoothScroll";
import styles from "./Navbar.module.css";

export function Navbar() {
  const { scrollTo, setLocked } = useSmoothScroll();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        setScrolled(window.scrollY > 24);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const toggle = useCallback(
    (next: boolean) => {
      setOpen(next);
      setLocked(next);
    },
    [setLocked],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") toggle(false);
    };
    const mq = window.matchMedia("(min-width: 961px)");
    const onMq = () => mq.matches && toggle(false);
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [open, toggle]);

  const go = (target: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (open) toggle(false);
    // Let the drawer start closing before we scroll.
    requestAnimationFrame(() => scrollTo(target));
  };

  return (
    <header className={styles.header} data-scrolled={scrolled || undefined} data-open={open || undefined}>
      <nav className={styles.bar} aria-label="Primary">
        <a href="#top" className={styles.brand} onClick={go("top")} aria-label={`${SYMBOL} home`}>
          <Emblem size={30} />
          <span className={styles.wordmark}>{SYMBOL}</span>
        </a>

        <span className={styles.status}>
          <span className={styles.pulse} aria-hidden />
          {TOKEN_CONFIG.chain.networkLabel}
        </span>

        <ul className={styles.links}>
          {TOKEN_CONFIG.nav.map((link, i) => (
            <li key={link.target}>
              <a href={`#${link.target}`} onClick={go(link.target)} className={styles.link}>
                <span className={styles.index}>0{i + 1}</span>
                <span className={styles.linkText}>
                  <span className={styles.linkInner} data-text={link.label}>
                    {link.label}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div className={styles.cta}>
          <CutButton href={TOKEN_CONFIG.links.buy} size="sm" magnetic icon={<IconArrow size={14} />}>
            BUY {SYMBOL}
          </CutButton>
        </div>

        <button
          type="button"
          className={styles.burger}
          aria-expanded={open}
          aria-controls="mobile-drawer"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => toggle(!open)}
        >
          <span />
          <span />
        </button>
      </nav>

      <div id="mobile-drawer" className={styles.drawer} aria-hidden={!open} inert={!open}>
        <div className={styles.drawerGrid} aria-hidden />
        <ul className={styles.drawerLinks}>
          {TOKEN_CONFIG.nav.map((link, i) => (
            <li key={link.target} style={{ transitionDelay: open ? `${120 + i * 60}ms` : "0ms" }}>
              <a href={`#${link.target}`} onClick={go(link.target)}>
                <span className={styles.drawerIndex}>0{i + 1}</span>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <div className={styles.drawerFoot}>
          <CutButton href={TOKEN_CONFIG.links.buy} size="lg" icon={<IconArrow size={16} />}>
            BUY {SYMBOL}
          </CutButton>
          <div className={styles.drawerSocials}>
            <a href={TOKEN_CONFIG.links.twitter} target="_blank" rel="noopener noreferrer" aria-label="X / Twitter">
              <IconX size={18} />
            </a>
            <a href={TOKEN_CONFIG.links.telegram} target="_blank" rel="noopener noreferrer" aria-label="Telegram">
              <IconTelegram size={18} />
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
