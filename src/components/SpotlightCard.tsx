"use client";

import type { CSSProperties, ElementType, ReactNode } from "react";
import { useSpotlight } from "@/hooks/useSpotlight";
import styles from "./SpotlightCard.module.css";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  as?: ElementType;
  /** Spotlight / border tint. Defaults to the primary accent. */
  tone?: "primary" | "secondary";
  /** Diagonal katana cut on the top-right corner. */
  cut?: boolean;
  style?: CSSProperties;
}

/**
 * Card shell with a cursor-tracked spotlight + illuminated border.
 * The pointer position is written to --mx / --my on the element; the
 * glow layers are pure CSS gradients.
 */
export function SpotlightCard({
  children,
  className,
  as: Tag = "div",
  tone = "primary",
  cut = false,
  style,
}: SpotlightCardProps) {
  const onPointerMove = useSpotlight<HTMLElement>();
  return (
    <Tag
      className={`${styles.card} ${className ?? ""}`}
      data-tone={tone}
      data-cut={cut || undefined}
      onPointerMove={onPointerMove}
      style={style}
    >
      <span className={styles.border} aria-hidden />
      <span className={styles.glow} aria-hidden />
      <div className={styles.content}>{children}</div>
    </Tag>
  );
}
