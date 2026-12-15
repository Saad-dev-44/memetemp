"use client";

import { useRef } from "react";
import { TOKEN_CONFIG, type DistributionSlice } from "@/config/token.config";
import { useInView } from "@/hooks/useInView";
import { IconCheck } from "./Icons";
import { Reveal } from "./Reveal";
import { SectionHeader } from "./SectionHeader";
import { SpotlightCard } from "./SpotlightCard";
import styles from "./Tokenomics.module.css";

const { tokenomics, chain, brand } = TOKEN_CONFIG;

const TONE_VAR: Record<DistributionSlice["tone"], string> = {
  primary: "var(--accent-primary)",
  secondary: "var(--accent-secondary)",
  main: "var(--text-main)",
  muted: "var(--text-muted)",
};

const CARD_GLYPHS = ["∑", "%", "△", "∅"];

function DistributionRing({ active }: { active: boolean }) {
  const R = 84;
  const circumference = 2 * Math.PI * R;
  const gap = 4;
  const total = tokenomics.distribution.reduce((a, s) => a + s.percent, 0) || 100;
  const lengths = tokenomics.distribution.map((s) => (s.percent / total) * circumference);
  const offsets = lengths.map((_, i) => lengths.slice(0, i).reduce((a, b) => a + b, 0));

  return (
    <svg className={styles.ring} viewBox="0 0 220 220" role="img" aria-label="Token distribution chart">
      <circle cx="110" cy="110" r={R} fill="none" stroke="var(--line)" strokeWidth="18" />
      <circle cx="110" cy="110" r={R + 16} fill="none" stroke="var(--line)" strokeWidth="1" strokeDasharray="2 6" />
      <circle cx="110" cy="110" r={R - 16} fill="none" stroke="var(--line)" strokeWidth="1" />
      {tokenomics.distribution.map((slice, i) => {
        const dash = Math.max(0, lengths[i] - gap);
        return (
          <circle
            key={slice.label}
            className={styles.ringSlice}
            cx="110"
            cy="110"
            r={R}
            fill="none"
            stroke={TONE_VAR[slice.tone]}
            strokeWidth="18"
            strokeDasharray={`${active ? dash : 0} ${circumference}`}
            strokeDashoffset={-offsets[i]}
            transform="rotate(-90 110 110)"
            style={{ transitionDelay: `${i * 140}ms` }}
          />
        );
      })}
      <text x="110" y="104" textAnchor="middle" className={styles.ringValue}>
        {Intl.NumberFormat("en-US", { notation: "compact" }).format(chain.totalSupply)}
      </text>
      <text x="110" y="128" textAnchor="middle" className={styles.ringLabel}>
        ${brand.ticker} SUPPLY
      </text>
    </svg>
  );
}

export function Tokenomics() {
  const vizRef = useRef<HTMLDivElement>(null);
  const vizIn = useInView(vizRef);
  const secRef = useRef<HTMLDivElement>(null);
  const secIn = useInView(secRef);

  return (
    <section id="tokenomics" className={styles.section} aria-labelledby="tokenomics-title">
      <div className="container">
        <SectionHeader
          id="tokenomics-title"
          index="02"
          eyebrow="SUPPLY // CONTRACT"
          title={tokenomics.heading}
          subtitle={tokenomics.subheading}
        />

        <div className={styles.cards}>
          {tokenomics.cards.map((card, i) => (
            <Reveal key={card.id} delay={i * 90} className={styles.cardCell}>
              <SpotlightCard className={styles.card} cut={i === tokenomics.cards.length - 1} tone={i === 2 ? "secondary" : "primary"}>
                <div className={styles.cardHead}>
                  <span className={styles.cardIndex}>0{i + 1}</span>
                  <span className={styles.cardGlyph} aria-hidden>
                    {CARD_GLYPHS[i % CARD_GLYPHS.length]}
                  </span>
                </div>
                <p className={styles.cardLabel}>{card.label}</p>
                <p className={styles.cardValue}>{card.value}</p>
                <p className={styles.cardDetail}>{card.detail}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>

        <div className={styles.lower}>
          <div ref={vizRef} className={styles.vizCell}>
            <SpotlightCard className={styles.viz}>
              <div className={styles.vizInner}>
                <DistributionRing active={vizIn} />
                <ul className={styles.legend}>
                  {tokenomics.distribution.map((slice, i) => (
                    <li key={slice.label} className={styles.legendRow}>
                      <div className={styles.legendTop}>
                        <span className={styles.swatch} style={{ background: TONE_VAR[slice.tone] }} />
                        <span className={styles.legendLabel}>{slice.label}</span>
                        <span className={styles.legendPct}>{slice.percent}%</span>
                      </div>
                      <div className={styles.bar}>
                        <span
                          className={styles.barFill}
                          style={{
                            background: TONE_VAR[slice.tone],
                            transform: `scaleX(${vizIn ? slice.percent / 100 : 0})`,
                            transitionDelay: `${200 + i * 120}ms`,
                          }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </SpotlightCard>
          </div>

          <div ref={secRef} className={styles.securityCell}>
            <div className={styles.security} data-active={secIn || undefined}>
              <div className={styles.secBar}>
                <span>SECURITY_SCAN.sh</span>
                <span className={styles.secStatus}>
                  <span className={styles.secDot} aria-hidden /> ALL CHECKS PASSED
                </span>
              </div>
              <ul className={styles.secList}>
                <li className={styles.secCmd} style={{ animationDelay: "0ms" }}>
                  <span className={styles.prompt}>$</span> kage audit --mint {chain.contractAddress.slice(0, 10)}…
                </li>
                {tokenomics.security.map((flag, i) => (
                  <li key={flag.label} className={styles.secRow} style={{ animationDelay: `${300 + i * 160}ms` }}>
                    <span className={styles.check} data-passed={flag.passed || undefined}>
                      {flag.passed ? <IconCheck size={12} /> : "×"}
                    </span>
                    <span className={styles.secLabel}>{flag.label}</span>
                    <span className={styles.leader} aria-hidden />
                    <span className={styles.secValue} data-passed={flag.passed || undefined}>
                      {flag.status}
                    </span>
                  </li>
                ))}
                <li className={styles.secCmd} style={{ animationDelay: `${400 + tokenomics.security.length * 160}ms` }}>
                  <span className={styles.prompt}>$</span> <span className={styles.ok}>VERDICT: SEALED BLADE ✓</span>
                  <span className={styles.cursor} aria-hidden />
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
