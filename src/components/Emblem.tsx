import { EMBLEM_PATHS } from "@/lib/emblem";

interface EmblemProps {
  size?: number;
  className?: string;
  /** Show the inner hex hairline. */
  detailed?: boolean;
}

/** The brand sigil as inline SVG — colours follow the theme variables. */
export function Emblem({ size = 32, className, detailed = false }: EmblemProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden
      focusable="false"
    >
      <path d={EMBLEM_PATHS.hex} stroke="var(--accent-primary)" strokeWidth="4" strokeLinejoin="miter" />
      {detailed ? (
        <path d={EMBLEM_PATHS.hexInner} stroke="var(--accent-primary)" strokeOpacity="0.35" strokeWidth="1.2" />
      ) : null}
      <path d={EMBLEM_PATHS.glyph} fill="var(--text-main)" />
      <path d={EMBLEM_PATHS.slash} fill="var(--accent-secondary)" />
    </svg>
  );
}
