import { SYMBOL, TOKEN_CONFIG, shortAddress } from "@/config/token.config";
import { CopyCA } from "./CopyCA";
import { Emblem } from "./Emblem";
import { IconArrow, IconChart, IconTelegram, IconX } from "./Icons";
import styles from "./Footer.module.css";

const { links, brand, footer, nav, chain } = TOKEN_CONFIG;

const SOCIALS = [
  { label: "X / TWITTER", href: links.twitter, Icon: IconX },
  { label: "TELEGRAM", href: links.telegram, Icon: IconTelegram },
  { label: "DEXSCREENER", href: links.dexscreener, Icon: IconChart },
  { label: "SOLSCAN", href: links.solscan, Icon: IconArrow },
];

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.top}`}>
        <div className={styles.brandCol}>
          <div className={styles.brand}>
            <Emblem size={44} detailed />
            <div>
              <p className={styles.brandName}>{brand.name}</p>
              <p className={styles.brandTag}>{brand.tagline}</p>
            </div>
          </div>
          <CopyCA compact className={styles.ca} />
        </div>

        <nav className={styles.col} aria-label="Footer">
          <p className={styles.colTitle}>INDEX</p>
          <ul>
            {nav.map((n, i) => (
              <li key={n.target}>
                <a href={`#${n.target}`} className={styles.link}>
                  <span className={styles.linkIdx}>0{i + 1}</span> {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.col}>
          <p className={styles.colTitle}>CHANNELS</p>
          <ul>
            {SOCIALS.map(({ label, href, Icon }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer" className={styles.link}>
                  <Icon size={14} /> {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={`container ${styles.legal}`}>
        <p className={styles.disclaimer}>
          <span className={styles.warn}>DISCLAIMER //</span> {footer.disclaimer}
        </p>
        <div className={styles.meta}>
          <span>
            © {year} {brand.name}
          </span>
          <span className={styles.mono}>CA {shortAddress(chain.contractAddress, 6, 6)}</span>
          <a href={footer.devUrl} target="_blank" rel="noopener noreferrer" className={styles.credit}>
            SITE ARCHITECTURE BY <b>{footer.devCredit}</b>
          </a>
        </div>
      </div>

      <div className={styles.watermark} aria-hidden>
        <span>{SYMBOL}</span>
      </div>
    </footer>
  );
}
