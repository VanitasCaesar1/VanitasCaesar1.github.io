"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { thing } from "@/lib/content";
import { indent, order, places, shapes } from "@/lib/table/layout";
import { memory } from "@/lib/table/memory";
import { LABEL, label } from "@/lib/table/prints";
import type { Stage } from "@/lib/table/stage";
import { Held } from "./Held";
import { useOnePress } from "./press";

const known = (hash: string) => order.find((id) => hash === `#${id}`) ?? null;
const bare = () => location.pathname + location.search;
/** Where the mouse took hold of an object that is being pulled off the table. */
export type Pull = { pointer: number; x: number; y: number };

/** The table: a page of links with a picture each, and over it the same objects in live 3D. */
export function Table({ children }: { children: ReactNode }) {
  const table = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), stage = useRef<Stage | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [live, setLive] = useState(false);
  const [here, setHere] = useState<string[]>([]); // whose 3D version has arrived
  const picked = useSyncExternalStore(memory.listen, memory.all, memory.none);
  const [update, setUpdate] = useState(0); // how far Torq's bad update has got
  const [bad, setBad] = useState(2); // its last number: a version that failed is never sent again
  useOnePress();

  // ── The 3D version, once the page itself is up ──
  useEffect(() => {
    const el = table.current!, surface = canvas.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, touch = matchMedia("(pointer: coarse)").matches;
    const thrifty = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    let gone = false, made: Stage | undefined;
    if (thrifty) return;

    // The page's own shadows follow the same sun. Only what is on screen is told: each change makes the browser style it again.
    let sun = ["1.1", "1.2"];
    const lit = new Set<Element>(), shine = (n: Element) => { const { style } = n as HTMLElement; style.setProperty("--sx", sun[0]); style.setProperty("--sy", sun[1]); };
    const seen = new IntersectionObserver((list) => list.forEach(({ target, isIntersecting }) => { if (isIntersecting) { lit.add(target); shine(target); } else lit.delete(target); }), { rootMargin: "80px" });
    document.querySelectorAll(".print, .card, .key").forEach((n) => seen.observe(n));

    const byScroll = () => { const p = Math.min(1, scrollY / Math.max(1, el.offsetHeight - innerHeight * 0.4)); made?.point(-0.75 + p * 1.5, 0.3 - p * 0.5); };
    const byPointer = (e: PointerEvent) => { if (e.pointerType === "mouse") made?.point((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2); };

    const code = () => Promise.all([import("@/lib/table/stage"), import("@/lib/table/rigs")]);
    const start = async () => {
      // What is on screen comes first. Four files at a time, or none of them would be whole until all of them nearly are.
      const near = order.filter((id) => { const { top, bottom } = el.querySelector(`[data-id="${id}"]`)!.getBoundingClientRect(); return bottom > 0 && top < innerHeight; }), rest = order.filter((id) => !near.includes(id));
      const files = new Map<string, Promise<ArrayBuffer>>();
      const lanes = Array.from({ length: 4 }, () => Promise.resolve());
      const file = (id: string, turn = Promise.resolve()) => {
        const asked = files.get(id) ?? turn.then(() => (gone ? Promise.reject() : fetch(`/table/${id}.glb`))).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)));
        files.set(id, asked);
        asked.catch(() => files.delete(id)); // so that it can be asked for again
        return asked;
      };
      [...near, ...rest].forEach((id, i) => { lanes[i % 4] = file(id, lanes[i % 4]).then(() => {}, () => {}); });
      const [{ Stage }, { rigs }] = await code();
      if (gone) return;
      const gl = surface.getContext("webgl2", { antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
      if (!gl) return;
      const mine = (made = new Stage({
        table: el, canvas: surface, calm, budget: touch ? 5e6 : devicePixelRatio > 1.5 ? 11e6 : 7e6, texels: touch ? 6e6 : 12e6,
        onShown: (id) => el.querySelector<HTMLElement>(`[data-id="${id}"]`)?.setAttribute("data-live", ""),
        onSun: (x, y) => { sun = [x.toFixed(3), y.toFixed(3)]; lit.forEach(shine); document.querySelectorAll(".held, .slip").forEach(shine); },
        onLost: () => { mine.dispose(); made = undefined; stage.current = null; surface.style.display = "none"; el.querySelectorAll("[data-live]").forEach((n) => n.removeAttribute("data-live")); setLive(false); setHere([]); },
      }));
      stage.current = mine;
      if (process.env.NODE_ENV === "development") Object.assign(window, { stage: mine }); // for scripts/shoot-table.mjs
      const spec = (id: string) => {
        const slot = el.querySelector<HTMLElement>(`[data-id="${id}"] .slot`)!, { patch } = shapes[id], { tilt, pose, room, leave } = places[id], base = `/table/${id}`;
        return { id, slot, src: () => file(id), close: `${base}-hand.glb`, contact: `${base}-shade.webp`, patch, tilt, pose, room, leave, rig: rigs[id]?.(), look: id === "persona", ...(id === "me" && { picture: "/table/portrait-small.webp", closePicture: "/table/portrait.webp" }) };
      };
      const over = () => gone || made !== mine; // the page was left, or the graphics were taken away: whatever is still loading is for nobody
      const missing: string[] = [];
      const fetchOne = async (id: string) => { try { await mine.add(spec(id)); } catch { missing.push(id); return; } if (!over()) setHere((all) => [...all, id]); };
      // What is on screen is unpacked all together; then the rest, two at a time, so that the page goes on scrolling
      await Promise.allSettled(near.map(fetchOne));
      if (over()) return;
      setLive(true);
      mine.rise();
      if (touch) { byScroll(); addEventListener("scroll", byScroll, { passive: true }); } else addEventListener("pointermove", byPointer, { passive: true });
      const more = async () => { while (rest.length && !over()) await Promise.allSettled(rest.splice(0, 2).map(fetchOne)); };
      await more();
      // What did not arrive keeps its picture, and is asked for again: the connection may have dropped, or the page been left half way
      for (let pause = 2000; missing.length && pause < 20000 && !over(); pause *= 2) {
        await new Promise((done) => setTimeout(done, pause));
        rest.push(...missing.splice(0));
        await more();
      }
    };
    const begin = () => { surface.style.display = ""; void start().catch(() => {}); };
    surface.addEventListener("webglcontextrestored", begin); // a phone may take the graphics away while the page is out of sight, and give them back
    // The objects on screen have their sharp picture before any 3D is fetched, which is larger and would hold the pictures up. The others are blurred until they are scrolled to, or their 3D is here.
    const pictures = [...el.querySelectorAll<HTMLImageElement>(".still")];
    const there = (i: HTMLImageElement) => i.complete || new Promise((done) => { i.addEventListener("load", done, { once: true }); i.addEventListener("error", done, { once: true }); });
    const seconds = (n: number) => new Promise((done) => setTimeout(done, n * 1000));
    void code().catch(() => {}); // meanwhile
    void (async () => {
      await Promise.race([Promise.all(pictures.filter((i) => i.loading === "eager" || i.getBoundingClientRect().top < innerHeight).map(there)), seconds(10)]); // one that hangs does not keep the 3D away
      if (gone) return;
      begin();
    })();
    return () => { gone = true; seen.disconnect(); surface.removeEventListener("webglcontextrestored", begin); removeEventListener("pointermove", byPointer); removeEventListener("scroll", byScroll); made?.dispose(); stage.current = null; };
  }, []);

  // ── Picking up and putting back. The address says what is in your hand, and Back puts it down. ──
  const hand = useRef<{ id: string; far: boolean } | null>(null); // `far`: its place may be out of sight, because it was not picked up from there
  const leaving = useRef(false), pulled = useRef<Pull | null>(null);
  useEffect(() => {
    const read = () => {
      const id = known(location.hash), was = hand.current;
      leaving.current = false;
      if (!id) {
        const place = was?.far && !location.hash ? document.getElementById(`thing-${was.id}`) : null, box = place?.getBoundingClientRect();
        if (box && (box.top < 0 || box.bottom > innerHeight)) place!.scrollIntoView({ block: "center", behavior: "instant" });
        setTimeout(() => { if (!known(location.hash)) history.scrollRestoration = "auto"; }); // not sooner, or the browser would now move the page back to where it was
      }
      hand.current = id ? { id, far: was ? was.id !== id : !!history.state?.held } : null;
      setOpen(id);
    };
    const root = document.documentElement, bar = () => { if (!root.querySelector("[data-held]")) root.style.setProperty("--bar", `${Math.max(0, innerWidth - root.clientWidth)}px`); }; // how much room the page's scroll bar takes, for when it is not there
    bar();
    read();
    addEventListener("resize", bar);
    addEventListener("popstate", read);
    addEventListener("hashchange", read);
    return () => { removeEventListener("resize", bar); removeEventListener("popstate", read); removeEventListener("hashchange", read); };
  }, []);
  const pick = useCallback((id: string, by?: Pull) => {
    pulled.current = by ?? null;
    memory.add(id);
    if (known(location.hash)) history.replaceState({ held: history.state?.held }, "", `#${id}`);
    else {
      // A section, from the menu: going back to it would send the page there. This has to be the browser's own replaceState:
      // Next's would leave an entry here that Next does not know as its own, and load the whole page again on the way back.
      if (location.hash) History.prototype.replaceState.call(history, null, "", bare());
      history.scrollRestoration = "manual"; // the page keeps its place by itself
      history.pushState({ held: true }, "", `#${id}`);
    }
    hand.current = { id, far: !!hand.current };
    setUpdate((n) => (n === 4 ? 0 : n)); // Torq is done by then, and its last word would lie over these
    setOpen(id);
  }, []);
  const take = useCallback(() => { const by = pulled.current; pulled.current = null; return by; }, []);
  const putBack = useCallback(() => {
    if (leaving.current) return; // going back takes a moment, and twice would leave the page
    if (history.state?.held) { leaving.current = true; history.back(); return; }
    hand.current = null; // the page was opened at this address, and starts at its top
    history.replaceState(null, "", bare());
    setOpen(null);
  }, []);

  // ── Torq's trick: a broken update reaches this page, and is gone again in five seconds ──
  const badUpdate = useCallback(() => { if (leaving.current || !hand.current) return; putBack(); setBad((n) => n + 1); setUpdate(1); }, [putBack]);
  useEffect(() => {
    if (!update) return;
    if (update === 1) stage.current?.paint("me", "label", ...LABEL, label); // my picture may land on its face
    if (update === 2) stage.current?.wreck(true);
    if (update === 4) stage.current?.wreck(false);
    const next = setTimeout(() => setUpdate(update === 4 ? 0 : update + 1), [0, 1100, 2100, 900, 6500][update]);
    return () => clearTimeout(next);
  }, [update]);
  useEffect(() => () => stage.current?.wreck(false), []);

  const touchOn = (id: string | null, how: "near" | "press") => () => stage.current?.[how](id);
  return (
    <div ref={table} className="tabletop" id="table" data-held={open ? "" : undefined} data-broken={update === 2 || update === 3 ? "" : undefined}>
      <div className="things">
        <div className="intro">
          <One id="me" pick={pick} drop={take} on={touchOn} eager />
          <div className="words">{children}</div>
        </div>
        {order.filter((id) => id !== "me").map((id, i) => <One key={id} id={id} pick={pick} drop={take} on={touchOn} eager={i < 3} />)}
      </div>
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 z-2" />
      <Held id={open} live={live} here={here} stage={stage} picked={picked} pick={pick} take={take} putBack={putBack} forget={memory.clear} badUpdate={badUpdate} />
      <div role="status">
        {update > 0 && !open && (
          <p className="slip slip-update">
            {["", `Torq is installing 0.6.${bad} on this page.`, `0.6.${bad} is live.`, `0.6.${bad} crashed, two seconds in.`, `Rolled back to 0.6.2. This page won’t try 0.6.${bad} again.`][update]}
          </p>
        )}
      </div>
    </div>
  );
}

