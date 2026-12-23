"use client";
import { Fragment, useEffect, useEffectEvent, useRef, useState, type FormEvent, type RefObject } from "react";
import { thing } from "@/lib/content";
import { BOARD, LABEL, label, poster } from "@/lib/table/prints";
import { SYLLABLE, TALK, audio, babble, clack } from "@/lib/table/sound";
import type { Stage } from "@/lib/table/stage";
import { tune } from "@/lib/table/tune";
import { Game } from "./Game";

type Props = { stage: RefObject<Stage | null>; picked: string[]; forget: () => void; badUpdate: () => void };

/** What you can do with the object in your hand, besides turning it. */
export function Tricks({ id, ...p }: Props & { id: string }) {
  switch (id) {
    case "me": return <Picture {...p} />;
    case "borrro": return <Trigger {...p} />;
    case "treato": return <Toggle {...p} id={id} knob="open" on="Open it" off="Close it" sound={() => clack(audio(), undefined, 1.3)} />;
    case "torq": return <button type="button" className="key" onClick={p.badUpdate}>Ship a bad update</button>;
    case "lullaby": return <MusicBox {...p} />;
    case "narada": return <Telephone {...p} />;
    case "hoarding": return <Billboard {...p} />;
    case "tabcn": return <Toggle {...p} id={id} knob="shut" on="Close the fan" off="Open the fan" />;
    case "zvault": return <Toggle {...p} id={id} knob="open" on="Unlock it" off="Lock it" sound={clack} />;
    case "expo-hot-toast": return <Toast {...p} />;
    case "cyber": return <Elephant {...p} />;
    case "arcade": return <Game {...p} />;
    case "butterui": return <Butter {...p} />;
  }
  return null;
}

/** A tap on the object does what its button does. It is told which part was tapped. */
export function useTap(stage: RefObject<Stage | null>, act: (part: string) => void) {
  const tapped = useEffectEvent(act);
  useEffect(() => stage.current?.onTap((part) => tapped(part)), [stage]);
}

/** One key, two states, and a part of the object that goes along with it. */
function Toggle({ stage, id, knob, on, off, sound }: Props & { id: string; knob: string; on: string; off: string; sound?: () => void }) {
  const [set, setSet] = useState(false);
  useEffect(() => { const s = stage; return () => s.current?.set(id, knob, 0); }, [id, knob, stage]);
  const flip = () => { stage.current?.face(); stage.current?.set(id, knob, set ? 0 : 1); sound?.(); setSet(!set); };
  useTap(stage, flip);
  return <button type="button" className="key" onClick={flip}>{set ? off : on}</button>;
}

/** On the back of the picture is a year of work, painted when it is picked up. */
function Picture(p: Props) {
  const { stage } = p;
  useEffect(() => { stage.current?.paint("me", "label", ...LABEL, label); }, [stage]);
  return <Toggle {...p} id="me" knob="back" on="Turn it round" off="Turn it back" />;
}

function Trigger({ stage }: Props) {
  const pull = (on: number) => () => { if (on) audio(); stage.current?.set("borrro", "trigger", on); };
  useEffect(() => { const s = stage; return () => s.current?.set("borrro", "trigger", 0); }, [stage]); // let go when the drill is put back
  const letGo = useRef(0), burst = () => { pull(1)(); clearTimeout(letGo.current); letGo.current = window.setTimeout(pull(0), 650); };
  useTap(stage, burst);
  return (
    <button
      type="button" className="key touch-none select-none"
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); pull(1)(); }} onPointerUp={pull(0)} onPointerCancel={pull(0)} onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) pull(1)(); } }} onKeyUp={(e) => { e.preventDefault(); pull(0)(); }} onBlur={pull(0)}
      onClick={(e) => { if (!e.detail) burst(); }} // voice control and screen readers press it without a finger or a key to let go of
    >
      Hold the trigger
    </button>
  );
}

