"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { SYMBOL, TOKEN_CONFIG } from "@/config/token.config";
import { useInView } from "@/hooks/useInView";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";
import { CopyCA } from "./CopyCA";
import { CutButton } from "./CutButton";
import { HeroFallback } from "./HeroFallback";
import { IconArrow, IconChart, IconTelegram, IconX } from "./Icons";
import styles from "./Hero.module.css";

const HeroScene = dynamic(() => import("./three/HeroScene"), {
  ssr: false,
  loading: () => <HeroFallback still />,
});

const { brand, links, hero } = TOKEN_CONFIG;

/** Live-looking slot / TPS ticker, written straight to the DOM (no re-renders). */
function useChainTicker() {
  const slotRef = useRef<HTMLSpanElement>(null);
  const tpsRef = useRef<HTMLSpanElement>(null);
  const pingRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let slot = 312_448_901 + Math.floor(Math.random() * 5000);
    const tick = () => {
      slot += 1 + Math.floor(Math.random() * 2);
      if (slotRef.current) slotRef.current.textContent = slot.toLocaleString("en-US");
      if (tpsRef.current) tpsRef.current.textContent = (3800 + Math.floor(Math.random() * 900)).toLocaleString("en-US");
      if (pingRef.current) pingRef.current.textContent = String(9 + Math.floor(Math.random() * 9));
    };
    tick();
    const id = setInterval(tick, 420);
    return () => clearInterval(id);
  }, []);

  return { slotRef, tpsRef, pingRef };
}

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const visible = useInView(sectionRef, { once: false, rootMargin: "0px", threshold: 0 });
  const webgl = useWebGLSupport();
  const [contextLost, setContextLost] = useState(false);
  const { slotRef, tpsRef, pingRef } = useChainTicker();

  const showCanvas = webgl === true && !contextLost;
  const chars = Array.from(SYMBOL);

  return (
    <section id="top" ref={sectionRef} className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.stage} aria-hidden>
        {showCanvas ? (
          <HeroScene active={visible} onContextLost={() => setContextLost(true)} />
        ) : (
          <HeroFallback still={webgl === null} />
        )}
        <div className={styles.shade} />
      </div>

      {/* HUD frame */}
      <div className={styles.frame} aria-hidden>
        <span className={styles.corner} data-pos="tl" />
        <span className={styles.corner} data-pos="tr" />
        <span className={styles.corner} data-pos="bl" />
        <span className={styles.corner} data-pos="br" />
        <span className={styles.sideText}>影 — {brand.tagline.toUpperCase()} — 001</span>
        {showCanvas ? (
          <span className={styles.dragHint}>
            <span className={styles.dragIcon}>⟲</span> DRAG TO SPIN
          </span>
        ) : null}
      </div>

      <div className={`container ${styles.inner}`}>
        <div className={styles.copy}>
          <p className={styles.badge}>
            <span className={styles.liveDot} aria-hidden />
            {hero.badges.join(" • ")}
          </p>

          <p className={styles.kicker}>{hero.kicker}</p>

          <h1 id="hero-title" className={styles.title}>
            <span className={styles.glitch} data-text={SYMBOL}>
              {chars.map((ch, i) => (
                <span key={`${ch}-${i}`} className={styles.char} style={{ animationDelay: `${0.78 + i * 0.05}s` }}>
                  {ch}
                </span>
              ))}
            </span>
            <span className="visually-hidden">
              {" "}
              — {brand.name}, {brand.tagline}
            </span>
          </h1>

          <p className={styles.manifesto}>{brand.manifesto}</p>

          <div className={styles.ca}>
            <CopyCA />
          </div>

          <div className={styles.actions}>
            <CutButton href={links.raydium} magnetic icon={<IconArrow size={16} />}>
              BUY ON RAYDIUM
            </CutButton>
            <CutButton href={links.dexscreener} variant="ghost" icon={<IconChart size={16} />}>
              DEXSCREENER
            </CutButton>
            <div className={styles.socials}>
              <CutButton href={links.twitter} variant="ghost" icon={<IconX size={15} />}>
                X / TWITTER
              </CutButton>
              <CutButton href={links.telegram} variant="ghost" icon={<IconTelegram size={16} />}>
                TELEGRAM
              </CutButton>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.bottomBar}>
        <div className={`container ${styles.bottomInner}`}>
          <span className={styles.scroll}>
            <span className={styles.scrollLine} aria-hidden /> SCROLL TO ENTER THE SHADOW
          </span>
          <span className={styles.ticker} aria-hidden>
            <span>
              SLOT <b ref={slotRef}>312,448,901</b>
            </span>
            <span>
              TPS <b ref={tpsRef}>4,102</b>
            </span>
            <span>
              RPC <b ref={pingRef}>12</b>MS
            </span>
          </span>
        </div>
      </div>
    </section>
  );
}
