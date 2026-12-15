# $KAGE — Solana Memecoin Landing Template

Dark-mode, WebGL-driven memecoin landing page built with **Next.js (App Router) + strict TypeScript**, **CSS Modules only**, **React Three Fiber** and **Lenis**. Every asset (3D coin, textures, icons, favicon, PFP badges) is generated procedurally, so nothing external can break on first boot.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run lint       # ESLint (next/core-web-vitals + typescript)
```

## Reskin in under 5 minutes

Everything lives in **`src/config/token.config.ts`**:

| Field | What it drives |
| --- | --- |
| `brand` | Name, ticker, tagline, manifesto, coin rim lettering |
| `theme` | Palette, injected as CSS variables on `<html>` and fed into the shaders, coin textures and PFP generator |
| `chain.contractAddress` | Copy-CA modules, footer, raid text, all buy/chart links |
| `chain.isDemo` | `true` = the chart terminal opens on the procedural live chart; set `false` once a real pair exists to open on DexScreener |
| `links` | Raydium / Jupiter / DexScreener (+ embed) / X / Telegram / Solscan |
| `nav`, `marquee`, `telemetry`, `tokenomics`, `howToBuy`, `raid`, `footer` | All copy, numbers, flags, steps, raid templates, PFP colorways, disclaimer and dev credit |

The favicon, metadata and Open Graph tags are generated from the same config.

## Structure

```
src/
  app/                  layout (fonts, theme vars, metadata) + page
  config/               TOKEN_CONFIG (single source of truth)
  components/           sections + UI primitives (each with its own .module.css)
  components/three/     R3F scene: GLSL plasma field, procedural coin, particles
  hooks/                in-view, count-up, clipboard, spotlight, magnetic, media query, WebGL detection
  lib/                  shared emblem geometry + PFP canvas renderer
  styles/globals.css    tokens, reset, grain/scanline overlay, Lenis styles
```

## Notes

- The 3D scene is loaded with `next/dynamic({ ssr: false })`, DPR is clamped to `[1, 1.5]` (drops to 1 on weak GPUs), rendering pauses when the hero is off-screen, and a pure CSS/SVG coin replaces it when WebGL is unavailable or the context is lost.
- The preloader is pure CSS (about 0.8s), sitting over fully server-rendered content, so it never blocks SEO or hydration.
- `prefers-reduced-motion` disables smooth scrolling, the preloader and decorative animation.