function MusicBox({ stage }: Props) {
  const [on, setOn] = useState(false);
  useEffect(() => () => tune.stop(), []);
  const turn = () => { if (on) tune.stop(); else tune.play(); setOn(!on); stage.current?.wake(); };
  useTap(stage, turn);
  return <button type="button" className="key" data-on={on ? "" : undefined} onClick={turn}>{on ? "Stop the music" : "Turn the crank"}</button>;
}

/** A phone's keyboard hides half of what is about to happen. */
const putKeyboardAway = () => { if (matchMedia("(pointer: coarse)").matches && document.activeElement instanceof HTMLInputElement) document.activeElement.blur(); };

const HELLO = "Hello, is anyone there?";
const JOINED = /[\u0600-\u08FF\u0900-\u0DFF\u0F00-\u109F\u1780-\u18AF\uFB50-\uFDFF\uFE70-\uFEFF]/; // Arabic, the scripts of India and their neighbours: letters that change with the ones beside them
/** A word in the pieces that come out one after another: letters as people count them, or the whole word where letters join. */
const cut = (word: string) => (JOINED.test(word) ? [word] : "Segmenter" in Intl ? Array.from(new Intl.Segmenter().segment(word), (s) => s.segment) : [...word]);
/** Which way it is read: as its first letter is. dir="auto" cannot tell, because every letter is a box of its own. */
const way = (words: string) => (/^\P{L}*[\p{sc=Arabic}\p{sc=Hebrew}\p{sc=Syriac}\p{sc=Thaana}\p{sc=Nko}]/u.test(words) ? "rtl" : "ltr");
/** All of it: words that are read the same way together, and each piece with the moment it is heard, a syllable for every letter before it. */
function pieces(words: string) {
  const runs: { way: "ltr" | "rtl"; words: { text: string; at: number }[][] }[] = [];
  let at = 0;
  for (const word of words.split(" ")) {
    const all = cut(word).map((text) => { const piece = { text, at }; at += [...text].length; return piece; });
    at++;
    if (runs.at(-1)?.way === way(word)) runs.at(-1)!.words.push(all);
    else runs.push({ way: way(word), words: [all] });
  }
  return runs;
}

/** Say something into the left can. It runs down the string and comes out of the right one. */
function Telephone({ stage }: Props) {
  const [text, setText] = useState(""), [heard, setHeard] = useState<{ words: string; n: number; x: number; y: number } | null>(null), n = useRef(0), later = useRef(0), form = useRef<HTMLFormElement>(null);
  useEffect(() => { const s = stage; return () => { clearTimeout(later.current); s.current?.set("narada", "said", 0); }; }, [stage]);
  const say = (e?: FormEvent) => {
    e?.preventDefault();
    putKeyboardAway();
    const s = stage.current, words = text.trim() || HELLO, c = audio(), arrives = TALK.shake + TALK.run;
    s?.face();
    s?.set("narada", "long", [...words].length * SYLLABLE);
    s?.set("narada", "said", ++n.current);
    babble(words, -0.75, false, c, c.currentTime + 0.03);
    babble(words, 0.75, true, c, c.currentTime + arrives);
    setHeard(null);
    clearTimeout(later.current);
    later.current = window.setTimeout(() => {
      const can = s?.where("canR"), box = form.current?.parentElement?.getBoundingClientRect(); // measured from what they stand in: with a phone's keyboard up, the window is not where it says
      const wide = document.documentElement.clientWidth; // not innerWidth, which shrinks when a phone is zoomed in
      if (can && box) setHeard({ words, n: n.current, x: Math.min((can.left + can.right) / 2, wide - Math.min(170, wide * 0.215) - 12) - box.left, y: can.top - box.top });
    }, arrives * 1000);
  };
  useTap(stage, () => say());
  return (
    <>
      <form ref={form} onSubmit={say} className="flex flex-wrap items-end justify-center gap-x-4 gap-y-3">
        <label className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-small text-soft">
          Into the left can
          <input className="field" value={text} onChange={(e) => setText(e.target.value)} maxLength={28} placeholder={HELLO} autoComplete="off" enterKeyHint="send" />
        </label>
        <button type="submit" className="key">Say it</button>
      </form>
      {heard && (
        <p key={heard.n} className="heard" role="status" style={{ left: heard.x, top: heard.y }}>
          <span className="sr-only">Out of the other can comes: {heard.words}</span>
          <span aria-hidden="true" dir={way(heard.words)}>
            {pieces(heard.words).map((run, r) => (
              <Fragment key={r}>{r > 0 && " "}<span dir={run.way}>{run.words.map((word, w) => (
                <Fragment key={w}>{w > 0 && " "}<span className="word">{word.map(({ text, at }) => <i key={at} style={{ animationDelay: `${at * SYLLABLE}s` }}>{text}</i>)}</span></Fragment>
              ))}</span></Fragment>
            ))}
          </span>
        </p>
      )}
    </>
  );
}

