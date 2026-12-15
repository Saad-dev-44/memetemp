"use client";

import { useEffect, useRef, useState } from "react";
import { TOKEN_CONFIG, type TelemetryStat } from "@/config/token.config";
import { useCountUp } from "@/hooks/useCountUp";
import { useInView } from "@/hooks/useInView";
import { CandleChart } from "./CandleChart";
import { Reveal } from "./Reveal";
import { SectionHeader } from "./SectionHeader";
import { Sparkline } from "./Sparkline";
import { SpotlightCard } from "./SpotlightCard";
import styles from "./Telemetry.module.css";

const { telemetry, chain, links } = TOKEN_CONFIG;

function formatStat(stat: TelemetryStat, value: number): string {
  const decimals = stat.decimals ?? 0;
  const body = value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${stat.prefix ?? ""}${body}${stat.suffix ?? ""}`;
}

function StatCard({ stat, index }: { stat: TelemetryStat; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const base = useCountUp(stat.value, inView, 1900 + index * 150);
  const [drift, setDrift] = useState(0);
  const [tick, setTick] = useState<{ n: number; dir: "up" | "down" }>({ n: 0, dir: "up" });

  // Subtle live drift once the count-up has landed.
  useEffect(() => {
    if (!inView) return;
    let interval: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      interval = setInterval(
        () => {
          const delta = stat.value * (Math.random() - 0.42) * 0.0016;
          setDrift((d) => d + delta);
          setTick((t) => ({ n: t.n + 1, dir: delta >= 0 ? "up" : "down" }));
        },
        2400 + index * 700,
      );
    }, 2200);
    return () => {
      clearTimeout(start);
      if (interval) clearInterval(interval);
    };
  }, [inView, stat.value, index]);

  const value = Math.max(0, base + drift);
  const negative = stat.change24h < 0;

  return (
    <div ref={ref} className={styles.cell} data-stat={stat.id}>
      <SpotlightCard className={styles.card} cut={index === 0}>
        <div className={styles.cardTop}>
          <span className={styles.label}>
            <span className={styles.livePulse} aria-hidden />
            {stat.label}
          </span>
          <span className={styles.change} data-negative={negative || undefined}>
            {negative ? "▼" : "▲"} {Math.abs(stat.change24h).toFixed(1)}%
          </span>
        </div>
        <div className={styles.valueRow}>
          <span className={styles.value}>{formatStat(stat, value)}</span>
          <span key={tick.n} className={styles.tick} data-dir={tick.dir} aria-hidden>
            {tick.n > 0 ? (tick.dir === "up" ? "▲" : "▼") : ""}
          </span>
        </div>
        <Sparkline className={styles.spark} seed={index * 97 + 11} trend={negative ? -1 : 1} tone={negative ? "secondary" : "primary"} />
        <p className={styles.caption}>{stat.caption}</p>
      </SpotlightCard>
    </div>
  );
}

type ChartMode = "custom" | "dex";

export function Telemetry() {
  const [mode, setMode] = useState<ChartMode>(chain.isDemo ? "custom" : "dex");

  return (
    <section id="telemetry" className={styles.section} aria-labelledby="telemetry-title">
      <div className="container">
        <SectionHeader
          id="telemetry-title"
          index="01"
          eyebrow="LIVE DATA // SOLANA"
          title={telemetry.heading}
          subtitle={telemetry.subheading}
        />

        <div className={styles.bento}>
          {telemetry.stats.map((stat, i) => (
            <StatCard key={stat.id} stat={stat} index={i} />
          ))}

          <Reveal className={styles.terminal} delay={120}>
            <div className={styles.termBar}>
              <div className={styles.termLights} aria-hidden>
                <span />
                <span />
                <span />
              </div>
              <span className={styles.termTitle}>KAGE_TERMINAL://CHART</span>
              <div className={styles.tabs} role="tablist" aria-label="Chart source">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "custom"}
                  className={styles.tab}
                  onClick={() => setMode("custom")}
                >
                  LIVE FEED
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "dex"}
                  className={styles.tab}
                  onClick={() => setMode("dex")}
                >
                  DEXSCREENER
                </button>
              </div>
            </div>
            <div className={styles.termBody} data-lenis-prevent>
              {mode === "custom" ? (
                <CandleChart />
              ) : (
                <div className={styles.iframeWrap}>
                  {chain.isDemo ? (
                    <p className={styles.demoNote}>
                      DEMO CONTRACT — DEXSCREENER WILL RESOLVE ONCE A LIVE PAIR IS SET IN TOKEN_CONFIG.
                    </p>
                  ) : null}
                  <iframe
                    className={styles.iframe}
                    src={links.dexscreenerEmbed}
                    title="DexScreener chart"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              )}
            </div>
            <span className={styles.scanline} aria-hidden />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
