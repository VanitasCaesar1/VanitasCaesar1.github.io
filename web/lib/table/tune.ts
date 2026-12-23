// Brahms' lullaby, op. 49 no. 4, as the music box on the table plays it: the pins on its cylinder are set to
// these very notes. One turn is 52 beats, the last four of them rest.
import { audio } from "./sound";

const TURN = 52, PACE = 1.72; // beats, and beats a second
const TEETH = [55, 60, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84];
// beat:tooth, in order
const NOTES =
  "0:8 0.5:8 1:1 1:10 2:3 2.5:8 3:6 3:8 4:1 4:10 5:3 6:6 6:8 6.5:10 7:1 7:13 8:3 8:12 9:6 9.5:11 10:1 10:11 11:3 11:10 12:6 12:7 12.5:8 13:0 13:9 14:3 14:7 15:5 15:7 15.5:8 16:0 16:9 17:3 18:5 18:7 18.5:9 19:0 19:12 19.5:11 20:3 20:10 21:5 21:12 22:1 22:13 23:3 24:6 24.5:6 25:2 25:13 26:4 27:6 27:11 27.5:9 28:1 28:10 29:3 30:6 30:8 30.5:6 31:0 31:9 32:3 32:10 33:5 33:11 34:1 34:10 35:3 36:6 36.5:6 37:2 37:13 38:4 39:6 39:11 39.5:9 40:1 40:10 41:3 42:6 42:8 42.5:6 43:0 43:9 44:3 44:8 45:5 45:7 46:1 46:6 47:3 48:6".split(" ").map((n) => { const [beat, tooth] = n.split(":"); return { beat: +beat, tooth: +tooth }; });

let ctx: AudioContext | undefined, room: GainNode | undefined, began = 0, from = 0, playing = false, next = 0, timer = 0;

/** One steel tooth: a bright pluck, and the odd overtones of a bar fixed at one end. */
function pluck(midi: number, at: number) {
  if (!ctx || !room) return;
  const f = 440 * 2 ** ((midi - 69 + 12) / 12), long = 2.6 - (midi - 55) * 0.045;
  for (const [ratio, level, life] of [[1, 0.26, 1], [2.76, 0.05, 0.42], [6.27, 0.035, 0.16]] as const) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = f * ratio;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(level, at + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, at + long * life);
    o.connect(g).connect(room);
    o.start(at);
    o.stop(at + long * life + 0.05);
  }
}

/** A small wooden box: a very short, dull echo. */
function box(c: AudioContext) {
  const out = c.createGain(), wet = c.createConvolver(), wetness = c.createGain(), len = Math.floor(c.sampleRate * 0.9), ir = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 5; }
  wet.buffer = ir;
  wetness.gain.value = 0.32;
  out.gain.value = 0.62;
  out.connect(c.destination);
  out.connect(wet).connect(wetness).connect(c.destination);
  return out;
}

const now = () => (ctx ? from + (ctx.currentTime - began) * PACE : from);

function schedule() {
  if (!playing || !ctx) return;
  const ahead = now() + 0.5 * PACE;
  for (;;) {
    const turn = Math.floor(next / NOTES.length), n = NOTES[next % NOTES.length], beat = turn * TURN + n.beat;
    if (beat > ahead) break;
    if (beat >= now() - 0.05) pluck(TEETH[n.tooth], began + (beat - from) / PACE);
    next++;
  }
}

export const tune = {
  /** Which beat is under the comb. */
  beat: now,
  get playing() { return playing; },
  play() {
    ctx ??= audio();
    room ??= box(ctx);
    audio();
    playing = true;
    began = ctx.currentTime + 0.12;
    next = Math.floor(from / TURN) * NOTES.length;
    while (Math.floor(next / NOTES.length) * TURN + NOTES[next % NOTES.length].beat < from) next++;
    timer = window.setInterval(schedule, 120);
    schedule();
  },
  stop() {
    if (!playing) return;
    from = Math.max(0, now());
    playing = false;
    clearInterval(timer);
    room?.disconnect(); // cut the notes already on their way
    room = undefined;
  },
};
