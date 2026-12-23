import { useEffect } from "react";

const SOON = 450, CLOSE = 24; // milliseconds and pixels between two presses that were meant as one

/**
 * People double-click out of habit, and here the first press changes what lies under the pointer: the second one would put
 * back what was just picked up, or press a link that was just uncovered. So a second press right after the first, at the same
 * place, only counts if it lands on the same thing.
 */
export function useOnePress() {
  useEffect(() => {
    let last = { at: -Infinity, x: 0, y: 0, on: null as Element | null }, extra = false;
    const down = (e: PointerEvent) => {
      const target = e.target as Element, on = target.closest("a, button, label") ?? target;
      extra = on !== last.on && e.timeStamp - last.at < SOON && Math.hypot(e.clientX - last.x, e.clientY - last.y) < CLOSE;
      last = { at: e.timeStamp, x: e.clientX, y: e.clientY, on: extra ? last.on : on };
      if (extra) stop(e);
    };
    const click = (e: MouseEvent) => { if (extra && e.detail) stop(e); }; // a click from the keyboard has no detail
    const stop = (e: Event) => { e.preventDefault(); e.stopImmediatePropagation(); };
    addEventListener("pointerdown", down, true);
    addEventListener("click", click, true);
    return () => { removeEventListener("pointerdown", down, true); removeEventListener("click", click, true); };
  }, []);
}
