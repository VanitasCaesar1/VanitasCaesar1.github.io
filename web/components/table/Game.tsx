"use client";
import { useEffect, useRef, useState, type RefObject } from "react";
import { beep } from "@/lib/table/sound";
import type { Stage } from "@/lib/table/stage";
import { useTap } from "./Tricks";

const PADS = ["X", "Y", "A", "B"] as const;
type Pad = (typeof PADS)[number];
const isPad = (s: string): s is Pad => (PADS as readonly string[]).includes(s);
const BEST = "arcade-best";
const kept = () => { try { return Number(localStorage.getItem(BEST)) || 0; } catch { return 0; } };

type Turn = "off" | "watch" | "yours" | "over";

/** A game on the controller: it plays a few buttons, you play them back, and each time there is one more. */
export function Game({ stage }: { stage: RefObject<Stage | null> }) {
  const [turn, setTurn] = useState<Turn>("off"), [long, setLong] = useState(0), [best, setBest] = useState(0), [asked, setAsked] = useState("");
  const row = useRef<Pad[]>([]), at = useRef(0), now = useRef<Turn>("off"), timers = useRef(new Set<number>());

  const later = (seconds: number, then: () => void) => { const t = window.setTimeout(() => { timers.current.delete(t); then(); }, seconds * 1000); timers.current.add(t); };
  const go = (t: Turn) => { now.current = t; setTurn(t); };
  const push = (name: string, seconds: number) => {
    stage.current?.set("arcade", name, 1);
    later(seconds, () => stage.current?.set("arcade", name, 0));
  };
  useEffect(() => { const all = timers.current, s = stage; return () => { all.forEach(clearTimeout); for (const p of [...PADS, "start"]) s.current?.set("arcade", p, 0); }; }, [stage]);

  /** One more on the end, then play the whole row. It gets quicker as it gets longer. */
  const show = () => {
    row.current.push(PADS[Math.floor(Math.random() * 4)]);
    at.current = 0;
    const n = row.current.length, step = Math.max(0.3, 0.62 - n * 0.03);
    setLong(n);
    setAsked("");
    go("watch");
    row.current.forEach((p, i) => later(0.55 + i * step, () => { push(p, step * 0.62); beep(p, step * 0.62); }));
    later(0.5 + n * step, () => { setAsked(row.current.join(", ")); go("yours"); });
  };
  const start = () => {
    timers.current.forEach(clearTimeout);
    timers.current.clear();
    for (const p of PADS) stage.current?.set("arcade", p, 0);
    stage.current?.face();
    push("start", 0.16);
    row.current = [];
    setBest(kept());
    show();
  };
  const press = (p: Pad) => {
    const mine = now.current === "yours", right = !mine || p === row.current[at.current];
    if (right) push(p, 0.17);
    if (!mine) { if (now.current !== "watch") beep(p, 0.2); return; }
    if (!right) {
      const score = row.current.length - 1, top = Math.max(score, kept());
      beep("wrong", 0.7);
      for (const all of PADS) push(all, 0.6);
      try { localStorage.setItem(BEST, String(top)); } catch {} // private windows may refuse
      setLong(score);
      setBest(top);
      go("over");
      return;
    }
    beep(p, 0.2);
    if (++at.current === row.current.length) { go("watch"); later(0.45, show); }
  };

  const tapped = (part: string) => { if (isPad(part)) press(part); else if (part === "start") start(); };
  useTap(stage, tapped);
  const typed = useRef(tapped);
  useEffect(() => { typed.current = tapped; });
  useEffect(() => {
    const down = (e: KeyboardEvent) => { if (!e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey && isPad(e.key.toUpperCase())) typed.current(e.key.toUpperCase()); };
    addEventListener("keydown", down);
    return () => removeEventListener("keydown", down);
  }, []);

  const says = {
    off: "It plays, you play it back.",
    watch: `Watch: ${long}`,
    yours: "Your turn, on the pad’s own buttons.",
    over: long ? `You kept up for ${long}.${best > long ? ` Your best is ${best}.` : ""}` : "Not that one.",
  }[turn];
  return (
    <>
      <p className="text-small text-soft tabular-nums" role="status">
        <span>{says}</span>
        {turn === "yours" && <><span className="at-a-desk"> The X, Y, A and B keys work too.</span><span className="sr-only">{` It played ${asked}.`}</span></>}
      </p>
      {(turn === "off" || turn === "over") && <button type="button" className="key" onClick={start}>{turn === "off" ? "Press start" : "Play again"}</button>}
      {/* The same four for a keyboard's Tab key and for screen readers. They come into sight when one of them has the focus. */}
      <span className="sr-only focus-within:not-sr-only focus-within:flex focus-within:gap-3">{PADS.map((p) => <button key={p} type="button" className="key" onClick={() => press(p)}>{p}</button>)}</span>
    </>
  );
}
