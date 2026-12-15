/**
 * The brand sigil, defined once as SVG path data on a 100×100 grid.
 * Rendered as inline SVG (navbar, footer, fallback coin) and through
 * `Path2D` on <canvas> (3D coin texture, PFP generator, favicon) so every
 * surface shares the exact same geometry.
 */
export const EMBLEM_VIEWBOX = 100;

export const EMBLEM_PATHS = {
  /** Outer hexagonal seal (stroked). */
  hex: "M50 3 L91 26.5 L91 73.5 L50 97 L9 73.5 L9 26.5 Z",
  /** Inner hex hairline (stroked). */
  hexInner: "M50 11 L84 30.5 L84 69.5 L50 89 L16 69.5 L16 30.5 Z",
  /** The "K" spine + blades (filled, main colour). */
  glyph:
    "M31 24 L41 24 L41 76 L31 76 Z M44 50.5 L67 23 L81 23 L56 51.5 Z M49 55 L59.5 52.5 L81 77 L67 77 Z",
  /** Katana slash cutting through the glyph (filled, secondary accent). */
  slash: "M13 37 L87 61 L86 64.5 L12 40.5 Z",
} as const;

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const n = Number.parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** rgba() string from a #hex colour. */
export function withAlpha(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Standalone SVG markup for the emblem (used for the favicon data URI). */
export function emblemSvgMarkup(opts: { bg: string; main: string; accent: string; slash: string }): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="18" fill="${opts.bg}"/><path d="${EMBLEM_PATHS.hex}" fill="none" stroke="${opts.accent}" stroke-width="4"/><path d="${EMBLEM_PATHS.glyph}" fill="${opts.main}"/><path d="${EMBLEM_PATHS.slash}" fill="${opts.slash}"/></svg>`;
}
