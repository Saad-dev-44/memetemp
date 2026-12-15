"use client";

import { useEffect, useRef } from "react";
import { TOKEN_CONFIG } from "@/config/token.config";
import { withAlpha } from "@/lib/emblem";
import styles from "./CandleChart.module.css";

interface Candle {
  o: number;
  h: number;
  l: number;
  c: number;
  v: number;
}

const VISIBLE = 64;
const CANDLE_MS = 1800;
const TICK_MS = 110;

const { theme, telemetry } = TOKEN_CONFIG;

function formatPrice(p: number): string {
  if (p >= 1) return p.toFixed(4);
  if (p >= 0.01) return p.toFixed(5);
  return p.toFixed(7);
}

function gaussian(): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function seedCandles(count: number, base: number, vol: number, drift: number): Candle[] {
  const out: Candle[] = [];
  let price = base * 0.62;
  for (let i = 0; i < count; i += 1) {
    const o = price;
    const move = (gaussian() * vol + drift * 1.6) * o;
    const c = Math.max(o * 0.6, o + move);
    const h = Math.max(o, c) * (1 + Math.random() * vol * 0.8);
    const l = Math.min(o, c) * (1 - Math.random() * vol * 0.8);
    const v = 0.3 + Math.random() * 0.7 + Math.abs(move / o) * 30;
    out.push({ o, h, l, c, v });
    price = c;
  }
  return out;
}

/**
 * Procedural live candlestick terminal on <canvas>: random-walk feed with a
 * slight upward drift, volume histogram, EMA line, last-price tag and a
 * crosshair OHLC readout. Rendering pauses when off-screen.
 */
