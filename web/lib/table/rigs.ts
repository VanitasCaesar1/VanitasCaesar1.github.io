// What moves inside each object, besides the object itself. The page asks through a knob, a number it sets with
// stage.set(). Angles and distances are in the model's own units (centimetres).
import * as T from "three";
import { TALK, drill as motor } from "./sound";
import { Spring } from "./spring";
import { Stage, type Rig, type Thing } from "./stage";
import { tune } from "./tune";

const X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1), q = new T.Quaternion();
const { degToRad, smoothstep, clamp } = T.MathUtils;

/** Turn a part by this much from the way it was modelled, and shift it. */
function swing(t: Thing, name: string, axis: T.Vector3, angle: number, up = 0, out = 0) {
  const p = Stage.part(t, name);
  if (!p) return;
  p.o.quaternion.copy(p.turn).multiply(q.setFromAxisAngle(axis, angle));
  p.o.position.copy(p.at);
  p.o.position.y += up;
  p.o.position.z += out;
}

/** Something that goes from one state to another and back, on a spring. */
function between(knob: string, eager: number, move: (t: Thing, p: number) => void): Rig {
  const s = new Spring(eager);
  return (t, dt, calm) => {
    s.to = t.knobs[knob] ?? 0;
    const moving = s.step(calm ? 1 : dt);
    move(t, s.x);
    return moving;
  };
}

/** The chuck spins while the trigger is held, and runs on a little after. */
function drill(): Rig {
  let speed = 0, angle = 0;
  return (t, dt) => {
    const want = (t.knobs.trigger ?? 0) * 26;
    speed += (want - speed) * (1 - Math.exp(-dt * (want > speed ? 5 : 2.4)));
    if (speed < 0.05 && !want) speed = 0;
    angle += speed * dt;
    swing(t, "chuck", X, angle);
    motor(speed / 26);
    return speed > 0;
  };
}

/** Thirty teeth on the cylinder, ten on the crank. */
const musicBox: Rig = (t) => {
  const a = (tune.beat() / 52) * Math.PI * 2;
  swing(t, "cylinder", X, a);
  swing(t, "crank", X, -3 * a);
  return tune.playing;
};

/** Where each strip lay when it was modelled. Shut, they lie in one stack; the top one leads and the rest follow. */
const STRIPS = [63, 53, 42.9, 32.8, 22.7, 12.6, 2.5, -7.6, -17.7, -27.8, -57];
const fan = () => between("shut", 5, (t, p) => STRIPS.forEach((a, i) => swing(t, `chip-${String(i).padStart(2, "0")}`, Z, degToRad(4 - a) * clamp(p * 1.5 - i * 0.05, 0, 1))));

/** The shackle pops up, then swings aside. */
const padlock = () => between("open", 8, (t, p) => swing(t, "shackle", Y, -2.3 * smoothstep(p, 0.35, 1), 0.85 * smoothstep(p, 0, 0.45)));

/** The picture turns its back, where the label is, and comes closer so it can be read. */
const frame = () => between("back", 5.5, (t, p) => {
  t.twist.setFromAxisAngle(Y, p * degToRad(180 - 14)).premultiply(q.setFromAxisAngle(X, p * degToRad(-9)));
  t.grow = 1 + 0.2 * p;
});

/** The lid goes up on its hinge. The tin moves down and away to make room for it, and turns so you can see in. */
const tin = () => between("open", 4.6, (t, p) => {
  swing(t, "lid", X, degToRad(-112) * p);
  t.twist.setFromAxisAngle(Y, degToRad(-15) * p).premultiply(q.setFromAxisAngle(X, degToRad(7) * p));
  t.grow = 1 - (1 - Math.min(0.77, (0.92 * t.hand.tall) / 1.9)) * p; // open, it is 1.9 times as tall as it was
  t.hop = -0.365 * p * t.grip.size.y * t.hand.s;
});

/** The lamps over the poster. */
const billboard = () => between("lit", 9, (t, p) => Stage.glow(t, "bulbs", "#ffd58a", p * 3.2));

