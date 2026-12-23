// Everything that can be heard on the table is made here, out of oscillators and a little noise.
// Nothing plays until someone presses something that would make a sound.

let ctx: AudioContext | undefined, hiss: AudioBuffer | undefined;

/** The one audio context. Call it from a press or a tap: browsers keep it silent until then. */
export function audio() {
  ctx ??= new AudioContext();
  if (ctx.state !== "running") void ctx.resume();
  return ctx;
}

/** Two seconds of white noise, for anything that hisses, clicks or rattles. */
function noise(c: BaseAudioContext) {
  if (!hiss) {
    hiss = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const n = c.createBufferSource();
  n.buffer = hiss;
  n.loop = true;
  return n;
}
const level = (c: BaseAudioContext, value = 0) => { const g = c.createGain(); g.gain.value = value; return g; };
const band = (c: BaseAudioContext, type: BiquadFilterType, frequency: number, Q = 1) => { const f = c.createBiquadFilter(); f.type = type; f.frequency.value = frequency; f.Q.value = Q; return f; };

// ── The drill ──
// Taken from measurements of a real one: the motor's harmonics climb with its speed to 307 Hz, and over them
// lies the thin 2.9 kHz whine of the speed control, which stops at full speed because it no longer chops.
const HARMONICS = [0, 0.63, 0.2, 0.63, 1, 0.16, 0.16, 0.1, 0.22, 0.2, 0.11, 0.05, 0.2, 0.05, 0.04, 0.04, 0.05, 0.03, 0.03, 0.02, 0.02, 0.02, 0.02, 0.03, 0.17];

export function motor(c: BaseAudioContext, out: AudioNode = c.destination) {
  const turning = c.createOscillator(), whine = c.createOscillator(), gears = noise(c), wobble = c.createOscillator();
  turning.setPeriodicWave(c.createPeriodicWave(new Float32Array(HARMONICS.length), new Float32Array(HARMONICS)));
  whine.type = "triangle";
  whine.frequency.value = 2900;
  const body = level(c), thin = level(c), rattle = level(c), sway = level(c, 0.12), all = level(c, 0.2), shell = band(c, "lowpass", 5200, 0.4), teeth = band(c, "bandpass", 2600, 0.8);
  turning.connect(body).connect(shell);
  whine.connect(thin).connect(shell);
  gears.connect(teeth).connect(rattle).connect(shell);
  wobble.connect(sway).connect(body.gain);
  shell.connect(all).connect(out);
  const parts = [turning, whine, gears, wobble];
  parts.forEach((p) => p.start());
  return {
    /** How fast it turns, from 0 to 1. */
    set(speed: number, at = c.currentTime) {
      const to = (p: AudioParam, v: number) => p.setTargetAtTime(v, at, 0.018);
      to(turning.frequency, 40 + 267 * speed);
      to(wobble.frequency, 4 + 22 * speed);
      to(body.gain, 0.5 * speed ** 0.7);
      to(thin.gain, 0.16 * Math.min(1, speed * 3) * (1 - Math.max(0, Math.min(1, (speed - 0.82) / 0.14))));
      to(rattle.gain, 0.34 * speed);
    },
    stop() { all.gain.setTargetAtTime(0, c.currentTime, 0.02); parts.forEach((p) => p.stop(c.currentTime + 0.15)); },
  };
}

let running: ReturnType<typeof motor> | undefined, hush: ReturnType<typeof setTimeout> | undefined;
/** Told on every frame how fast the chuck turns. Silent unless the trigger was pulled, which is what makes the context.
 *  When it hears nothing for a while it stops: a hidden tab and a page without the table draw no frames. */
export function drill(speed: number) {
  clearTimeout(hush);
  if (speed > 0.01 && ctx) {
    (running ??= motor(ctx)).set(speed);
    hush = setTimeout(drill, 400, 0);
  } else if (running) { running.stop(); running = undefined; }
}

// ── Short ones ──

/** Metal on metal, such as a shackle leaving its lock: a dry tick, a little ring, a low knock from the body. */
export function clack(c: BaseAudioContext = audio(), at = c.currentTime, weight = 1, out: AudioNode = c.destination) {
  const n = noise(c), tick = level(c), edge = band(c, "highpass", 1900, 0.7);
  tick.gain.setValueAtTime(0.16 * weight, at);
  tick.gain.exponentialRampToValueAtTime(0.0001, at + 0.028);
  n.connect(edge).connect(tick).connect(out);
  n.start(at, Math.random());
  n.stop(at + 0.05);
  for (const [f, loud, long] of [[3140, 0.03, 0.09], [4710, 0.018, 0.06], [172, 0.16, 0.05]] as const) {
    const o = c.createOscillator(), g = level(c);
    o.frequency.value = f;
    g.gain.setValueAtTime(loud * weight, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + long);
    o.connect(g).connect(out);
    o.start(at);
    o.stop(at + long + 0.02);
  }
}

/** One of the controller's four buttons, or the sound of getting it wrong. */
const NOTES = { X: 523.25, A: 392, B: 261.63, Y: 329.63, wrong: 98 };
export function beep(name: keyof typeof NOTES, seconds = 0.3, c: BaseAudioContext = audio(), at = c.currentTime, out: AudioNode = c.destination) {
  const o = c.createOscillator(), g = level(c), soft = band(c, "lowpass", name === "wrong" ? 700 : 1500, 0.6);
  o.type = "square";
  o.frequency.value = NOTES[name];
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(0.09, at + 0.008);
  g.gain.setValueAtTime(0.09, at + Math.max(0.01, seconds - 0.05));
  g.gain.linearRampToValueAtTime(0, at + seconds);
  o.connect(soft).connect(g).connect(out);
  o.start(at);
  o.stop(at + seconds + 0.02);
}

// ── The tin cans ──
// A small voice that says one short syllable for each letter. The mouth's two resonances depend on the vowel.
const MOUTH: Record<string, [number, number]> = { a: [760, 1250], e: [480, 1900], i: [310, 2250], o: [480, 860], u: [340, 760] };
export const SYLLABLE = 0.074;
export const TALK = { shake: 0.42, run: 0.95 }; // seconds the first can shakes, and the words take down the string

/** Say it on one side of the room, as it sounds inside a tin. Returns how long that takes. */
export function babble(text: string, side: number, inTin: boolean, c: BaseAudioContext = audio(), at = c.currentTime, out: AudioNode = c.destination) {
  const where = c.createStereoPanner(), all = level(c, inTin ? 2.7 : 2.4), can = band(c, "bandpass", 1250, inTin ? 1.6 : 0.4), ring = band(c, "peaking", 1850, 7);
  where.pan.value = side;
  ring.gain.value = inTin ? 11 : 3;
  can.connect(ring).connect(all).connect(where).connect(out);
  const letters = [...text.toLowerCase()];
  letters.forEach((l, i) => {
    if (!/[\p{L}\p{N}]/u.test(l)) return;
    const [f1, f2] = MOUTH[l] ?? MOUTH["aeiou"[l.charCodeAt(0) % 5]], t = at + i * SYLLABLE, voice = c.createOscillator(), g = level(c), low = band(c, "bandpass", f1, 5), high = band(c, "bandpass", f2, 8);
    voice.type = "sawtooth";
    const pitch = 215 + 46 * Math.sin(i * 1.7) + 26 * Math.cos(l.charCodeAt(0)) - (22 * i) / letters.length;
    voice.frequency.setValueAtTime(pitch * 1.06, t);
    voice.frequency.linearRampToValueAtTime(pitch * 0.96, t + SYLLABLE);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.5, t + 0.012);
    g.gain.linearRampToValueAtTime(0, t + SYLLABLE * 1.05);
    voice.connect(low).connect(g);
    voice.connect(high).connect(g);
    g.connect(can);
    voice.start(t);
    voice.stop(t + SYLLABLE * 1.2);
  });
  return letters.length * SYLLABLE;
}