export function CandleChart() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const priceRef = useRef<HTMLSpanElement>(null);
  const changeRef = useRef<HTMLSpanElement>(null);
  const ohlcRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { volatility, drift } = telemetry.chart;
    const candles = seedCandles(VISIBLE + 20, telemetry.chart.basePrice, volatility, drift);
    const openRef = candles[0].o;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let hoverX: number | null = null;
    let hoverY: number | null = null;
    let raf = 0;
    let visible = true;
    let lastTick = performance.now();
    let lastCandle = performance.now();
    let monoFamily = "monospace";

    const readFonts = () => {
      const v = getComputedStyle(document.documentElement).getPropertyValue("--font-jetbrains").trim();
      if (v) monoFamily = `${v}, monospace`;
    };
    readFonts();

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const step = (now: number) => {
      const last = candles[candles.length - 1];
      if (now - lastTick > TICK_MS) {
        lastTick = now;
        const move = (gaussian() * volatility * 0.22 + drift * 0.08) * last.c;
        last.c = Math.max(last.o * 0.7, last.c + move);
        last.h = Math.max(last.h, last.c);
        last.l = Math.min(last.l, last.c);
        last.v += Math.random() * 0.08;
      }
      if (now - lastCandle > CANDLE_MS) {
        lastCandle = now;
        candles.push({ o: last.c, h: last.c, l: last.c, c: last.c, v: 0.2 });
        if (candles.length > VISIBLE + 40) candles.shift();
      }
    };

    const draw = () => {
      const padR = width < 520 ? 64 : 84;
      const padT = 16;
      const padB = 26;
      const chartW = width - padR;
      const volH = (height - padT - padB) * 0.18;
      const priceH = height - padT - padB - volH - 8;
      const view = candles.slice(-VISIBLE);
      const count = view.length;
      const slot = chartW / count;
      const bodyW = Math.max(2, slot * 0.62);

      let hi = -Infinity;
      let lo = Infinity;
      let vmax = 0;
      view.forEach((k) => {
        hi = Math.max(hi, k.h);
        lo = Math.min(lo, k.l);
        vmax = Math.max(vmax, k.v);
      });
      const pad = (hi - lo) * 0.12 || hi * 0.01;
      hi += pad;
      lo -= pad;
      const y = (p: number) => padT + (1 - (p - lo) / (hi - lo)) * priceH;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Grid
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(255,255,255,0.05)";
      ctx.font = `10px ${monoFamily}`;
      ctx.fillStyle = theme.textMuted;
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      const rows = 5;
      for (let i = 0; i <= rows; i += 1) {
        const gy = Math.round(padT + (priceH / rows) * i) + 0.5;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(chartW, gy);
        ctx.stroke();
        const p = hi - ((hi - lo) / rows) * i;
        ctx.fillText(formatPrice(p), chartW + 10, gy);
      }
      for (let i = count - 1; i >= 0; i -= 12) {
        const gx = Math.round(i * slot + slot / 2) + 0.5;
        ctx.beginPath();
        ctx.moveTo(gx, padT);
        ctx.lineTo(gx, height - padB);
        ctx.stroke();
      }

      // Volume
      const volTop = padT + priceH + 8;
      view.forEach((k, i) => {
        const up = k.c >= k.o;
        const vh = (k.v / vmax) * volH;
        ctx.fillStyle = withAlpha(up ? theme.accentPrimary : theme.accentSecondary, 0.22);
        ctx.fillRect(i * slot + (slot - bodyW) / 2, volTop + volH - vh, bodyW, vh);
      });

      // Candles
      view.forEach((k, i) => {
        const up = k.c >= k.o;
        const color = up ? theme.accentPrimary : theme.accentSecondary;
        const cx = Math.round(i * slot + slot / 2) + 0.5;
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.moveTo(cx, y(k.h));
        ctx.lineTo(cx, y(k.l));
        ctx.stroke();
        const top = y(Math.max(k.o, k.c));
        const bh = Math.max(1, Math.abs(y(k.o) - y(k.c)));
        ctx.fillStyle = up ? withAlpha(color, 0.9) : color;
        if (i === count - 1) {
          ctx.shadowColor = color;
          ctx.shadowBlur = 12;
        }
        ctx.fillRect(cx - bodyW / 2, top, bodyW, bh);
        ctx.shadowBlur = 0;
      });

      // EMA(9)
      const alpha = 2 / (9 + 1);
      let ema = view[0].c;
      ctx.strokeStyle = "rgba(244,244,246,0.55)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      view.forEach((k, i) => {
        ema = k.c * alpha + ema * (1 - alpha);
        const ex = i * slot + slot / 2;
        if (i === 0) ctx.moveTo(ex, y(ema));
        else ctx.lineTo(ex, y(ema));
      });
      ctx.stroke();

      // Last price line + tag
      const last = view[count - 1];
      const ly = Math.round(y(last.c)) + 0.5;
      const lastUp = last.c >= last.o;
      const tagColor = lastUp ? theme.accentPrimary : theme.accentSecondary;
      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = withAlpha(tagColor, 0.7);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, ly);
      ctx.lineTo(chartW, ly);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = tagColor;
      ctx.beginPath();
      ctx.moveTo(chartW, ly);
      ctx.lineTo(chartW + 6, ly - 9);
      ctx.lineTo(width, ly - 9);
      ctx.lineTo(width, ly + 9);
      ctx.lineTo(chartW + 6, ly + 9);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = theme.bgVoid;
      ctx.font = `700 10px ${monoFamily}`;
      ctx.fillText(formatPrice(last.c), chartW + 10, ly);

      // Time axis labels
      ctx.font = `10px ${monoFamily}`;
      ctx.fillStyle = theme.textMuted;
      ctx.textAlign = "center";
      for (let i = count - 1, m = 0; i >= 0; i -= 12, m += 1) {
        ctx.fillText(m === 0 ? "NOW" : `-${m * 12}m`, i * slot + slot / 2, height - padB / 2);
      }

      // Crosshair
      let readout = view[count - 1];
      if (hoverX !== null && hoverY !== null && hoverX < chartW) {
        const idx = Math.min(count - 1, Math.max(0, Math.floor(hoverX / slot)));
        readout = view[idx];
        const cx = Math.round(idx * slot + slot / 2) + 0.5;
        ctx.strokeStyle = "rgba(255,255,255,0.28)";
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.moveTo(cx, padT);
        ctx.lineTo(cx, height - padB);
        ctx.moveTo(0, Math.round(hoverY) + 0.5);
        ctx.lineTo(chartW, Math.round(hoverY) + 0.5);
        ctx.stroke();
        ctx.setLineDash([]);
        if (hoverY > padT && hoverY < padT + priceH) {
          const hp = hi - ((hoverY - padT) / priceH) * (hi - lo);
          ctx.fillStyle = "#24262d";
          ctx.fillRect(chartW, hoverY - 9, padR, 18);
          ctx.fillStyle = theme.textMain;
          ctx.textAlign = "left";
          ctx.fillText(formatPrice(hp), chartW + 10, hoverY);
        }
      }

      // DOM readouts
      if (priceRef.current) priceRef.current.textContent = formatPrice(last.c);
      if (changeRef.current) {
        const pct = ((last.c - openRef) / openRef) * 100;
        changeRef.current.textContent = `${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%`;
        changeRef.current.dataset.dir = pct >= 0 ? "up" : "down";
      }
      if (ohlcRef.current) {
        ohlcRef.current.textContent = `O ${formatPrice(readout.o)}  H ${formatPrice(readout.h)}  L ${formatPrice(readout.l)}  C ${formatPrice(readout.c)}`;
      }
    };

    const loop = (now: number) => {
      step(now);
      draw();
      raf = visible ? requestAnimationFrame(loop) : 0;
    };
    raf = requestAnimationFrame(loop);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) {
        lastTick = performance.now();
        lastCandle = performance.now();
        raf = requestAnimationFrame(loop);
      }
    });
    io.observe(wrap);

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      hoverX = e.clientX - rect.left;
      hoverY = e.clientY - rect.top;
    };
    const onLeave = () => {
      hoverX = null;
      hoverY = null;
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    document.fonts?.ready.then(readFonts);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div className={styles.root}>
      <div className={styles.readout}>
        <span className={styles.pair}>{telemetry.chart.pairLabel}</span>
        <span className={styles.price}>
          <span ref={priceRef}>{formatPrice(telemetry.chart.basePrice)}</span>
          <span className={styles.unit}> SOL</span>
        </span>
        <span ref={changeRef} className={styles.change} data-dir="up">
          +0.00%
        </span>
      </div>
      <div ref={wrapRef} className={styles.canvasWrap}>
        <canvas ref={canvasRef} className={styles.canvas} aria-label={`${telemetry.chart.pairLabel} live candlestick chart`} role="img" />
      </div>
      <div className={styles.footer}>
        <span ref={ohlcRef} className={styles.ohlc} />
        <span className={styles.feed}>
          <span className={styles.dot} aria-hidden /> PROCEDURAL FEED // 15M
        </span>
      </div>
    </div>
  );
}