/** Four buttons that go in and light up, and three more that only go in. */
const LIGHTS: Record<string, string> = { X: "#ff5a1c", Y: "#ff5a1c", A: "#ffd48a", B: "#ffd48a" };
function controller(): Rig {
  const all = ["X", "Y", "A", "B", "select", "start", "dpad"].map((name) => ({ name, s: new Spring(38) }));
  return (t, dt, calm) => {
    let moving = false;
    for (const { name, s } of all) {
      s.to = t.knobs[name] ?? 0;
      if (s.step(calm ? 1 : dt)) moving = true;
      swing(t, name, X, 0, 0, -0.13 * s.x);
      if (LIGHTS[name]) Stage.glow(t, name, LIGHTS[name], s.x * 1.25);
    }
    return moving;
  };
}

/** Butter: once it turns, next to nothing slows it down. */
function butter(): Rig {
  let done = 0, speed = 0;
  return (t, dt) => {
    const asked = t.knobs.spin ?? 0;
    if (asked !== done) { done = asked; speed = Math.min(speed + 7, 21); }
    if (t.up.to === 0) speed *= Math.exp(-dt * 9);
    if (speed < 0.03) { speed = 0; if (t.up.x === 0) t.whirl = 0; return false; }
    speed *= Math.exp(-dt * 0.11);
    t.whirl = (t.whirl + speed * dt) % (Math.PI * 2);
    return true;
  };
}

/** Up out of an invisible toaster, over once, and down again. */
function toast(): Rig {
  let done = 0, clock = 1;
  return (t, dt, calm) => {
    const asked = t.knobs.pop ?? 0;
    if (asked !== done) { done = asked; clock = calm ? 1 : 0; }
    if (clock >= 1) return false;
    clock = Math.min(1, clock + dt / 0.95);
    t.hop = clock < 1 ? Math.sin(clock * Math.PI) * 130 : 0;
    t.twist.setFromAxisAngle(X, clock < 1 ? clock * clock * (3 - 2 * clock) * Math.PI * 2 : 0);
    return true;
  };
}

/** What is said goes in at the left can, shakes it, runs down the string as a bump and shakes the right one. */
function telephone(): Rig {
  let done = 0, clock = 9, long = 0;
  return (t, dt, calm) => {
    const asked = t.knobs.said ?? 0;
    if (asked !== done) { done = asked; clock = asked && !calm ? 0 : 9; long = t.knobs.long ?? 1; }
    const end = TALK.shake + TALK.run + long, going = clock < end;
    clock = Math.min(9, clock + (going ? dt : 0));
    const shiver = (from: number) => { const c = clock - from; return going && c > 0 && c < long ? Math.sin(c * 95) * 0.035 * Math.min(1, c * 12, (long - c) * 8) : 0; };
    const near = shiver(0), far = shiver(TALK.shake + TALK.run);
    for (const name of ["canL", "labelL"]) swing(t, name, Z, near);
    for (const name of ["canR", "labelR"]) swing(t, name, Z, far);
    const run = (clock - TALK.shake) / TALK.run, half = t.size.x / 2;
    ripple(t, "narada", -half * 0.62 + run * half * 1.24, going && run > 0 && run < 1 ? Math.sin(run * Math.PI) ** 0.5 * 1.15 : 0);
    return going;
  };
}

/** A bump in a part, standing up from the table at this place along it. */
function ripple(t: Thing, name: string, x: number, high: number) {
  Stage.part(t, name)?.o.traverse((m) => {
    if (!(m instanceof T.Mesh)) return;
    const own = (m.userData.ripple ??= bumpy(m)) as { x: { value: number }; high: { value: number } };
    own.x.value = x;
    own.high.value = high;
  });
}
function bumpy(m: T.Mesh<T.BufferGeometry, T.Material>) {
  const own = { x: { value: 0 }, high: { value: 0 }, fit: { value: new T.Vector2(m.scale.x, m.position.x + (m.parent?.position.x ?? 0)) } }; // the mesh is packed small, and this unpacks it
  m.material = m.material.clone();
  m.material.customProgramCacheKey = () => "ripple";
  m.material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uX: own.x, uHigh: own.high, uFit: own.fit });
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uX, uHigh; uniform vec2 uFit;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nfloat away = transformed.x * uFit.x + uFit.y - uX; transformed.z += uHigh * exp(-away * away * .34) * cos(away * 1.5) / uFit.x;");
  };
  return own;
}

export const rigs: Record<string, () => Rig> = {
  me: frame, borrro: drill, treato: tin, lullaby: () => musicBox, narada: telephone, hoarding: billboard,
  tabcn: fan, zvault: padlock, "expo-hot-toast": toast, arcade: controller, butterui: butter,
};
