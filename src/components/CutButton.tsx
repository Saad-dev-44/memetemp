"use client";

import { forwardRef, useImperativeHandle, useRef, type MouseEventHandler, type ReactNode, type Ref } from "react";
import { useMagnetic } from "@/hooks/useMagnetic";
import styles from "./CutButton.module.css";

interface CutButtonProps {
  children: ReactNode;
  href?: string;
  onClick?: MouseEventHandler<HTMLElement>;
  variant?: "primary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  icon?: ReactNode;
  magnetic?: boolean;
  external?: boolean;
  className?: string;
  ariaLabel?: string;
  type?: "button" | "submit";
}

/** High-contrast CTA with a katana corner cut, sheen sweep and optional magnetism. */
export const CutButton = forwardRef<HTMLElement, CutButtonProps>(function CutButton(
  {
    children,
    href,
    onClick,
    variant = "primary",
    size = "md",
    icon,
    magnetic = false,
    external = true,
    className,
    ariaLabel,
    type = "button",
  },
  forwarded,
) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const innerRef = useRef<HTMLElement>(null);
  useImperativeHandle(forwarded, () => innerRef.current as HTMLElement);
  useMagnetic(wrapRef, 0.28, magnetic);

  const cls = `${styles.btn} ${className ?? ""}`;
  const content = (
    <>
      <span className={styles.sheen} aria-hidden />
      <span className={styles.label}>{children}</span>
      {icon ? (
        <span className={styles.icon} aria-hidden>
          {icon}
        </span>
      ) : null}
    </>
  );

  return (
    <span ref={wrapRef} className={styles.wrap} data-variant={variant} data-size={size}>
      {href ? (
        <a
          ref={innerRef as Ref<HTMLAnchorElement>}
          className={cls}
          href={href}
          onClick={onClick}
          aria-label={ariaLabel}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {content}
        </a>
      ) : (
        <button
          ref={innerRef as Ref<HTMLButtonElement>}
          className={cls}
          type={type}
          onClick={onClick}
          aria-label={ariaLabel}
        >
          {content}
        </button>
      )}
    </span>
  );
});
