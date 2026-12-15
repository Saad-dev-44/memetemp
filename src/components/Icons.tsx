import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function base({ size = 20, ...rest }: IconProps) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "square" as const,
    strokeLinejoin: "miter" as const,
    "aria-hidden": true,
    focusable: false,
    ...rest,
  };
}

export function IconX(props: IconProps) {
  return (
    <svg {...base(props)} stroke="none" fill="currentColor">
      <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.78L17.75 3Zm-1.08 16.17h1.7L7.4 4.74H5.58l11.09 14.43Z" />
    </svg>
  );
}

export function IconTelegram(props: IconProps) {
  return (
    <svg {...base(props)} stroke="none" fill="currentColor">
      <path d="M21.94 4.3 18.9 19.07c-.23 1.03-.84 1.29-1.7.8l-4.7-3.47-2.27 2.18c-.25.25-.46.46-.94.46l.34-4.78 8.7-7.86c.38-.34-.08-.53-.59-.19L7.0 13.0l-4.63-1.45c-1-.31-1.02-1 .21-1.49L20.66 3.1c.84-.31 1.57.19 1.28 1.2Z" />
    </svg>
  );
}

export function IconChart(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M3 3v18h18" />
      <path d="M7 15l4-5 3 3 5-7" />
      <path d="M16 6h3v3" />
    </svg>
  );
}

export function IconBolt(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
    </svg>
  );
}

export function IconCopy(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M8 8h12v12H8z" />
      <path d="M16 8V4H4v12h4" />
    </svg>
  );
}

export function IconCheck(props: IconProps) {
  return (
    <svg {...base(props)} strokeWidth={2.2}>
      <path d="m4 12.5 5 5L20 6.5" />
    </svg>
  );
}

export function IconArrow(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M5 19 19 5" />
      <path d="M8 5h11v11" />
    </svg>
  );
}

export function IconDownload(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M4 20h16" />
    </svg>
  );
}

export function IconDice(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 4h16v16H4z" />
      <circle cx="8.5" cy="8.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="15.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

/* ---- How-to-buy step glyphs (larger, more detailed) ---- */

export function IconWallet(props: IconProps) {
  return (
    <svg {...base({ size: 40, ...props })} viewBox="0 0 48 48" strokeWidth={1.5}>
      <path d="M6 14h32l4 4v22H6z" />
      <path d="M6 14 30 6l3 8" />
      <path d="M32 24h10v10H32z" />
      <circle cx="36" cy="29" r="1.6" fill="currentColor" stroke="none" />
      <path d="M10 36h12" strokeOpacity="0.5" />
    </svg>
  );
}

export function IconSol(props: IconProps) {
  return (
    <svg {...base({ size: 40, ...props })} viewBox="0 0 48 48" strokeWidth={1.5}>
      <path d="M12 12h28l-4 5H8z" />
      <path d="M8 21.5h28l4 5H12z" />
      <path d="M12 31h28l-4 5H8z" />
      <path d="M4 42h40" strokeOpacity="0.35" />
    </svg>
  );
}

export function IconSwap(props: IconProps) {
  return (
    <svg {...base({ size: 40, ...props })} viewBox="0 0 48 48" strokeWidth={1.5}>
      <path d="M8 16h30" />
      <path d="m31 9 7 7-7 7" />
      <path d="M40 32H10" />
      <path d="m17 25-7 7 7 7" />
      <circle cx="24" cy="24" r="2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconShadow(props: IconProps) {
  return (
    <svg {...base({ size: 40, ...props })} viewBox="0 0 48 48" strokeWidth={1.5}>
      <path d="M24 4 42 14v20L24 44 6 34V14z" />
      <path d="M8 24c5-7 11-10 16-10s11 3 16 10c-5 7-11 10-16 10S13 31 8 24Z" />
      <circle cx="24" cy="24" r="4.5" />
      <path d="M22 24h4" />
      <path d="M4 34 44 14" strokeOpacity="0.55" />
    </svg>
  );
}