type OneProps = { id: string; eager?: boolean; pick: (id: string, by?: Pull) => void; drop: () => void; on: (id: string | null, how: "near" | "press") => () => void };
function One({ id, eager, pick, drop, on }: OneProps) {
  const t = thing(id)!, p = places[id], s = shapes[id], from = useRef<Pull | null>(null);
  const still = s.still && { left: `${s.still[0] * 100}%`, top: `${s.still[1] * s.ratio * 100}%`, width: `${s.still[2] * 100}%` };
  const letGo = () => { from.current = null; drop(); on(null, "press")(); };
  return (
    <a
      id={`thing-${id}`} href={`#list-${id}`} data-id={id} data-wide={p.wide ? "" : undefined} className="thing"
      style={{ "--x": p.at[0], "--y": p.at[1], "--w": p.at[2], "--in": indent(p), "--cell": p.cell, "--ratio": s.ratio } as CSSProperties}
      onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); pick(id); }}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") on(id, "near")(); }} onPointerLeave={on(null, "near")} onFocus={on(id, "near")} onBlur={on(null, "near")}
      // Pulled with the mouse, it comes off the table and goes on turning in the hand
      draggable={false} onMouseDown={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        if (e.button || e.ctrlKey) return; // a menu opens, on a Mac with Control too, and the page never hears that the button was let go
        on(id, "press")();
        if (e.pointerType !== "mouse") return;
        from.current = { pointer: e.pointerId, x: e.clientX, y: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={({ clientX: x, clientY: y, buttons }) => {
        const at = from.current;
        if (!buttons) from.current = null; // let go where the page could not see it
        if (!at || !buttons || Math.hypot(x - at.x, y - at.y) < 7) return;
        from.current = null;
        pick(id, { ...at, x, y });
      }}
      onPointerUp={letGo} onPointerCancel={letGo}
    >
      <span className="slot">
        {/* eslint-disable-next-line @next/next/no-img-element -- part of the page itself, so something lies here from the first moment */}
        {still && s.blur && <img className="blur" src={s.blur} style={still} alt="" draggable={false} />}
        {/* eslint-disable-next-line @next/next/no-img-element -- a plain file that the 3D version covers */}
        {still && s.still && <img className="still" src={`/table/${id}.webp`} style={still} width={Math.round(s.still[2] * 600)} height={Math.round(s.still[3] * 600)} alt="" loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "low" : undefined} decoding="async" draggable={false} suppressHydrationWarning />}
      </span>
      <span className="label">
        <b><span>{t.label ?? t.name}</span></b> {t.line}
        <span className="sr-only">. {t.object}. Pick it up.</span>
      </span>
    </a>
  );
}
