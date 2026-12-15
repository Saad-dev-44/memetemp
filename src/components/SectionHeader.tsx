import { Reveal } from "./Reveal";
import styles from "./SectionHeader.module.css";

interface SectionHeaderProps {
  index: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  id?: string;
}

export function SectionHeader({ index, eyebrow, title, subtitle, id }: SectionHeaderProps) {
  const words = title.split(" ");
  return (
    <Reveal className={styles.header}>
      <div className={styles.meta}>
        <span className={styles.index}>{index}</span>
        <span className={styles.rule} aria-hidden />
        <span className={styles.eyebrow}>{eyebrow}</span>
      </div>
      <h2 id={id} className={styles.title}>
        {words.map((w, i) => (
          <span key={`${w}-${i}`} className={i === words.length - 1 ? styles.accentWord : undefined}>
            {w}
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </h2>
      <p className={styles.subtitle}>{subtitle}</p>
    </Reveal>
  );
}
