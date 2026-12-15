import * as THREE from "three";
import { EMBLEM_PATHS, withAlpha } from "@/lib/emblem";

/**
 * Procedural coin textures, painted on 2D canvases at runtime.
 * No image files: the face colour, emissive (neon) and roughness maps and
 * the reeded edge are generated from the brand palette + emblem paths.
 */

export interface CoinPalette {
  primary: string;
  secondary: string;
  ticker: string;
  rimText: string;
}

export interface CoinTextureSet {
  faceMap: THREE.CanvasTexture;
  faceEmissive: THREE.CanvasTexture;
  faceRoughness: THREE.CanvasTexture;
  edgeMap: THREE.CanvasTexture;
  edgeEmissive: THREE.CanvasTexture;
  edgeBump: THREE.CanvasTexture;
  /** Repaint (e.g. once web fonts finish loading). */
  repaint: () => void;
  dispose: () => void;
}

const SIZE = 1024;
const C = SIZE / 2;
const R = SIZE / 2 - 4;

/** Deterministic PRNG so the brushed pattern is identical on every boot. */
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

function displayFont(): string {
  if (typeof window === "undefined") return "sans-serif";
  const v = getComputedStyle(document.documentElement).getPropertyValue("--font-syne").trim();
  return v ? `${v}, "Arial Black", sans-serif` : `"Arial Black", sans-serif`;
}

function monoFont(): string {
  if (typeof window === "undefined") return "monospace";
  const v = getComputedStyle(document.documentElement).getPropertyValue("--font-jetbrains").trim();
  return v ? `${v}, monospace` : "monospace";
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");
  return [canvas, ctx];
}

