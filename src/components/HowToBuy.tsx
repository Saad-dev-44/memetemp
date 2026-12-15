import type { ComponentType } from "react";
import { TOKEN_CONFIG, type BuyStep } from "@/config/token.config";
import { CutButton } from "./CutButton";
import { IconArrow, IconSol, IconShadow, IconSwap, IconWallet } from "./Icons";
import { Reveal } from "./Reveal";
import { SectionHeader } from "./SectionHeader";
import { SpotlightCard } from "./SpotlightCard";
import styles from "./HowToBuy.module.css";

const ICONS: Record<BuyStep["icon"], ComponentType<{ size?: number }>> = {
  wallet: IconWallet,
  sol: IconSol,
  swap: IconSwap,
  shadow: IconShadow,
};

const { howToBuy, links } = TOKEN_CONFIG;

export function HowToBuy() {
  return (
    <section id="how-to-buy" className={styles.section} aria-labelledby="how-title">
      <div className="container">
        <SectionHeader
          id="how-title"
          index="03"
          eyebrow="EXECUTION // 60 SECONDS"
          title={howToBuy.heading}
          subtitle={howToBuy.subheading}
        />

        <ol className={styles.strip}>
          {howToBuy.steps.map((step, i) => {
            const Icon = ICONS[step.icon];
            return (
              <Reveal as="li" key={step.id} delay={i * 110} className={styles.stepCell}>
                <SpotlightCard className={styles.step} cut={i === howToBuy.steps.length - 1}>
                  <div className={styles.top}>
                    <span className={styles.num}>{step.id}.</span>
                    <span className={styles.icon}>
                      <Icon size={44} />
                    </span>
                  </div>
                  <h3 className={styles.title}>{step.title}</h3>
                  <p className={styles.body}>{step.body}</p>
                  <span className={styles.progress} aria-hidden>
                    <span style={{ width: `${((i + 1) / howToBuy.steps.length) * 100}%` }} />
                  </span>
                </SpotlightCard>
              </Reveal>
            );
          })}
        </ol>

        <Reveal className={styles.cta} delay={200}>
          <p className={styles.ctaText}>
            <span className={styles.ctaTag}>READY</span> The shadow doesn&apos;t wait. Neither should you.
          </p>
          <div className={styles.ctaButtons}>
            <CutButton href={links.jupiter} size="lg" magnetic icon={<IconArrow size={16} />}>
              SWAP ON JUPITER
            </CutButton>
            <CutButton href={links.raydium} variant="ghost" size="lg" icon={<IconArrow size={16} />}>
              RAYDIUM
            </CutButton>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
