/* ==========================================================================
   TOKEN_CONFIG — the single source of truth for the entire site.
   Reskin for a new client: edit this file only (brand, theme, links, copy,
   numbers). Every section, the 3D coin texture, the PFP generator, the
   favicon and the metadata read from here.
   ========================================================================== */

export interface ThemePalette {
  /** Deepest page background. */
  bgVoid: string;
  /** Raised surfaces (cards, terminals). */
  bgSurface: string;
  /** Main neon accent (CTAs, live indicators, 3D emissive). */
  accentPrimary: string;
  /** Secondary "danger / slash" accent. */
  accentSecondary: string;
  textMain: string;
  textMuted: string;
}

export interface NavLink {
  label: string;
  /** In-page anchor id (without #). */
  target: string;
}

export interface TelemetryStat {
  id: string;
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  /** 24h change in percent. Negative values render in the secondary accent. */
  change24h: number;
  /** Short context line shown under the number. */
  caption: string;
}

export interface TokenomicsCard {
  id: string;
  label: string;
  value: string;
  detail: string;
}

export interface DistributionSlice {
  label: string;
  percent: number;
  /** "primary" | "secondary" | "main" | "muted" — mapped to the theme palette. */
  tone: "primary" | "secondary" | "main" | "muted";
}

export interface SecurityFlag {
  label: string;
  status: string;
  passed: boolean;
}

export interface BuyStep {
  id: string;
  title: string;
  body: string;
  icon: "wallet" | "sol" | "swap" | "shadow";
}

export interface RaidTemplate {
  id: string;
  label: string;
  text: string;
}

export interface PfpVariant {
  id: string;
  label: string;
  accent: string;
  glow: string;
}

export interface TokenConfig {
  meta: {
    siteTitle: string;
    description: string;
    siteUrl: string;
    keywords: string[];
  };
  brand: {
    /** Full protocol name. */
    name: string;
    /** Ticker without the $ sign. */
    ticker: string;
    tagline: string;
    manifesto: string;
    /** Text engraved around the 3D coin rim and the PFP badge ring. */
    rimText: string;
  };
  theme: ThemePalette;
  chain: {
    networkLabel: string;
    contractAddress: string;
    /**
     * true while the CA is a placeholder. The chart terminal then defaults
     * to the procedural live chart so the showcase never shows an empty iframe.
     */
    isDemo: boolean;
    totalSupply: number;
  };
  links: {
    buy: string;
    raydium: string;
    jupiter: string;
    dexscreener: string;
    dexscreenerEmbed: string;
    twitter: string;
    telegram: string;
    solscan: string;
  };
  nav: NavLink[];
  hero: {
    badges: string[];
    kicker: string;
  };
  marquee: {
    forward: string[];
    reverse: string[];
  };
  telemetry: {
    heading: string;
    subheading: string;
    stats: TelemetryStat[];
    chart: {
      pairLabel: string;
      basePrice: number;
      /** Relative volatility per candle (0.01 = 1%). */
      volatility: number;
      /** Upward bias per candle so the demo trends up and to the right. */
      drift: number;
    };
  };
  tokenomics: {
    heading: string;
    subheading: string;
    cards: TokenomicsCard[];
    distribution: DistributionSlice[];
    security: SecurityFlag[];
  };
  howToBuy: {
    heading: string;
    subheading: string;
    steps: BuyStep[];
  };
  raid: {
    heading: string;
    subheading: string;
    hashtags: string[];
    templates: RaidTemplate[];
    pfpVariants: PfpVariant[];
    defaultHandle: string;
  };
  footer: {
    disclaimer: string;
    devCredit: string;
    devUrl: string;
  };
}

const CONTRACT_ADDRESS = "7xKAGEv9pQm3rT8WnY2bH4dLfZcJ6uE1sNkPg5aRpump";

