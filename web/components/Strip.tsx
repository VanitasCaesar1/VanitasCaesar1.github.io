"use client";
import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A row that runs off the window. A finger or a trackpad moves it already; here a mouse can pull it along too. */
export function Strip({ children }: { children: ReactNode }) {
  const pull = useRef<{ x: number; left: number; at: number; speed: number; on: boolean } | null>(null), pulled = useRef(false);

  // On paper the whole row is there, and so are the pictures further down that nobody has scrolled to yet
  useEffect(() => {
    const all = () => document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((i) => { i.loading = "eager"; });
    addEventListener("beforeprint", all);
    return () => removeEventListener("beforeprint", all);
  }, []);

  const move = (e: PointerEvent<HTMLUListElement>) => {
    const p = pull.current, el = e.currentTarget;
    if (!p) return;
    if (!e.buttons) { drop(e); return; } // let go where the page could not see it, over a menu for one
    if (!p.on) {
      if (Math.abs(e.clientX - p.x) < 6) return; // still a click
      p.on = pulled.current = true;
      el.setPointerCapture(e.pointerId);
      el.toggleAttribute("data-pulled", true);
    }
    const to = p.left - (e.clientX - p.x), dt = Math.max(1, e.timeStamp - p.at);
    p.speed = p.speed * 0.6 + ((to - el.scrollLeft) / dt) * 0.4;
    p.at = e.timeStamp;
    el.scrollLeft = to;
  };
  const drop = (e: PointerEvent<HTMLUListElement>) => {
    const p = pull.current, el = e.currentTarget;
    pull.current = null;
    if (!p?.on) return;
    el.toggleAttribute("data-pulled", false);
    if (e.timeStamp - p.at < 80 && !calm()) el.scrollBy({ left: Math.max(-900, Math.min(900, p.speed * 260)), behavior: "smooth" }); // let go while moving, it runs on a little
  };
  return (
    <ul
      className="strip"
      onPointerDown={(e) => { pulled.current = false; if (e.pointerType === "mouse" && !e.button && !e.ctrlKey) pull.current = { x: e.clientX, left: e.currentTarget.scrollLeft, at: e.timeStamp, speed: 0, on: false }; }}
      onPointerMove={move} onPointerUp={drop} onPointerCancel={drop} onPointerLeave={(e) => { if (!pull.current?.on) drop(e); }}
      onClickCapture={(e) => { if (pulled.current && e.detail) { e.preventDefault(); e.stopPropagation(); } }} // that was a pull, not a click
      onDragStart={(e) => e.preventDefault()}
      onFocus={({ target }) => { if (target.matches(":focus-visible")) requestAnimationFrame(() => target.scrollIntoView({ block: "nearest", inline: "center", behavior: calm() ? "instant" : "smooth" })); }} // after the browser's own scrolling, which would stop this
    >
      {children}
    </ul>
  );
}
