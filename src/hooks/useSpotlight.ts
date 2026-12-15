"use client";

import { useCallback, type PointerEvent } from "react";

/**
 * Writes the pointer position (relative to the element) into `--mx` / `--my`.
 * CSS does the rest: radial spotlights and border illumination are pure
 * gradients reading those two variables, so there is no React re-render.
 */
export function useSpotlight<T extends HTMLElement>() {
  return useCallback((event: PointerEvent<T>) => {
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    el.style.setProperty("--my", `${event.clientY - rect.top}px`);
  }, []);
}