export const TOKEN_CONFIG: TokenConfig = {
  meta: {
    siteTitle: "$KAGE — KAGE PROTOCOL // The Shadow Sovereign of Solana",
    description:
      "KAGE PROTOCOL ($KAGE) — the shadow sovereign of Solana. 0% tax, LP burned, mint revoked, 1,000,000,000 supply. Community owned. Enter the shadow.",
    siteUrl: "https://kage.example",
    keywords: ["KAGE", "$KAGE", "Solana", "memecoin", "pump.fun", "Raydium", "Jupiter"],
  },
  brand: {
    name: "KAGE PROTOCOL",
    ticker: "KAGE",
    tagline: "The Shadow Sovereign of Solana",
    manifesto: "No VCs. No unlocks. No light. Just a billion blades moving as one in the dark.",
    rimText: "KAGE PROTOCOL ✦ SHADOW SOVEREIGN OF SOLANA ✦ 1,000,000,000 SUPPLY ✦ ",
  },
  theme: {
    bgVoid: "#050507",
    bgSurface: "#0b0c10",
    accentPrimary: "#00ff88",
    accentSecondary: "#ff1e42",
    textMain: "#f4f4f6",
    textMuted: "#8a8f98",
  },
  chain: {
    networkLabel: "SOLANA MAINNET",
    contractAddress: CONTRACT_ADDRESS,
    isDemo: true,
    totalSupply: 1_000_000_000,
  },
  links: {
    buy: `https://jup.ag/swap/SOL-${CONTRACT_ADDRESS}`,
    raydium: `https://raydium.io/swap/?inputMint=sol&outputMint=${CONTRACT_ADDRESS}`,
    jupiter: `https://jup.ag/swap/SOL-${CONTRACT_ADDRESS}`,
    dexscreener: `https://dexscreener.com/solana/${CONTRACT_ADDRESS}`,
    dexscreenerEmbed: `https://dexscreener.com/solana/${CONTRACT_ADDRESS}?embed=1&loadChartSettings=0&trades=0&tabs=0&info=0&chartLeftToolbar=0&chartTheme=dark&theme=dark&chartStyle=1&chartType=usd&interval=15`,
    twitter: "https://x.com/kageprotocol",
    telegram: "https://t.me/kageprotocol",
    solscan: `https://solscan.io/token/${CONTRACT_ADDRESS}`,
  },
  nav: [
    { label: "TELEMETRY", target: "telemetry" },
    { label: "TOKENOMICS", target: "tokenomics" },
    { label: "HOW TO BUY", target: "how-to-buy" },
    { label: "RAID KIT", target: "raid" },
  ],
  hero: {
    badges: ["PUMP.FUN GRADUATED", "LP BURNED"],
    kicker: "KAGE PROTOCOL — The Shadow Sovereign of Solana",
  },
  marquee: {
    forward: ["$KAGE", "0% TAX", "LP BURNED", "MINT REVOKED", "1,000,000,000 SUPPLY", "COMMUNITY TAKEOVER"],
    reverse: ["ENTER THE SHADOW", "FREEZE REVOKED", "RENOUNCED", "NO TEAM BAGS", "SOLANA SPEED", "$KAGE ARMY"],
  },
  telemetry: {
    heading: "ON-CHAIN TELEMETRY",
    subheading: "Live signal from the shadow ledger. Every block, every blade.",
    stats: [
      {
        id: "mcap",
        label: "MARKET CAP",
        value: 4_820_441,
        prefix: "$",
        change24h: 38.4,
        caption: "FDV // FULLY CIRCULATING",
      },
      {
        id: "volume",
        label: "24H VOLUME",
        value: 1_294_870,
        prefix: "$",
        change24h: 112.7,
        caption: "ROLLING 24H // ALL POOLS",
      },
      {
        id: "liquidity",
        label: "LIQUIDITY",
        value: 386_210,
        prefix: "$",
        change24h: 4.2,
        caption: "LP TOKENS BURNED // LOCKED FOREVER",
      },
      {
        id: "holders",
        label: "HOLDERS",
        value: 12_847,
        change24h: 9.6,
        caption: "UNIQUE WALLETS // GROWING",
      },
    ],
    chart: {
      pairLabel: "KAGE / SOL",
      basePrice: 0.004821,
      volatility: 0.018,
      drift: 0.0012,
    },
  },
  tokenomics: {
    heading: "TOKENOMICS & SECURITY MATRIX",
    subheading: "Zero tax. Zero keys. Zero mercy. The contract is a sealed blade.",
    cards: [
      { id: "supply", label: "TOTAL SUPPLY", value: "1B", detail: "1,000,000,000 $KAGE — fixed forever, no mint." },
      { id: "tax", label: "BUY / SELL TAX", value: "0% / 0%", detail: "No hidden fees. Every swap is clean." },
      { id: "liquidity", label: "LIQUIDITY", value: "100% BURNED", detail: "LP tokens sent to the incinerator." },
      { id: "ownership", label: "OWNERSHIP", value: "RENOUNCED", detail: "No admin keys. The shadow rules itself." },
    ],
    distribution: [
      { label: "LIQUIDITY POOL", percent: 82, tone: "primary" },
      { label: "COMMUNITY RAIDS", percent: 8, tone: "main" },
      { label: "CEX RESERVE", percent: 6, tone: "secondary" },
      { label: "BURN VAULT", percent: 4, tone: "muted" },
    ],
    security: [
      { label: "MINT AUTH", status: "REVOKED", passed: true },
      { label: "FREEZE AUTH", status: "REVOKED", passed: true },
      { label: "LP TOKENS", status: "BURNED", passed: true },
      { label: "TOP 10 HOLDERS", status: "< 12%", passed: true },
      { label: "BUY / SELL TAX", status: "0% / 0%", passed: true },
      { label: "HONEYPOT SCAN", status: "CLEAN", passed: true },
    ],
  },
  howToBuy: {
    heading: "HOW TO BUY",
    subheading: "Four moves. Under sixty seconds. Welcome to the shadow.",
    steps: [
      {
        id: "01",
        title: "PHANTOM WALLET",
        body: "Install Phantom or Solflare. Write your seed phrase on paper. Never share it.",
        icon: "wallet",
      },
      {
        id: "02",
        title: "LOAD SOL",
        body: "Buy SOL on any exchange and send it to your wallet address.",
        icon: "sol",
      },
      {
        id: "03",
        title: "SWAP ON JUPITER",
        body: "Open Jupiter or Raydium, paste the official CA and swap SOL for $KAGE.",
        icon: "swap",
      },
      {
        id: "04",
        title: "ENTER THE SHADOW",
        body: "Set your PFP, join the Telegram and raid the timeline with the army.",
        icon: "shadow",
      },
    ],
  },
  raid: {
    heading: "RAID HUB & SHILL KIT",
    subheading: "Arm the army. Copy, post, flex the badge. The timeline belongs to the shadow.",
    hashtags: ["KAGE", "Solana", "memecoin"],
    defaultHandle: "@shadowdegen",
    templates: [
      {
        id: "alpha",
        label: "ALPHA",
        text: "The shadow sovereign has awakened on Solana. 🗡️\n\n$KAGE — 0% tax. LP burned. Mint revoked. 100% community.\n\nYou either enter the shadow or you watch from the light.",
      },
      {
        id: "chad",
        label: "CHAD",
        text: "Graduated pump.fun. Burned the LP. Renounced the keys.\n\n$KAGE didn't ask for permission. It just took the timeline. 🥷\n\nSee you in the shadow.",
      },
      {
        id: "degen",
        label: "DEGEN",
        text: "ser the charts are speaking japanese now 📈\n\n影 $KAGE 影\n\nno tax. no team bags. no light. just a billion blades moving as one.",
      },
    ],
    pfpVariants: [
      { id: "neon", label: "NEON", accent: "#00ff88", glow: "#00ff88" },
      { id: "blood", label: "BLOOD", accent: "#ff1e42", glow: "#ff1e42" },
      { id: "ghost", label: "GHOST", accent: "#f4f4f6", glow: "#8a8f98" },
    ],
  },
  footer: {
    disclaimer:
      "$KAGE is a memecoin with no intrinsic value or expectation of financial return. There is no formal team or roadmap. The coin is completely useless and for entertainment purposes only. Nothing on this site is financial advice. Cryptoassets are highly volatile — only risk what you can afford to lose.",
    devCredit: "DEV",
    devUrl: "https://x.com",
  },
};

/** "$KAGE" */
export const SYMBOL = `$${TOKEN_CONFIG.brand.ticker}`;

/** Shortened CA for tight spaces: 7xKA…pump */
export function shortAddress(address: string, head = 4, tail = 4): string {
  if (address.length <= head + tail + 1) return address;
  return `${address.slice(0, head)}…${address.slice(-tail)}`;
}

/** CSS custom properties generated from the theme palette (injected on <html>). */
export function themeToCssVars(theme: ThemePalette): Record<string, string> {
  return {
    "--bg-void": theme.bgVoid,
    "--bg-surface": theme.bgSurface,
    "--accent-primary": theme.accentPrimary,
    "--accent-secondary": theme.accentSecondary,
    "--text-main": theme.textMain,
    "--text-muted": theme.textMuted,
  };
}
