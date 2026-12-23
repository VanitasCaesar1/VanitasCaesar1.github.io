"use client";
import { Dialog } from "radix-ui";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject } from "react";
import { thing } from "@/lib/content";
import { order, places } from "@/lib/table/layout";
import type { Stage } from "@/lib/table/stage";
import { Shot } from "../Shot";
import type { Pull } from "./Table";
import { Tricks } from "./Tricks";

type Props = {
  id: string | null; live: boolean; here: string[]; stage: RefObject<Stage | null>; picked: string[];
  pick: (id: string) => void; take: () => Pull | null; putBack: () => void; forget: () => void; badUpdate: () => void;
};

const beside = (id: string, by: number) => thing(order[(order.indexOf(id) + by + order.length) % order.length])!;

/** An object in your hand, and what there is to say about it. */
export function Held({ id, live, here, stage, picked, pick, take, putBack, forget, badUpdate }: Props) {
  const [last, setLast] = useState(id);
  if (id && id !== last) setLast(id); // keeps its words on screen while they fade out
  const scroller = useRef<HTMLDivElement>(null), pull = useRef<{ x: number; y: number } | null>(null);
  const t = last && thing(last), solid = live && !!last && here.includes(last); // until its 3D version is here, its picture is

  useLayoutEffect(() => {
    if (id) scroller.current?.scrollTo({ top: 0, behavior: "instant" });
  }, [id]);
  useEffect(() => { if (!id && live) stage.current?.putBack(); }, [id, live, stage]);

  return (
    <Dialog.Root open={!!id} onOpenChange={(open) => { if (!open) putBack(); }}>
      <Dialog.Portal>
        {!solid && <Dialog.Overlay className="veil" />}
        <Dialog.Content
          ref={scroller} className="held" aria-describedby={undefined} onScroll={(e) => { e.currentTarget.toggleAttribute("data-scrolled", e.currentTarget.scrollTop > 4); stage.current?.wake(); }}
          // On a phone, pulling the page down from its top puts the object back, as it would close a sheet
          onTouchStart={(e) => { const f = e.touches[0]; pull.current = e.touches.length === 1 && e.currentTarget.scrollTop <= 0 && !(e.target as Element).closest(".held-tricks :is(button, input)") ? { x: f.clientX, y: f.clientY } : null; }}
          onTouchEnd={(e) => { const from = pull.current, f = e.changedTouches[0], down = from ? f.clientY - from.y : 0; pull.current = null; if (from && e.currentTarget.scrollTop <= 0 && down > 120 && down > 2 * Math.abs(f.clientX - from.x)) putBack(); }}
          onOpenAutoFocus={(e) => { e.preventDefault(); scroller.current?.focus({ preventScroll: true }); }}
          onCloseAutoFocus={(e) => { e.preventDefault(); document.getElementById(`thing-${last}`)?.focus({ preventScroll: true }); }}
          onInteractOutside={(e) => e.preventDefault()} // it fills the window, so this is a press on the table while the words fade out: that press is for the table
        >
          {t && (
            <>
              <Dialog.Close className="key held-back" onPointerEnter={() => stage.current?.home(true)} onPointerLeave={() => stage.current?.home(false)} onFocus={() => stage.current?.home(true)} onBlur={() => stage.current?.home(false)}>Put it back</Dialog.Close>
              <Hand id={t.id} held={!!id} object={t.object} live={solid} stage={stage} take={take} putBack={putBack} turning={() => { pull.current = null; }}>
                <Tricks key={t.id} id={t.id} stage={stage} picked={picked} forget={forget} badUpdate={badUpdate} />
              </Hand>
              <article key={t.id} className="held-words">
                <Dialog.Title className="text-title">{t.name}</Dialog.Title>
                <p className="mt-3 text-lead">{t.about}</p>
                {t.links.length > 0 && <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2">{t.links.map((l) => <a key={l.href} href={l.href} className="link">{l.label}</a>)}</p>}
                {t.shots?.slice(0, 1).map((s) => <Shot key={s.src} {...s} className="mt-6 lg:mt-8" eager />)}
                <ul className="mt-8 space-y-4">
                  {t.points.map((x) => <li key={x.text}>{x.lead && <b className="font-semibold">{x.lead} </b>}{x.text}</li>)}
                </ul>
                {t.stack && <p className="mt-6 text-small text-soft">Built with {t.stack.slice(0, -1).join(", ")}{t.stack.length > 1 && " and "}{t.stack.at(-1)}.</p>}
                {t.shots && t.shots.length > 1 && <div className="shots mt-9">{t.shots.slice(1).map((s) => <Shot key={s.src} {...s} />)}</div>}
                {t.caption && <p className="mt-4 text-small text-soft">{t.caption}</p>}
                <nav className="mt-14 flex justify-between gap-6 border-t border-line pt-5 text-small" aria-label="Other objects">
                  {([["Before it", -1], ["After it", 1]] as const).map(([what, by]) => (
                    <button key={what} type="button" className={`group cursor-pointer py-2 text-soft ${by > 0 ? "text-right" : "text-left"}`} onClick={() => pick(beside(t.id, by).id)}>
                      {what}<span className="block text-body font-semibold text-ink transition-colors duration-(--fast) group-hover:text-purple">{beside(t.id, by).label ?? beside(t.id, by).name}</span>
                    </button>
                  ))}
                </nav>
              </article>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

type HandProps = { id: string; held: boolean; object: string; live: boolean; stage: RefObject<Stage | null>; take: () => Pull | null; putBack: () => void; turning: () => void; children: ReactNode };

const MISS = 24; // a press this close to a control or to the object was meant for it, and does not put the object back
const nearly = ({ clientX: x, clientY: y }: { clientX: number; clientY: number }, r?: { left: number; right: number; top: number; bottom: number }) => !!r && x > r.left - MISS && x < r.right + MISS && y > r.top - MISS && y < r.bottom + MISS;

/** Where the object floats. Drag it to turn it; a tap beside it puts it down. */
function Hand({ id, held, object, live, stage, take, putBack, turning, children }: HandProps) {
  const area = useRef<HTMLDivElement>(null), tricks = useRef<HTMLDivElement>(null), waited = useRef<string>(undefined);
  const drag = useRef<{ by: number; x: number; y: number; at: number; vx: number; vy: number; moved: number; on: boolean; typed?: boolean; from?: { x: number; y: number } } | null>(null); // `by`: which finger
  const [turned, setTurned] = useState(false);

  useEffect(() => {
    const by = take();
    if (!held) return;
    if (live) {
      const s = stage.current, el = area.current!;
      s?.pick(id, el, waited.current === id);
      if (by) { // it was pulled off the table: the same pull turns it now
        el.parentElement!.setPointerCapture(by.pointer);
        drag.current = { by: by.pointer, x: by.x, y: by.y, at: performance.now(), vx: 0, vy: 0, moved: MISS, on: true };
        s?.grab();
      }
    }
    waited.current = live ? undefined : id;
  }, [id, held, live, stage, take]);

  // A phone's keyboard pushes the page up. The object moves into what is left in sight, so you can watch it while you type.
  useEffect(() => {
    const seen = window.visualViewport, box = area.current;
    if (!held || !seen || !box) return;
    let until = 0, raf = 0;
    const follow = () => { stage.current?.wake(); raf = performance.now() < until ? requestAnimationFrame(follow) : 0; };
    const settle = () => {
      const typing = document.activeElement instanceof HTMLInputElement && seen.scale < 1.05; // zooming in with two fingers moves it too
      const tall = box.offsetHeight, lost = typing ? Math.max(0, seen.offsetTop - box.offsetTop) : 0;
      box.style.scale = lost ? `1 ${Math.max(120, tall - lost) / tall}` : "";
      until = performance.now() + 450;
      if (!raf) follow();
    };
    seen.addEventListener("resize", settle);
    seen.addEventListener("scroll", settle);
    return () => { cancelAnimationFrame(raf); seen.removeEventListener("resize", settle); seen.removeEventListener("scroll", settle); box.style.scale = ""; };
  }, [held, stage]);

  const control = (e: { target: EventTarget }) => !!(e.target as Element).closest("button, input, label, a");
  const down = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.button || e.ctrlKey || control(e) || (drag.current && !e.isPrimary)) return; // on a Mac, Control makes it a right click
    const typed = e.pointerType !== "mouse" && document.activeElement instanceof HTMLInputElement; // this tap puts the keyboard away, and does nothing else
    e.currentTarget.toggleAttribute("data-pressed", true); // after typing in a field, browsers would show this focus as if it came from the keyboard
    e.currentTarget.focus({ preventScroll: true });
    const on = !!stage.current?.hit(e.clientX, e.clientY);
    drag.current = { by: e.pointerId, x: e.clientX, y: e.clientY, at: e.timeStamp, vx: 0, vy: 0, moved: 0, on, typed, from: e.pointerType === "mouse" ? undefined : { x: e.clientX, y: e.clientY } };
    if (on) { e.currentTarget.setPointerCapture(e.pointerId); stage.current?.grab(); }
  };
  const move = (e: ReactPointerEvent<HTMLElement>) => {
    const box = area.current!.getBoundingClientRect(), d = drag.current;
    stage.current?.gaze(Math.max(-1, Math.min(1, (e.clientX - box.left - box.width / 2) / (box.width / 2))), Math.max(-1, Math.min(1, -(e.clientY - box.top - box.height / 2) / (box.height / 2))));
    e.currentTarget.style.cursor = d?.on ? "grabbing" : stage.current?.hit(e.clientX, e.clientY) ? "grab" : "";
    if (d?.by !== e.pointerId) return;
    if (e.pointerType === "mouse" && !e.buttons) { up(e); return; } // let go where the page could not see it, over a menu for one
    const dx = e.clientX - d.x, dy = e.clientY - d.y, dt = Math.max(1, e.timeStamp - d.at);
    d.moved += Math.abs(dx) + Math.abs(dy);
    if (d.from && d.on) { // a finger that sets off up or down is scrolling, not turning
      if (d.moved < 8) return;
      if (Math.abs(e.clientY - d.from.y) > Math.abs(e.clientX - d.from.x)) { drag.current = null; stage.current?.release(0, 0); return; }
      d.from = undefined;
      turning();
    }
    if (d.on) stage.current?.turn(dx, dy);
    if (d.moved > 40 && d.on && !turned) setTurned(true);
    Object.assign(d, { x: e.clientX, y: e.clientY, at: e.timeStamp, vx: d.vx * 0.6 + (dx / dt) * 400, vy: d.vy * 0.6 + (dy / dt) * 400 });
  };
  const up = (e: ReactPointerEvent<HTMLElement>) => {
    const d = drag.current, tapped = d && d.moved < 6 && e.type === "pointerup";
    if (d?.by !== e.pointerId) return;
    drag.current = null;
    if (d.on) {
      e.currentTarget.style.cursor = "grab";
      const still = e.timeStamp - d.at > 90 || (tapped && stage.current?.tap(e.clientX, e.clientY));
      stage.current?.release(still ? 0 : d.vx, still ? 0 : d.vy);
    } else if (tapped && !d.typed && ![stage.current?.where(), ...[...tricks.current!.children].map((n) => n.getBoundingClientRect())].some((r) => nearly(e, r))) putBack();
  };
  const step: Record<string, [number, number]> = { ArrowLeft: [-40, 0], ArrowRight: [40, 0], ArrowUp: [0, -40], ArrowDown: [0, 40] };

  return (
    <div
      className="held-area" tabIndex={live ? 0 : undefined} role="group" aria-label={live ? `${object}. Drag it, or use the arrow keys, to turn it.` : object}
      onMouseDown={(e) => { if (!control(e)) e.preventDefault(); }} // or a drag that leaves the window would mark every word on the page
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      onBlur={(e) => { if (e.target === e.currentTarget) e.currentTarget.toggleAttribute("data-pressed", false); }}
      onKeyDown={(e) => { e.currentTarget.toggleAttribute("data-pressed", false); const by = step[e.key]; if (by && e.target === e.currentTarget) { e.preventDefault(); stage.current?.turn(...by); setTurned(true); } }}
    >
      <div ref={area} className="held-object" style={{ "--under": `${places[id].under ?? 6}rem` } as CSSProperties}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a plain file, for when there is no 3D */}
        {!live && <img src={`/table/${id}.webp`} alt="" className="absolute inset-0 m-auto max-h-[84%] max-w-[84%]" />}
      </div>
      <div ref={tricks} className="held-tricks">
        {live && children}
        {live && (
          <p className="hint text-small text-soft" data-done={turned ? "" : undefined}>
            <span className="with-pointer">{id === "persona" && <span key="look" className="at-a-desk">It looks where you point. </span>}<span key="turn">Drag it to turn it.</span></span>
            <span className="with-keys">The arrow keys turn it.</span>
          </p>
        )}
      </div>
    </div>
  );
}
