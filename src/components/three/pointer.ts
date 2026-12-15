/**
 * Window-level pointer tracker shared by the WebGL layers.
 * Kept outside React state so moving the mouse never triggers a re-render;
 * the render loop reads it every frame.
 */
export interface PointerState {
  /** -1 (left) .. 1 (right) */
  x: number;
  /** -1 (bottom) .. 1 (top) */
  y: number;
  /** true while the cursor moved recently */
  active: boolean;
}

export function createPointerState(): PointerState {
  return { x: 0, y: 0, active: false };
}

/** Starts writing window pointer moves into `state`. Returns a disposer. */
export function trackPointer(state: PointerState): () => void {
  let idle: ReturnType<typeof setTimeout> | null = null;

  const onMove = (e: PointerEvent) => {
    state.x = (e.clientX / window.innerWidth) * 2 - 1;
    state.y = -((e.clientY / window.innerHeight) * 2 - 1);
    state.active = true;
    if (idle) clearTimeout(idle);
    idle = setTimeout(() => {
      state.active = false;
    }, 900);
  };

  window.addEventListener("pointermove", onMove, { passive: true });
  return () => {
    window.removeEventListener("pointermove", onMove);
    if (idle) clearTimeout(idle);
  };
}