function Toast({ stage }: Props) {
  const [n, setN] = useState(0);
  const pop = () => { stage.current?.set("expo-hot-toast", "pop", performance.now()); setN(n + 1); }; // the moment, not the count: that starts again whenever the toast is picked up
  useTap(stage, pop);
  return (
    <>
      <button type="button" className="key" onClick={pop}>Pop it up</button>
      {n > 0 && <p key={n} role="status" className="slip slip-toast" onAnimationEnd={(e) => { e.currentTarget.hidden = true; }}>Your toast is ready</p>}
    </>
  );
}

/** What it lay down as: "A carved wooden elephant" becomes "the carved wooden elephant". */
const short = (id: string) => { const t = thing(id)!; return t.label ? "my picture" : t.object.toLowerCase().split(",")[0].replace(/^an? /, "the ").replace(/ with .*| of a .*| of colour.*| on its .*/, ""); };
function Elephant({ picked, forget }: Props) {
  const all = picked.filter((id) => id !== "cyber"), names = all.slice(-3).map(short); // it could go on for a long time
  if (all.length > 3) names.push(`${all.length - 3} more`);
  const said = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0];
  return (
    <div className="max-w-[38ch] text-center">
      <p className="text-small text-soft">{said ? `It remembers. So far you’ve picked up ${said}.` : "It will remember everything you pick up."}</p>
      {said && <button type="button" className="key mt-3" onClick={forget}>Make it forget</button>}
    </div>
  );
}

/** Butter has next to no friction: once it spins, it keeps spinning. */
function Butter({ stage }: Props) {
  const spin = () => { const s = stage.current; s?.face(); s?.set("butterui", "spin", performance.now()); };
  useTap(stage, spin);
  return <button type="button" className="key" onClick={spin}>Give it a spin</button>;
}

let onBoard = ""; // the name stays up when the billboard is put back
/** Type a name and it goes up on the billboard, and the lamps over it come on. */
function Billboard({ stage }: Props) {
  const [name, setName] = useState(onBoard), was = useRef(false);
  useEffect(() => {
    if (!name.trim() && !was.current) return;
    was.current = true;
    onBoard = name;
    stage.current?.face();
    stage.current?.paint("hoarding", "poster", ...BOARD, (g) => poster(g, name.trim()));
    stage.current?.set("hoarding", "lit", name.trim() ? 1 : 0);
  }, [name, stage]);
  useEffect(() => { const s = stage; return () => s.current?.set("hoarding", "lit", 0); }, [stage]);
  return (
    <label className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-small text-soft">
      Put a name on it
      <input className="field" value={name} onChange={(e) => setName(e.target.value)} maxLength={22} placeholder="Yours, say" autoComplete="off" spellCheck={false} enterKeyHint="done" onKeyDown={(e) => { if (e.key === "Enter") putKeyboardAway(); }} />
    </label>
  );
}
