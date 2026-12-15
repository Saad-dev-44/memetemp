import { TOKEN_CONFIG } from "@/config/token.config";
import styles from "./Marquee.module.css";

function Track({ items, variant }: { items: string[]; variant: "solid" | "outline" }) {
  // Render the sequence twice: the track slides exactly -50% for a seamless loop.
  const sequence = [...items, ...items];
  return (
    <div className={styles.band} data-variant={variant}>
      <div className={styles.track}>
        {[0, 1].map((half) => (
          <ul key={half} className={styles.group} aria-hidden={half === 1 || undefined}>
            {sequence.map((item, i) => (
              <li key={`${half}-${i}`} className={styles.item}>
                <span className={styles.text}>{item}</span>
                <span className={styles.sep} aria-hidden>
                  {"//"}
                </span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

/** Two crossing infinite bands, opposite directions, pause on hover. */
export function Marquee() {
  return (
    <section className={styles.root} aria-label="Token highlights">
      <Track items={TOKEN_CONFIG.marquee.forward} variant="solid" />
      <Track items={TOKEN_CONFIG.marquee.reverse} variant="outline" />
    </section>
  );
}