/** Draws text around a circle, glyph by glyph, reading clockwise from the top. */
function drawRimText(ctx: CanvasRenderingContext2D, text: string, radius: number, size: number, font: string) {
  ctx.save();
  ctx.font = `700 ${size}px ${font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width + size * 0.18);
  const total = widths.reduce((a, b) => a + b, 0);
  // Repeat the string so it wraps the full circumference.
  const circumference = Math.PI * 2 * radius;
  const reps = Math.max(1, Math.floor(circumference / total));
  const scale = circumference / (total * reps);
  let angle = -Math.PI / 2;
  for (let r = 0; r < reps; r += 1) {
    chars.forEach((ch, i) => {
      const w = widths[i] * scale;
      const a = angle + w / radius / 2;
      ctx.save();
      ctx.translate(C + Math.cos(a) * radius, C + Math.sin(a) * radius);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillText(ch, 0, 0);
      ctx.restore();
      angle += w / radius;
    });
  }
  ctx.restore();
}

function emblemPaths() {
  return {
    hex: new Path2D(EMBLEM_PATHS.hex),
    hexInner: new Path2D(EMBLEM_PATHS.hexInner),
    glyph: new Path2D(EMBLEM_PATHS.glyph),
    slash: new Path2D(EMBLEM_PATHS.slash),
  };
}

/** Positions the 100×100 emblem grid on the coin face. */
function withEmblemSpace(ctx: CanvasRenderingContext2D, fn: () => void) {
  const s = (R * 1.0) / 100;
  ctx.save();
  ctx.translate(C - 50 * s, C - 50 * s - R * 0.08);
  ctx.scale(s, s);
  fn();
  ctx.restore();
}

function paintFace(ctx: CanvasRenderingContext2D, p: CoinPalette) {
  const rand = mulberry32(7);
  const font = displayFont();
  const mono = monoFont();
  const em = emblemPaths();

  ctx.clearRect(0, 0, SIZE, SIZE);

  // Base obsidian-metal disc
  const base = ctx.createRadialGradient(C - R * 0.3, C - R * 0.35, R * 0.05, C, C, R);
  base.addColorStop(0, "#6a6f7b");
  base.addColorStop(0.55, "#3b3e47");
  base.addColorStop(1, "#1e2025");
  ctx.fillStyle = base;
  ctx.beginPath();
  ctx.arc(C, C, R, 0, Math.PI * 2);
  ctx.fill();

  // Lathe-brushed concentric micro grooves
  for (let i = 0; i < 520; i += 1) {
    const r = rand() * R;
    ctx.strokeStyle = rand() > 0.5 ? `rgba(255,255,255,${0.015 + rand() * 0.04})` : `rgba(0,0,0,${0.04 + rand() * 0.08})`;
    ctx.lineWidth = 0.6 + rand() * 1.2;
    ctx.beginPath();
    const start = rand() * Math.PI * 2;
    ctx.arc(C, C, r, start, start + Math.PI * (0.4 + rand() * 1.6));
    ctx.stroke();
  }

  // Inner field: recessed hex lattice
  ctx.save();
  ctx.beginPath();
  ctx.arc(C, C, R * 0.8, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "rgba(8,9,12,0.55)";
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.strokeStyle = "rgba(255,255,255,0.05)";
  ctx.lineWidth = 1.5;
  const hx = 34;
  const hy = hx * Math.sqrt(3);
  for (let y = -hy; y < SIZE + hy; y += hy / 2) {
    const row = Math.round(y / (hy / 2));
    for (let x = -hx * 3; x < SIZE + hx * 3; x += hx * 3) {
      const ox = row % 2 === 0 ? 0 : hx * 1.5;
      ctx.beginPath();
      for (let k = 0; k < 6; k += 1) {
        const a = (Math.PI / 3) * k;
        const px = x + ox + Math.cos(a) * hx * 0.92;
        const py = y + Math.sin(a) * hx * 0.92;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }
  const vign = ctx.createRadialGradient(C, C, R * 0.2, C, C, R * 0.8);
  vign.addColorStop(0, "rgba(0,0,0,0)");
  vign.addColorStop(1, "rgba(0,0,0,0.55)");
  ctx.fillStyle = vign;
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.restore();

  // Rim band (recessed channel)
  ctx.lineWidth = R * 0.15;
  ctx.strokeStyle = "#101115";
  ctx.beginPath();
  ctx.arc(C, C, R * 0.905, 0, Math.PI * 2);
  ctx.stroke();

  // Rim lettering (raised silver)
  ctx.fillStyle = "#b9bec9";
  drawRimText(ctx, p.rimText, R * 0.905, R * 0.068, font);

  // Bevel highlights
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.beginPath();
  ctx.arc(C, C, R * 0.828, Math.PI * 1.05, Math.PI * 1.75);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath();
  ctx.arc(C, C, R * 0.982, Math.PI * 1.1, Math.PI * 1.7);
  ctx.stroke();

  // Emblem: engraved shadow + raised silver glyph
  withEmblemSpace(ctx, () => {
    ctx.save();
    ctx.translate(1.2, 1.6);
    ctx.fillStyle = "rgba(0,0,0,0.75)";
    ctx.fill(em.glyph);
    ctx.restore();

    ctx.lineWidth = 3.4;
    ctx.strokeStyle = "#7d828e";
    ctx.stroke(em.hex);
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = "#4b4f59";
    ctx.stroke(em.hexInner);

    const g = ctx.createLinearGradient(30, 20, 80, 80);
    g.addColorStop(0, "#f2f4f8");
    g.addColorStop(0.5, "#a9aebb");
    g.addColorStop(1, "#d7dbe3");
    ctx.fillStyle = g;
    ctx.fill(em.glyph);

    ctx.fillStyle = "#2a0a10";
    ctx.fill(em.slash);
  });

  // Ticker plate
  ctx.save();
  ctx.font = `800 ${R * 0.17}px ${font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(0,0,0,0.7)";
  ctx.fillText(`$${p.ticker}`, C + 2, C + R * 0.6 + 3);
  ctx.fillStyle = "#e4e7ee";
  ctx.fillText(`$${p.ticker}`, C, C + R * 0.6);
  ctx.font = `500 ${R * 0.04}px ${mono}`;
  ctx.fillStyle = "#7d828e";
  ctx.fillText("SOL // SPL // 1B", C, C + R * 0.72);
  ctx.restore();
}

function paintEmissive(ctx: CanvasRenderingContext2D, p: CoinPalette) {
  const rand = mulberry32(21);
  const em = emblemPaths();
  const font = displayFont();

  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, SIZE, SIZE);

  // Neon inner ring + rim micro-ring
  ctx.shadowColor = p.primary;
  ctx.shadowBlur = 18;
  ctx.strokeStyle = p.primary;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(C, C, R * 0.815, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = withAlpha(p.primary, 0.5);
  ctx.beginPath();
  ctx.arc(C, C, R * 0.99, 0, Math.PI * 2);
  ctx.stroke();

  // Segmented HUD arcs
  ctx.lineWidth = 3;
  for (let i = 0; i < 24; i += 1) {
    if (rand() < 0.35) continue;
    const a = (i / 24) * Math.PI * 2;
    ctx.strokeStyle = withAlpha(i % 7 === 0 ? p.secondary : p.primary, 0.85);
    ctx.beginPath();
    ctx.arc(C, C, R * 0.77, a, a + (Math.PI * 2) / 24 - 0.06);
    ctx.stroke();
  }

  // Circuit traces from ring toward the emblem
  ctx.shadowBlur = 10;
  ctx.lineWidth = 2;
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2 + 0.2;
    const r0 = R * 0.76;
    const r1 = R * (0.6 + rand() * 0.06);
    const bend = a + (rand() > 0.5 ? 0.12 : -0.12);
    ctx.strokeStyle = withAlpha(p.primary, 0.55);
    ctx.beginPath();
    ctx.moveTo(C + Math.cos(a) * r0, C + Math.sin(a) * r0);
    ctx.lineTo(C + Math.cos(a) * r1, C + Math.sin(a) * r1);
    ctx.lineTo(C + Math.cos(bend) * (r1 - R * 0.06), C + Math.sin(bend) * (r1 - R * 0.06));
    ctx.stroke();
    ctx.fillStyle = p.primary;
    ctx.beginPath();
    ctx.arc(C + Math.cos(bend) * (r1 - R * 0.06), C + Math.sin(bend) * (r1 - R * 0.06), 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Emblem neon: hex frame + blood slash
  withEmblemSpace(ctx, () => {
    ctx.shadowColor = p.primary;
    ctx.shadowBlur = 6;
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = p.primary;
    ctx.stroke(em.hex);
    ctx.shadowColor = p.secondary;
    ctx.shadowBlur = 8;
    ctx.fillStyle = p.secondary;
    ctx.fill(em.slash);
  });

  // Ticker underline
  ctx.shadowColor = p.primary;
  ctx.shadowBlur = 12;
  ctx.fillStyle = p.primary;
  ctx.fillRect(C - R * 0.2, C + R * 0.67, R * 0.4, 3);

  // Faint glow on rim lettering
  ctx.shadowBlur = 0;
  ctx.fillStyle = withAlpha(p.primary, 0.16);
  drawRimText(ctx, p.rimText, R * 0.905, R * 0.068, font);
}

function paintRoughness(ctx: CanvasRenderingContext2D) {
  const rand = mulberry32(3);
  ctx.fillStyle = "rgb(105,105,105)";
  ctx.fillRect(0, 0, SIZE, SIZE);
  for (let i = 0; i < 700; i += 1) {
    const r = rand() * R;
    const v = 85 + Math.floor(rand() * 60);
    ctx.strokeStyle = `rgba(${v},${v},${v},0.35)`;
    ctx.lineWidth = 1 + rand() * 2;
    ctx.beginPath();
    ctx.arc(C, C, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Recessed areas are rougher / satin
  ctx.fillStyle = "rgba(150,150,150,0.55)";
  ctx.beginPath();
  ctx.arc(C, C, R * 0.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = R * 0.15;
  ctx.strokeStyle = "rgb(170,170,170)";
  ctx.beginPath();
  ctx.arc(C, C, R * 0.905, 0, Math.PI * 2);
  ctx.stroke();
  // Polished emblem
  const em = emblemPaths();
  withEmblemSpace(ctx, () => {
    ctx.fillStyle = "rgb(70,70,70)";
    ctx.fill(em.glyph);
    ctx.lineWidth = 3.4;
    ctx.strokeStyle = "rgb(80,80,80)";
    ctx.stroke(em.hex);
  });
}

function paintEdge(ctxMap: CanvasRenderingContext2D, ctxEm: CanvasRenderingContext2D, ctxBump: CanvasRenderingContext2D, p: CoinPalette) {
  const W = 2048;
  const H = 64;
  // Reeded edge: alternating ridges
  ctxMap.fillStyle = "#2b2d34";
  ctxMap.fillRect(0, 0, W, H);
  ctxBump.fillStyle = "#000";
  ctxBump.fillRect(0, 0, W, H);
  const ridges = 360;
  const step = W / ridges;
  for (let i = 0; i < ridges; i += 1) {
    const x = i * step;
    const g = ctxMap.createLinearGradient(x, 0, x + step, 0);
    g.addColorStop(0, "#1b1c21");
    g.addColorStop(0.5, "#6c707b");
    g.addColorStop(1, "#1b1c21");
    ctxMap.fillStyle = g;
    ctxMap.fillRect(x, 0, step, H);
    const b = ctxBump.createLinearGradient(x, 0, x + step, 0);
    b.addColorStop(0, "#000");
    b.addColorStop(0.5, "#fff");
    b.addColorStop(1, "#000");
    ctxBump.fillStyle = b;
    ctxBump.fillRect(x, 0, step, H);
  }
  // Smooth center channel carrying the neon strip
  ctxMap.fillStyle = "#121317";
  ctxMap.fillRect(0, H * 0.4, W, H * 0.2);
  ctxBump.fillStyle = "#404040";
  ctxBump.fillRect(0, H * 0.4, W, H * 0.2);

  ctxEm.fillStyle = "#000";
  ctxEm.fillRect(0, 0, W, H);
  ctxEm.fillStyle = p.primary;
  for (let x = 0; x < W; x += 64) {
    ctxEm.fillRect(x, H * 0.46, 44, H * 0.08);
  }
  ctxEm.fillStyle = p.secondary;
  for (let x = 0; x < W; x += 512) {
    ctxEm.fillRect(x + 48, H * 0.46, 12, H * 0.08);
  }
}

export function createCoinTextures(palette: CoinPalette, anisotropy = 4): CoinTextureSet {
  const [faceCanvas, faceCtx] = makeCanvas(SIZE, SIZE);
  const [emCanvas, emCtx] = makeCanvas(SIZE, SIZE);
  const [roughCanvas, roughCtx] = makeCanvas(SIZE, SIZE);
  const [edgeCanvas, edgeCtx] = makeCanvas(2048, 64);
  const [edgeEmCanvas, edgeEmCtx] = makeCanvas(2048, 64);
  const [edgeBumpCanvas, edgeBumpCtx] = makeCanvas(2048, 64);

  const faceMap = new THREE.CanvasTexture(faceCanvas);
  const faceEmissive = new THREE.CanvasTexture(emCanvas);
  const faceRoughness = new THREE.CanvasTexture(roughCanvas);
  const edgeMap = new THREE.CanvasTexture(edgeCanvas);
  const edgeEmissive = new THREE.CanvasTexture(edgeEmCanvas);
  const edgeBump = new THREE.CanvasTexture(edgeBumpCanvas);

  faceMap.colorSpace = THREE.SRGBColorSpace;
  faceEmissive.colorSpace = THREE.SRGBColorSpace;
  edgeMap.colorSpace = THREE.SRGBColorSpace;
  edgeEmissive.colorSpace = THREE.SRGBColorSpace;

  const all = [faceMap, faceEmissive, faceRoughness, edgeMap, edgeEmissive, edgeBump];
  all.forEach((t) => {
    t.anisotropy = anisotropy;
  });
  [edgeMap, edgeEmissive, edgeBump].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
  });

  const repaint = () => {
    paintFace(faceCtx, palette);
    paintEmissive(emCtx, palette);
    paintRoughness(roughCtx);
    paintEdge(edgeCtx, edgeEmCtx, edgeBumpCtx, palette);
    all.forEach((t) => {
      t.needsUpdate = true;
    });
  };
  repaint();

  return {
    faceMap,
    faceEmissive,
    faceRoughness,
    edgeMap,
    edgeEmissive,
    edgeBump,
    repaint,
    dispose: () => all.forEach((t) => t.dispose()),
  };
}
