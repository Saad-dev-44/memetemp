import { Emblem } from "./Emblem";
import styles from "./HeroFallback.module.css";

/**
 * Pure CSS/SVG stand-in for the WebGL scene: shown while the 3D chunk
 * loads (still) and permanently when WebGL is unavailable (animated).
 */
export function HeroFallback({ still = false }: { still?: boolean }) {
  return (
    <div className={styles.root} data-still={still || undefined}>
      <div className={styles.grid} />
      <div className={styles.coinWrap}>
        <div className={styles.orbit} />
        <div className={styles.orbit} data-variant="b" />
        <div className={styles.coin}>
          <div className={styles.face}>
            <span className={styles.ring} />
            <Emblem size={150} detailed />
          </div>
        </div>
      </div>
    </div>
  );
}
