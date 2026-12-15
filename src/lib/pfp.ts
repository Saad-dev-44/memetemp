import { EMBLEM_PATHS, withAlpha } from "./emblem";

export interface PfpOptions {
  handle: string;
  ticker: string;
  brandName: string;
  rimText: string;
  accent: string;
  glow: string;
  slash: string;
  background: string;
  textMain: string;
  textMuted: string;
  seed: number;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function cssFont(variable: string, fallback: string): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return v ? `${v}, ${fallback}` : fallback;
}

function hexPath(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

/** Paints the operative badge / PFP onto a square canvas. */
export function drawPfp(canvas: HTMLCanvasElement, o: PfpOptions) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const S = canvas.width;
  const C = S / 2;
  const rand = mulberry32(o.seed);
  const display = cssFont("--font-syne", '"Arial Black", sans-serif');
  const mono = cssFont("--font-jetbrains", "monospace");

  ctx.save();
  ctx.clearRect(0, 0, S, S);

  // Void + accent bloom
  ctx.fillStyle = o.background;
  ctx.fillRect(0, 0, S, S);
  const bloom = ctx.createRadialGradient(C, C * 0.92, S * 0.05, C, C * 0.92, S * 0.62);
  bloom.addColorStop(0, withAlpha(o.glow, 0.28));
  bloom.addColorStop(0.5, withAlpha(o.glow, 0.06));
  bloom.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, S, S);

  // Perspective grid floor
  ctx.strokeStyle = withAlpha(o.accent, 0.14);
  ctx.lineWidth = 1.5;
  const horizon = S * 0.7;
  for (let i = -12; i <= 12; i += 1) {
    ctx.beginPath();
    ctx.moveTo(C + i * S * 0.02, horizon);
    ctx.lineTo(C + i * S * 0.16, S);
    ctx.stroke();
  }
  for (let i = 1; i < 9; i += 1) {
    const y = horizon + Math.pow(i / 9, 2) * (S - horizon);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(S, y);
    ctx.stroke();
  }

  // Seeded katana slashes
  for (let i = 0; i < 5; i += 1) {
    const y = rand() * S;
    const len = S * (0.3 + rand() * 0.6);
    const x = rand() * S - len / 2;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.42 + (rand() - 0.5) * 0.2);
    const g = ctx.createLinearGradient(0, 0, len, 0);
    const col = i === 0 ? o.slash : o.accent;
    g.addColorStop(0, withAlpha(col, 0));
    g.addColorStop(0.5, withAlpha(col, 0.18 + rand() * 0.2));
    g.addColorStop(1, withAlpha(col, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, len, 2 + rand() * 3);
    ctx.restore();
  }

  // Data specks
  for (let i = 0; i < 140; i += 1) {
    ctx.fillStyle = withAlpha(rand() > 0.9 ? o.slash : o.accent, 0.15 + rand() * 0.5);
    const s = rand() > 0.85 ? 4 : 2;
    ctx.fillRect(rand() * S, rand() * S, s, s);
  }

  // Badge: outer rotating ticks
  const R = S * 0.255;
  const cy = S * 0.44;
  ctx.save();
  ctx.translate(C, cy);
  for (let i = 0; i < 96; i += 1) {
    const a = (i / 96) * Math.PI * 2;
    const long = i % 8 === 0;
    ctx.strokeStyle = long ? withAlpha(o.accent, 0.9) : withAlpha(o.textMain, 0.18);
    ctx.lineWidth = long ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * R * 1.22, Math.sin(a) * R * 1.22);
    ctx.lineTo(Math.cos(a) * R * (long ? 1.3 : 1.26), Math.sin(a) * R * (long ? 1.3 : 1.26));
    ctx.stroke();
  }
  ctx.restore();

  // Rim text ring
  ctx.save();
  ctx.translate(C, cy);
  ctx.font = `500 ${S * 0.022}px ${mono}`;
  ctx.fillStyle = withAlpha(o.textMain, 0.55);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const base = Array.from(o.rimText);
  const reps = Math.max(1, Math.round(130 / Math.max(1, base.length)));
  const chars = Array.from({ length: reps }, () => base).flat();
  const rr = R * 1.12;
  const step = (Math.PI * 2) / chars.length;
  chars.forEach((ch, i) => {
    const a = -Math.PI / 2 + i * step;
    ctx.save();
    ctx.translate(Math.cos(a) * rr, Math.sin(a) * rr);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  });
  ctx.restore();

  // Hex plate
  hexPath(ctx, C, cy, R);
  const plate = ctx.createLinearGradient(C - R, cy - R, C + R, cy + R);
  plate.addColorStop(0, "#1c1e24");
  plate.addColorStop(0.5, "#0c0d10");
  plate.addColorStop(1, "#15161b");
  ctx.fillStyle = plate;
  ctx.fill();
  ctx.save();
  ctx.shadowColor = o.glow;
  ctx.shadowBlur = S * 0.04;
  ctx.strokeStyle = o.accent;
  ctx.lineWidth = S * 0.008;
  ctx.stroke();
  ctx.restore();
  hexPath(ctx, C, cy, R * 0.9);
  ctx.strokeStyle = withAlpha(o.accent, 0.3);
  ctx.lineWidth = 2;
  ctx.stroke();

  // Emblem glyph inside the plate
  const es = (R * 1.45) / 100;
  ctx.save();
  ctx.translate(C - 50 * es, cy - 50 * es);
  ctx.scale(es, es);
  const glyph = new Path2D(EMBLEM_PATHS.glyph);
  const slash = new Path2D(EMBLEM_PATHS.slash);
  ctx.save();
  ctx.translate(1.5, 2);
  ctx.fillStyle = "rgba(0,0,0,0.8)";
  ctx.fill(glyph);
  ctx.restore();
  const metal = ctx.createLinearGradient(30, 20, 80, 80);
  metal.addColorStop(0, "#ffffff");
  metal.addColorStop(0.55, "#a7acb8");
  metal.addColorStop(1, "#e7e9ee");
  ctx.fillStyle = metal;
  ctx.fill(glyph);
  ctx.shadowColor = o.slash;
  ctx.shadowBlur = 14;
  ctx.fillStyle = o.slash;
  ctx.fill(slash);
  ctx.restore();

  // Header HUD
  const m = S * 0.05;
  ctx.strokeStyle = withAlpha(o.textMain, 0.5);
  ctx.lineWidth = 3;
  const b = S * 0.05;
  [
    [m, m, 1, 1],
    [S - m, m, -1, 1],
    [m, S - m, 1, -1],
    [S - m, S - m, -1, -1],
  ].forEach(([x, y, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(x, y + dy * b);
    ctx.lineTo(x, y);
    ctx.lineTo(x + dx * b, y);
    ctx.stroke();
  });
  ctx.font = `500 ${S * 0.022}px ${mono}`;
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  ctx.fillStyle = withAlpha(o.textMain, 0.7);
  ctx.fillText(`${o.brandName} // OPERATIVE`, m + S * 0.02, m + S * 0.015);
  ctx.textAlign = "right";
  ctx.fillStyle = o.accent;
  const id = String(Math.floor(rand() * 9999)).padStart(4, "0");
  ctx.fillText(`ID #${id}`, S - m - S * 0.02, m + S * 0.015);

  // Handle plate
  const handle = (o.handle.trim() || "@anon").slice(0, 20).toUpperCase();
  const plateY = S * 0.835;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  let fontSize = S * 0.085;
  ctx.font = `800 ${fontSize}px ${display}`;
  while (ctx.measureText(handle).width > S * 0.8 && fontSize > S * 0.04) {
    fontSize -= 2;
    ctx.font = `800 ${fontSize}px ${display}`;
  }
  ctx.fillStyle = o.textMain;
  ctx.fillText(handle, C, plateY);

  // Ticker tag
  ctx.font = `700 ${S * 0.026}px ${mono}`;
  const tag = `$${o.ticker} ARMY`;
  const tw = ctx.measureText(tag).width + S * 0.04;
  const ty = plateY + S * 0.03;
  const th = S * 0.046;
  const cut = th * 0.35;
  ctx.beginPath();
  ctx.moveTo(C - tw / 2, ty);
  ctx.lineTo(C + tw / 2 - cut, ty);
  ctx.lineTo(C + tw / 2, ty + cut);
  ctx.lineTo(C + tw / 2, ty + th);
  ctx.lineTo(C - tw / 2, ty + th);
  ctx.closePath();
  ctx.fillStyle = o.accent;
  ctx.fill();
  ctx.fillStyle = o.background;
  ctx.textBaseline = "middle";
  ctx.fillText(tag, C, ty + th / 2 + 1);

  // Barcode
  let bx = S - m - S * 0.02;
  const by = S - m - S * 0.06;
  while (bx > S - m - S * 0.2) {
    const w = rand() > 0.6 ? 4 : 2;
    ctx.fillStyle = withAlpha(o.textMain, 0.6);
    ctx.fillRect(bx - w, by, w, S * 0.04);
    bx -= w + (rand() > 0.5 ? 3 : 6);
  }
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = `500 ${S * 0.018}px ${mono}`;
  ctx.fillStyle = withAlpha(o.textMain, 0.45);
  ctx.fillText("SOLANA // MAINNET", m + S * 0.02, S - m - S * 0.025);

  // Scanlines
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  for (let y = 0; y < S; y += 4) {
    ctx.fillRect(0, y, S, 1);
  }

  // Vignette
  const vig = ctx.createRadialGradient(C, C, S * 0.35, C, C, S * 0.75);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(0,0,0,0.55)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, S, S);

  ctx.restore();
}
