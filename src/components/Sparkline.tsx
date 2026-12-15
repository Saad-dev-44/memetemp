interface SparklineProps {
  seed: number;
  points?: number;
  trend?: number;
  className?: string;
  tone?: "primary" | "secondary";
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

/** Deterministic procedural sparkline (identical on server and client). */
export function Sparkline({ seed, points = 32, trend = 1, className, tone = "primary" }: SparklineProps) {
  const rand = mulberry32(seed);
  const values: number[] = [];
  let v = 50;
  for (let i = 0; i < points; i += 1) {
    v += (rand() - 0.5) * 14 + trend * 1.4;
    values.push(v);
  }
  const min = Math.min(...values);
  const max = Math.max(...values);
  const W = 200;
  const H = 48;
  const coords = values.map((val, i) => {
    const x = (i / (points - 1)) * W;
    const y = H - 4 - ((val - min) / (max - min || 1)) * (H - 8);
    return [x, y] as const;
  });
  const line = coords.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = `${line} L${W} ${H} L0 ${H} Z`;
  const color = tone === "primary" ? "var(--accent-primary)" : "var(--accent-secondary)";
  const gid = `spark-${seed}`;

  return (
    <svg className={className} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden focusable="false">
      <defs>
        <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.28" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gid})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
