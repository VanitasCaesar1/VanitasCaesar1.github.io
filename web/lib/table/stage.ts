// The table in live 3D. One world unit is one CSS pixel and the camera looks straight down, so every
// object sits exactly on its box in the page. Nothing is drawn unless something moved.
import * as T from "three";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { ground, type Light } from "./ground";
import { Spring } from "./spring";
import "./soft-shadow";

/** Moves an object's own parts. `calm` asks it to skip the flourish. Returns whether they are still moving. */
export type Rig = (t: Thing, dt: number, calm: boolean) => boolean;

type Spec = {
  id: string;
  slot: HTMLElement; // the box on the page this object fills, edge to edge in width
  src: () => Promise<ArrayBuffer>;
  close?: string; // the same model with finer textures, fetched when it is picked up
  contact: string; // baked shade where the object meets the table
  patch: number; // width of that shade, in object widths
  pose: readonly [number, number, number]; // degrees, in the hand
  room?: number; // how much of the space in the hand it takes, 1 unless told
  tilt?: number; // degrees, lying on the table
  picture?: string; // put this image on the material called "canvas"
  closePicture?: string; // and this one in the hand
  look?: boolean; // turns to face the pointer while it is held
  leave?: string[]; // parts that stay on the table when it is picked up: crumbs, a knife
  rig?: Rig;
};

export type Thing = Spec & {
  root: T.Group;
  body: T.Object3D;
  parts: Map<string, T.Object3D>;
  size: T.Vector3;
  grip: { size: T.Vector3; mid: T.Vector3 }; // the part of it that goes up: how big, and how far off the middle
  left?: T.Group; // and the part that stays
  shade: T.Mesh<T.PlaneGeometry, T.ShadowMaterial>;
  at: { x: number; y: number; s: number };
  up: Spring; // 0 on the table, 1 in the hand
  near: Spring; // 1 while the pointer is on it
  down: Spring; // 1 while it is pressed
  mess: Spring; // 1 when it has been thrown off its place
  dim: Spring; // on its way back while the next object comes up, it fades: 1 once it is out of sight
  layer: number; // what is in the air is drawn one object at a time, and this is how the camera picks it out
  fling: { x: number; y: number; z: number; turn: T.Quaternion };
  knobs: Record<string, number>; // what the page asks of the moving parts
  hop: number; // what its trick adds: pixels up from the hand, how much bigger it is drawn,
  grow: number;
  twist: T.Quaternion; // a turn as seen from the window,
  whirl: number; // and radians round its own upright axis
  skins: Map<string, T.Texture>; // pictures the page has painted on it
  hand: { x: number; y: number; s: number; tall: number }; // where it was last held, in window pixels, and how tall the space there is, in its own heights
  spin: T.Quaternion;
  facing: boolean; // on its way back to the way it was first held
  vx: number;
  vy: number;
  gaze: T.Vector2;
  rest: T.Quaternion;
  pose3: T.Quaternion;
  held: T.Quaternion;
  outline?: T.Group;
  file?: Promise<ArrayBuffer>; // the finer model, on its way
  fine?: { body: T.Object3D; parts: Map<string, T.Object3D> } | "loading";
  shown: boolean;
};

type View = { left: number; top: number; x: number; y: number; w: number; h: number };

type Options = {
  table: HTMLElement;
  canvas: HTMLCanvasElement;
  calm: boolean; // reduced motion: the light keeps still and objects change place without flying
  budget: number; // most pixels the canvas may have,
  texels: number; // and most the shadow map may
  onShown: (id: string) => void;
  onSun: (x: number, y: number) => void; // where a shadow falls, per pixel of height
  onLost: () => void;
};

const OVERHANG = 200; // the canvas runs this far past the table, so no shadow is cut off,
const SPARE = 100; // and this far past the window while something is in the air: under a phone's bars, and for a page that scrolls meanwhile
const HAND = 640; // how high a held object floats
const FADE = 240; // how gently the table gives way to the words beside a held object
const REST = new T.Vector2(-0.46, 0.16); // where the light settles until a pointer takes it along
const DAWN = new T.Vector2(-1.263, 0.69); // and where the still pictures were lit from: a sun this far to the side and up the page, for each step above it
const LEAN = [0.35, 1.19]; // the least and the most it leans that way once it follows the pointer
const REACH = 2600; // from the table to the sun
const deg = T.MathUtils.degToRad;
/** The window. On its own innerWidth would not do: it shrinks when a phone is pinched to zoom in. */
const pane = () => { const { clientWidth, clientHeight } = document.documentElement; return { w: Math.max(innerWidth, clientWidth), h: Math.max(innerHeight, clientHeight) }; };
const turn = (x: number, y: number, z: number) => new T.Quaternion().setFromEuler(new T.Euler(deg(x), deg(y), deg(z)));
const free = (o: T.Object3D) => o.traverse((m) => {
  if (!(m instanceof T.Mesh)) return;
  m.geometry.dispose();
  for (const paint of [m.material].flat()) {
    for (const v of Object.values(paint)) if (v instanceof T.Texture) v.dispose();
    paint.dispose();
  }
});
const xAxis = new T.Vector3(1, 0, 0), yAxis = new T.Vector3(0, 1, 0), zAxis = new T.Vector3(0, 0, 1), straight = new T.Quaternion();

/** Where the sun stands for a pointer at x, y. Straight overhead nothing would throw a shadow and the tin would be one white glare;
 *  too low, and the shadows would run over the names. */
function sunAt(x: number, y: number, to: T.Vector2) {
  const [least, most] = LEAN;
  to.set((x - 0.2) / 0.95, (y * 0.9 + 0.35) / 0.95);
  return to.setLength(least + (most - least) * (1 - Math.exp(-to.length() / (most - least))));
}

const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

// A white room: a big soft ceiling, grey walls and two dark flags, so metal has something to reflect
function studio(renderer: T.WebGLRenderer) {
  const s = new T.Scene();
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, color: string, power: number) => {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power), side: T.DoubleSide }));
    m.position.set(x, y, z);
    s.add(m);
  };
  box(60, 60, 1, 0, 0, -8, "#d9d6cf", 0.62);
  box(1, 60, 40, -30, 0, 10, "#cfdcf0", 0.75);
  box(1, 60, 40, 30, 0, 10, "#8f99a8", 0.42);
  box(60, 1, 40, 0, 30, 10, "#cfdcf0", 0.7);
  box(60, 1, 40, 0, -30, 10, "#efe6d8", 0.85); // the sunlit table, for whatever is turned away from the sun
  box(60, 60, 1, 0, 0, 30, "#b9c6da", 0.62);
  box(20, 26, 1, -10, 8, 28, "#f3f6ff", 3.4);
  box(5, 40, 1, 14, 0, 27, "#ffffff", 2);
  box(2.2, 50, 1, 4, 0, 26, "#101114", 1);
  const maker = new T.PMREMGenerator(renderer);
  const map = maker.fromScene(s, 0.015).texture;
  maker.dispose();
  free(s);
  return map;
}

export class Stage {
  readonly things = new Map<string, Thing>();
  private r: T.WebGLRenderer;
  private scene = new T.Scene();
  private over = new T.Scene(); // drawn on top: the pale wash and the outlines
  private cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 4000);
  private sun = new T.DirectionalLight("#ffffff", 3.6);
  private light: Light;
  private floor: T.Mesh;
  private wash: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>;
  private clear: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>; // bare page under the words beside a held object
  private page: T.Color;
  private accent: T.Color;
  private tint: T.Color;
  private edge = new T.MeshBasicMaterial({ transparent: true, depthTest: false, toneMapped: false }); // the outline an object leaves,
  private inside = this.edge.clone(); // and the shape within it
  private mark = new Spring(8); // how clearly it is drawn
  private beckon = false; // "Put it back" has the pointer on it
  private loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  private images = new T.TextureLoader();
  private aim = REST.clone(); // the pointer, from -1 to 1 across the window
  private now = DAWN.clone(); // the sun
  private awake = 0; // seconds since the light first moved
  private raf = 0;
  private last = 0;
  private slow = 0; // slow frames lately
  private quality = { table: 1, hand: 1 }; // how much of the sharpness this machine can keep up with while things move
  private sharp = false; // and at rest it gets all of it
  private later?: ReturnType<typeof setTimeout>;
  private busy = 0; // until then something is being unpacked, and slow frames say nothing about the drawing
  private aloft = false; // something is in the hand, or on its way there or back: the canvas covers the window, not the table
  private size = { w: 0, h: 0, dpr: 0 };
  private flat = { w: 0, h: 0, z: 0 }; // the table, and how high the tallest thing on it stands
  private stale = true; // something off screen has yet to be drawn at all
  private finer = false; // finer textures for what is in the hand have been asked for
  private area?: HTMLElement; // where the held object floats
  private holding?: string;
  private grabbed = false;
  private tapped?: (part: string) => void;
  private watch: ResizeObserver;
  private dead = false;

  constructor(private o: Options) {
    this.r = new T.WebGLRenderer({ canvas: o.canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
    this.r.toneMapping = T.NeutralToneMapping;
    this.r.shadowMap.enabled = true;
    this.r.shadowMap.type = T.BasicShadowMap;
    this.r.shadowMap.autoUpdate = false;
    this.r.autoClear = false;
    this.cam.position.z = 2000;
    this.scene.environment = studio(this.r);
    this.scene.environmentIntensity = 0.92;

    const page = (this.page = new T.Color(css("--color-page")));
    const srgb = page.clone().convertLinearToSRGB();
    this.accent = new T.Color(css("--color-purple"));
    this.tint = page.clone().lerp(this.accent, 0.13);
    this.light = { page: new T.Vector3(srgb.r, srgb.g, srgb.b), sun: new T.Color(), sky: new T.Color("#d0dcf0").multiplyScalar(1.5) };
    this.floor = new T.Mesh(new T.PlaneGeometry(1, 1), ground(this.light));
    this.floor.receiveShadow = true;
    this.floor.renderOrder = -2;
    this.scene.add(this.floor);
    this.wash = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: page, transparent: true, opacity: 0, depthTest: false, toneMapped: false }));
    this.wash.renderOrder = 1;
    // A soft ramp with a little noise in it, because 8 bits of alpha would show as stripes
    const ramp = new T.DataTexture(new Uint8Array(FADE * 256).map((_, i) => { const x = Math.floor(i / 4) % FADE; return x === FADE - 1 ? 255 : Math.max(0, Math.min(255, 255 * T.MathUtils.smoothstep(x, 0, FADE - 8) + Math.random() * 5 - 2)); }), FADE, 64);
    Object.assign(ramp, { wrapT: T.RepeatWrapping, needsUpdate: true });
    this.clear = new T.Mesh(this.wash.geometry, new T.MeshBasicMaterial({ color: page, alphaMap: ramp, transparent: true, depthTest: false, toneMapped: false }));
    this.clear.renderOrder = 4;
    this.over.add(this.wash, this.clear);

    this.sun.castShadow = true;
    this.sun.layers.enableAll();
    Object.assign(this.sun.shadow.camera, { near: 10, far: REACH * 2 });
    this.sun.shadow.bias = -2 / (REACH * 2 - 10);
    this.sun.shadow.normalBias = 0.7;
    this.scene.add(this.sun, this.sun.target);

    o.canvas.addEventListener("webglcontextlost", this.lost);
    this.watch = new ResizeObserver(() => { this.layout(); this.draw(); });
    this.watch.observe(o.table);
    addEventListener("scroll", this.scrolled, { passive: true });
    addEventListener("resize", this.wake);
    this.layout();
    this.wake();
  }

  private lost = (e: Event) => { e.preventDefault(); this.o.onLost(); };

  dispose() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    clearTimeout(this.later);
    this.watch.disconnect();
    removeEventListener("scroll", this.scrolled);
    removeEventListener("resize", this.wake);
    this.o.canvas.removeEventListener("webglcontextlost", this.lost);
    free(this.scene);
    this.scene.environment?.dispose();
    this.r.dispose();
  }

  // ── Objects ──

  private async model(src: Promise<ArrayBuffer>, spec: Spec, print = spec.picture) {
    const [gltf, picture] = await Promise.all([src.then((file) => this.loader.parseAsync(file, "")), print ? this.images.loadAsync(print) : null]);
    if ((await gltf.parser.getDependencies("texture")).includes(null)) throw new Error("a picture on it did not load"); // the loader only warns, and it would lie there plain white
    const body = gltf.scene, parts = new Map<string, T.Object3D>(), sharp = Math.min(8, this.r.capabilities.getMaxAnisotropy());
    if (picture) Object.assign(picture, { colorSpace: T.SRGBColorSpace, flipY: false, anisotropy: sharp });
    body.traverse((m) => {
      if (m.name) parts.set(m.name, m);
      m.userData.home = { at: m.position.clone(), turn: m.quaternion.clone() };
      if (!(m instanceof T.Mesh)) return;
      m.castShadow = m.receiveShadow = true;
      if (picture && /canvas/i.test(m.material.name)) m.material = new T.MeshPhysicalMaterial({ map: picture, roughness: 0.62, clearcoat: 0.25, clearcoatRoughness: 0.35 });
      for (const map of [m.material.map, m.material.normalMap]) if (map) map.anisotropy = sharp;
    });
    body.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(body), size = box.getSize(new T.Vector3());
    body.position.sub(box.getCenter(new T.Vector3()));
    body.updateMatrixWorld(true);
    let left: T.Group | undefined;
    for (const name of spec.leave ?? []) { const p = parts.get(name); if (p) (left ??= new T.Group()).attach(p); }
    const up = left ? new T.Box3().setFromObject(body) : box.translate(body.position);
    return { body, parts, size, left, grip: { size: up.getSize(new T.Vector3()), mid: up.getCenter(new T.Vector3()) } };
  }

  async add(spec: Spec) {
    const [{ body, parts, size, left, grip }, contact] = await Promise.all([this.model(spec.src(), spec), this.images.loadAsync(spec.contact)]);
    if (this.dead) return;
    const root = new T.Group();
    root.add(body);
    const shade = new T.Mesh(new T.PlaneGeometry(1, 1), ground(this.light, contact));
    shade.receiveShadow = true;
    shade.renderOrder = -1;
    const thing: Thing = {
      ...spec, root, body, parts, size, left, grip, shade,
      knobs: {}, hop: 0, grow: 1, twist: new T.Quaternion(), whirl: 0, skins: new Map(), hand: { x: 0, y: 0, s: 1, tall: 2 },
      mess: new Spring(3), fling: { x: 0, y: 0, z: 0, turn: new T.Quaternion() },
      at: { x: 0, y: 0, s: 1 },
      up: new Spring(9), near: new Spring(16), down: new Spring(30), dim: new Spring(14), layer: this.things.size + 1,
      spin: new T.Quaternion(), facing: false, vx: 0, vy: 0, gaze: new T.Vector2(),
      rest: turn(0, 0, spec.tilt ?? 0),
      pose3: turn(...spec.pose),
      held: turn(...spec.pose),
      shown: false,
    };
    this.things.set(spec.id, thing);
    this.layout();
    thing.rig?.(thing, 0, true); // so parts that need paint of their own have it before the shaders are made
    root.visible = shade.visible = false;
    this.scene.add(root, shade);
    if (left) this.scene.add(left);
    await this.r.compileAsync(this.scene, this.cam).catch(() => {});
    root.visible = shade.visible = true;
    this.stale = true;
    this.busy = performance.now() + 900;
    this.draw();
  }

  /** Finer textures for the object in the hand. One set at a time: phones have little memory for them. */
  private async refine(t: Thing) {
    if (!t.file || t.fine) return;
    t.fine = "loading";
    try {
      const fine = await this.model(t.file, t, t.closePicture), maps = new Set<T.Texture>();
      fine.body.traverse((m) => { if (m instanceof T.Mesh) for (const v of Object.values(m.material)) if (v instanceof T.Texture) maps.add(v); });
      for (const map of maps) { // one a frame, so that turning it stays smooth
        if (this.dead || this.holding !== t.id) break;
        this.busy = performance.now() + 300;
        this.r.initTexture(map);
        await new Promise(requestAnimationFrame);
      }
      fine.left?.traverse((m) => { if (m instanceof T.Mesh) m.geometry.dispose(); }); // those lie on the table already
      if (this.dead || this.holding !== t.id) { free(fine.body); t.fine = undefined; return; }
      t.root.remove(t.body);
      t.root.add(fine.body);
      t.fine = fine;
      for (const [name, skin] of t.skins) this.wear(t, name, skin);
      this.busy = performance.now() + 300;
      this.wake();
    } catch {
      t.fine = undefined; // the table version stays, only a little softer
    } finally {
      t.file = undefined;
    }
  }

  /** It lies on the table again. Its finer textures go at once: all fourteen sets would be more than a phone can hold. */
  private settle(t: Thing) {
    if (t.outline) { this.over.remove(t.outline); t.outline = undefined; }
    Object.assign(t.dim, { x: 0, v: 0, to: 0 });
    if (!t.fine || t.fine === "loading") return;
    t.root.remove(t.fine.body);
    t.root.add(t.body);
    free(t.fine.body);
    t.fine = undefined;
  }

  /** Put a picture on one of an object's parts. */
  private skin(id: string, part: string, picture: HTMLCanvasElement) {
    const t = this.things.get(id);
    if (!t) return;
    t.skins.get(part)?.dispose();
    const skin = new T.CanvasTexture(picture);
    Object.assign(skin, { colorSpace: T.SRGBColorSpace, flipY: false, anisotropy: 8 });
    t.skins.set(part, skin);
    this.wear(t, part, skin);
    this.wake();
  }
  /** Draw on one of an object's parts, over the picture it came with. */
  paint(id: string, part: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
    const t = this.things.get(id), c = Object.assign(document.createElement("canvas"), { width: w, height: h }), g = c.getContext("2d");
    if (!t || !g) return;
    let under: CanvasImageSource | undefined;
    for (const parts of this.sets(t)) parts.get(part)?.traverse((m) => { if (m instanceof T.Mesh) under ??= this.prints.has(m.material) ? this.prints.get(m.material) : m.material.map?.image; });
    g.fillStyle = "#fff"; // plain paper has no picture, only a colour, and that tints whatever is drawn here
    g.fillRect(0, 0, w, h);
    if (under) g.drawImage(under, 0, 0, w, h);
    draw(g);
    this.skin(id, part, c);
  }
  private prints = new WeakMap<T.Material, CanvasImageSource | undefined>(); // what each painted part looked like when it came
  private sets(t: Thing) { return t.fine && t.fine !== "loading" ? [t.fine.parts, t.parts] : [t.parts]; }
  private wear(t: Thing, part: string, skin: T.Texture) {
    for (const parts of this.sets(t))
      parts.get(part)?.traverse((m) => {
        if (!(m instanceof T.Mesh)) return;
        if (!this.prints.has(m.material)) { this.prints.set(m.material, m.material.map?.image); m.material.map?.dispose(); }
        m.material.map = skin;
        m.material.needsUpdate = true;
      });
  }

  /** Throw everything off its place, or put it all back. */
  wreck(on: boolean) {
    const any = (from: number, to: number) => from + Math.random() * (to - from), pile: { x: number; y: number; r: number; top: number }[] = [];
    for (const t of this.things.values()) {
      if (on) {
        const { size: { x: w, y: h, z: d }, at } = t, x = any(-300, 300), y = any(-420, 160), r = ((w + h + Math.min(w, h) * 2) / 8) * at.s;
        const z = Math.max(0, ...pile.filter((o) => Math.hypot(o.x - at.x - x, o.y - at.y - y) < o.r + r).map((o) => o.top)); // it lands on whatever is lying there
        t.fling = { x, y, z, turn: turn(Math.random() < 0.4 ? 180 : any(-20, 20), any(-25, 25), any(-170, 170)) };
        pile.push({ x: at.x + x, y: at.y + y, r, top: z + d * at.s * 1.3 });
      }
      t.mess.w = on ? 4.2 : 11;
      t.mess.to = on && !this.o.calm ? 1 : 0;
    }
    this.wake();
  }

  /** A moving part, with the place it was modelled in. */
  static part(t: Thing, name: string) {
    const o = (t.fine && t.fine !== "loading" ? t.fine.parts : t.parts).get(name);
    return o && { o, ...(o.userData.home as { at: T.Vector3; turn: T.Quaternion }) };
  }

  /** Light a part up, from 0 to 1. It gets paint of its own first, because its neighbours may share the pot. */
  static glow(t: Thing, name: string, color: string, power: number) {
    Stage.part(t, name)?.o.traverse((m) => {
      if (!(m instanceof T.Mesh)) return;
      if (!m.userData.own) { m.material = m.material.clone(); m.userData.own = true; }
      m.material.emissive.set(color);
      m.material.emissiveIntensity = power;
    });
  }

  private measure(t: Thing) {
    const table = this.o.table.getBoundingClientRect(), slot = t.slot.getBoundingClientRect();
    const s = slot.width / t.size.x;
    t.at = { x: slot.left - table.left + slot.width / 2, y: -(slot.top - table.top + slot.height / 2), s };
    t.shade.position.set(t.at.x, t.at.y, -0.3);
    t.shade.scale.setScalar(t.patch * slot.width);
    t.shade.quaternion.copy(t.rest);
    t.left?.position.set(t.at.x, t.at.y, (t.size.z * s) / 2);
    t.left?.scale.setScalar(s);
    t.left?.quaternion.copy(t.rest);
  }

  layout() {
    for (const t of this.things.values()) this.measure(t);
    const { width: w, height } = this.o.table.getBoundingClientRect(), h = height + OVERHANG;
    this.flat = { w, h, z: Math.max(120, ...[...this.things.values()].map((t) => t.size.z * t.at.s)) + 24 };
    this.sun.target.position.set(w / 2, -h / 2, 0);
    // The shadow map has the table's shape, though never so narrow that a held object gets few of its texels
    const tall = T.MathUtils.clamp(h / w, 0.5, 4), most = this.r.capabilities.maxTextureSize;
    this.sun.shadow.mapSize.set(Math.min(most, Math.round(Math.sqrt(this.o.texels / tall))), Math.min(most, Math.round(Math.sqrt(this.o.texels * tall))));
    this.stale = true;
  }

  /** Fit the sun's view to what is drawn, so that none of the shadow map goes on empty space. */
  private frame(dir: T.Vector3, table: boolean) {
    const c = this.sun.shadow.camera, { w, h, z } = this.flat, { mapSize } = this.sun.shadow, mid = this.sun.target.position;
    const across = new T.Vector3().crossVectors(yAxis, dir).normalize(), along = new T.Vector3().crossVectors(dir, across), at = this.temp4;
    let l = Infinity, r = -Infinity, b = Infinity, t = -Infinity, high = table ? z : 0;
    const hold = (pad: number) => { const x = at.sub(mid).dot(across), y = at.dot(along); l = Math.min(l, x - pad); r = Math.max(r, x + pad); b = Math.min(b, y - pad); t = Math.max(t, y + pad); };
    if (table) for (let i = 0; i < 8; i++) { at.set(i & 1 ? w : 0, i & 2 ? -h : 0, i & 4 ? z : 0); hold(24); }
    for (const o of this.things.values()) {
      if (o.up.x < 0.004) continue;
      const round = (o.size.length() / 2) * o.root.scale.x;
      at.copy(o.root.position);
      hold(round + 24);
      high = Math.max(high, table ? o.root.position.z + round : round * 2);
    }
    // Square texels: widen whichever way has some to spare
    const grain = Math.max((r - l) / mapSize.x, (t - b) / mapSize.y), x = (l + r) / 2, y = (b + t) / 2, W = grain * mapSize.x, H = grain * mapSize.y;
    Object.assign(c, { left: x - W / 2, right: x + W / 2, bottom: y - H / 2, top: y + H / 2 });
    c.updateProjectionMatrix();
    this.sun.shadow.radius = (Math.tan(0.014) * (c.far - c.near)) / W; // penumbra, per unit of depth
    this.sun.shadow.intensity = (Math.tan(0.014) * high) / W; // and at its widest: soft-shadow.ts looks no further than this
  }

  // ── What the page tells it ──

  /** Move the sun. x and y run from -1 to 1 across the window, y up. */
  point(x: number, y: number) { if (x !== this.aim.x || y !== this.aim.y) { this.aim.set(x, y); this.wake(); } }
  /** The first light: from here on the sun follows the pointer, slowly at first. */
  rise() {
    if (this.awake) return;
    this.awake = 0.001;
    this.wake();
    const probe = new T.Mesh(this.wash.geometry, this.edge); // so the first pick-up need not wait for its shaders
    probe.visible = false;
    this.over.add(probe);
    void this.r.compileAsync(this.over, this.cam).catch(() => {}).then(() => this.over.remove(probe));
  }

  near(id: string | null) { for (const t of this.things.values()) t.near.to = t.id === id && !this.holding ? 1 : 0; this.wake(); }
  press(id: string | null) { for (const t of this.things.values()) t.down.to = t.id === id && !this.holding ? 1 : 0; this.wake(); }

  /** Pick it up. `there`: its picture is in the hand already, so it takes that place without flying to it. */
  pick(id: string, area: HTMLElement, there = false) {
    const t = this.things.get(id);
    if (!t) return;
    this.area = area;
    this.holding = id;
    for (const one of this.things.values()) {
      const it = one === t;
      one.up.to = it ? 1 : 0;
      one.up.w = it ? 9 : 12;
      one.dim.to = !it && one.up.x > 0.004 ? 1 : 0;
      one.near.to = one.down.to = 0;
    }
    t.spin.identity();
    t.facing = false;
    t.gaze.set(0, 0);
    t.vx = t.vy = 0;
    if (!t.outline) this.trace(t);
    if (there) t.up.x = 1;
    this.aloft = true;
    this.finer = false;
    this.slow = 0;
    if (t.close && !t.fine) t.file ??= fetch(t.close).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)));
    t.file?.catch(() => {}); // refine() sees to that
    this.wake();
  }

  putBack() {
    this.holding = undefined;
    this.grabbed = this.beckon = false;
    for (const t of this.things.values()) { t.up.to = t.dim.to = 0; t.up.w = 12; }
    this.wake();
  }
  /** Show where the held object goes back to. */
  home(show: boolean) { this.beckon = show; this.wake(); }

  grab() { const t = this.held(); if (t) { this.grabbed = true; t.facing = false; t.vx = t.vy = 0; } }
  /** Turn it back to the way it was first held, so its trick can be seen. */
  face() { const t = this.held(); if (t) { t.facing = true; t.vx = t.vy = 0; this.wake(); } }
  turn(dx: number, dy: number) {
    const t = this.held();
    if (!t) return;
    t.spin.premultiply(new T.Quaternion().setFromAxisAngle(yAxis, dx * 0.0085)).premultiply(new T.Quaternion().setFromAxisAngle(xAxis, dy * 0.0085)).normalize();
    this.wake();
  }
  /** Let go with the speed the finger had, in pixels a second. */
  release(vx: number, vy: number) { const t = this.held(); this.grabbed = false; if (t && !this.o.calm) { t.vx = vx; t.vy = vy; this.wake(); } }
  gaze(x: number, y: number) { const t = this.held(); if (t?.look) { t.gaze.set(x, y); this.wake(); } }
  /** Is this point of the window on the held object? */
  hit(x: number, y: number) {
    const t = this.held();
    if (!t || !this.area) return false;
    const a = this.area.getBoundingClientRect();
    return this.under(x, y) !== undefined || Math.hypot(x - a.left - a.width / 2, y - a.top - a.height / 2) < (t.grip.size.length() / 2) * this.fit(t, a) * 0.82;
  }
  /** Which part of the held object is at this point of the window, if any. */
  under(x: number, y: number) {
    const t = this.held();
    if (!t || !this.aloft) return;
    const v = this.view();
    this.ray.setFromCamera(this.temp3.set(((x + v.left - v.x) / v.w) * 2 - 1, 1 - ((y + v.top - v.y) / v.h) * 2), this.cam);
    let o: T.Object3D | null = this.ray.intersectObject(t.root, true)[0]?.object ?? null;
    while (o && o !== t.root && (!o.name || /mesh$/.test(o.name))) o = o.parent; // a mesh hangs one level under the part it belongs to
    return o ? o.name || t.id : undefined;
  }
  /** What a tap on the held object does. It is told which part was tapped. Returns how to stop listening. */
  onTap(act: (part: string) => void) { this.tapped = act; return () => { if (this.tapped === act) this.tapped = undefined; }; }
  /** Was that a tap on the object? */
  tap(x: number, y: number) {
    const part = this.under(x, y);
    if (part) this.tapped?.(part);
    return !!part;
  }
  /** The box the held object fills on the window, or one of its parts, in pixels. */
  where(part?: string) {
    const t = this.held(), o = t && (part ? Stage.part(t, part)?.o : t.root);
    if (!o) return;
    const v = this.view(), box = new T.Box3().setFromObject(o, true);
    return { left: box.min.x - v.left, right: box.max.x - v.left, top: -box.max.y - v.top, bottom: -box.min.y - v.top };
  }
  private ray = new T.Raycaster();

  /** Ask something of an object's moving parts, such as the drill's trigger. */
  set(id: string, knob: string, value: number) { const t = this.things.get(id); if (t) { t.knobs[knob] = value; this.wake(); } }

  private held() { return this.holding ? this.things.get(this.holding) : undefined; }
  private fit(t: Thing, a: { width: number; height: number }) {
    // Long thin things may use the whole width, round ones stop short of the edge
    const { x, y, z } = t.grip.size;
    return (t.room ?? 1) * Math.min((a.width * 0.86) / Math.max(x, z), (a.height * 0.8) / Math.max(y, z), (Math.min(a.width, a.height) * 1.24) / t.grip.size.length());
  }

  // ── Drawing ──

  /** The place an object leaves empty: its own shape, painted flat on the table as on a tool board. */
  private trace(t: Thing) {
    const g = new T.Group();
    const flat = (paint: T.Material, x: number, y: number, order: number) => {
      const copy = t.body.clone(true);
      copy.traverse((m) => { if (m instanceof T.Mesh) { m.material = paint; m.renderOrder = order; m.castShadow = m.receiveShadow = false; } });
      const holder = new T.Group();
      holder.add(copy);
      holder.position.set(x, y, 0);
      holder.scale.set(t.at.s, t.at.s, 1e-4);
      g.add(holder);
    };
    for (let i = 0; i < 8; i++) flat(this.edge, Math.cos((i * Math.PI) / 4) * 1.6, Math.sin((i * Math.PI) / 4) * 1.6, 2);
    flat(this.inside, 0, 0, 3);
    g.quaternion.copy(t.rest);
    t.outline = g;
    this.over.add(g);
  }

  wake = () => {
    if (this.raf || this.dead) return;
    clearTimeout(this.later);
    this.sharp = false;
    this.last = 0;
    this.raf = requestAnimationFrame(this.tick);
  };
  draw = this.wake;
  private scrolled = () => { if (this.aloft || this.stale) this.wake(); }; // otherwise the canvas moves with the page, and is right already

  private tick = (time: number) => {
    this.raf = 0;
    const gap = this.last ? (time - this.last) / 1000 : 1 / 60, dt = Math.min(gap, 1 / 20);
    const moving = this.step(dt);
    if (moving) this.sharp = false;
    this.render(!moving);
    if (this.last && time > this.busy) this.pace(gap);
    this.last = moving ? time : 0;
    if (moving) this.raf = requestAnimationFrame(this.tick);
    else if (!this.sharp && this.quality[this.aloft ? "hand" : "table"] < 1) this.later = setTimeout(() => { this.sharp = true; if (!this.raf && !this.dead) this.raf = requestAnimationFrame(this.tick); }, 300);
  };

  /** Too slow for this machine: draw fewer pixels rather than fewer frames. */
  private pace(gap: number) {
    const where = this.aloft ? "hand" : "table"; // on the table only the light moves: 30 frames a second will do, and a blurred picture will not
    this.slow = gap > (this.aloft ? 0.024 : 0.036) && gap < 0.4 ? this.slow + 1 : Math.max(0, this.slow - 0.5);
    if (this.slow > 14 && this.quality[where] > 0.5) { this.quality[where] -= 0.25; this.slow = -20; }
  }

  private step(dt: number) {
    const calm = this.o.calm;
    let moving = false, others = false; // others: something is on its way back while the next one comes up
    if (this.awake && !calm) {
      this.awake += dt;
      const { x, y } = this.aim, to = this.holding ? sunAt(x * 0.8, Math.max(0.25, y), this.temp3) : sunAt(x, y, this.temp3); // what you hold is always lit from above
      this.now.lerp(to, 1 - Math.exp(-dt / Math.max(0.09, 0.85 * Math.exp(-this.awake * 1.1))));
      if (this.now.distanceTo(to) > 0.0008) moving = true;
    }
    for (const t of this.things.values()) {
      for (const s of [t.up, t.near, t.down, t.mess, t.dim]) if (s.step(calm ? 1 : dt)) moving = true;
      if (Math.abs(t.vx) + Math.abs(t.vy) > 4 && !this.grabbed) {
        const dx = t.vx * dt, dy = t.vy * dt, fade = Math.exp(-dt * 2.6);
        t.spin.premultiply(new T.Quaternion().setFromAxisAngle(yAxis, dx * 0.0085)).premultiply(new T.Quaternion().setFromAxisAngle(xAxis, dy * 0.0085)).normalize();
        t.vx *= fade; t.vy *= fade; moving = true;
      }
      if (t.facing) {
        t.spin.slerp(straight, calm ? 1 : 1 - Math.exp(-dt * 7));
        if (t.spin.angleTo(straight) < 0.002) { t.spin.identity(); t.facing = false; }
        moving = true;
      }
      if (t.rig?.(t, dt, calm)) moving = true;
      if (t.look) {
        const to = turn(-t.gaze.y * 21, t.gaze.x * 36, 0).multiply(t.pose3);
        if (t.held.angleTo(to) > 0.002) { t.held.slerp(to, calm ? 1 : 1 - Math.exp(-dt * 7)); moving = true; }
      }
      this.pose(t);
      if (this.holding && t.id !== this.holding && t.up.x > 0.004) others = true;
    }
    const lifted = this.held();
    if (lifted && !this.finer && lifted.up.x > 0.97) { this.finer = true; void this.refine(lifted); } // not on the way up: unpacking it takes a moment
    this.mark.to = lifted && (lifted.up.x > 0.8 || others) && !this.beckon ? 0 : 1; // plain to see on the way up and on the way back, and gone in between and from one to the next
    if (this.mark.step(calm ? 1 : dt)) moving = true;
    this.edge.color.copy(this.page).lerp(this.accent, this.mark.x);
    this.inside.color.copy(this.page).lerp(this.tint, this.mark.x);
    if (this.aloft) {
      let out = 0;
      for (const t of this.things.values()) if (t.id === this.holding || t.up.x > 0.004) out++; else this.settle(t);
      if (!out) { this.aloft = false; this.slow = 0; }
    }
    return moving;
  }

  private pose(t: Thing) {
    const p = t.up.x, s0 = t.at.s, z0 = (t.size.z * s0) / 2, h = t.hand;
    let { x, y } = t.at, z = z0 + t.near.x * 20 - t.down.x * 13, s = s0 * (1 + 0.018 * t.near.x);
    if (this.holding === t.id && this.area?.isConnected) {
      const a = this.area.getBoundingClientRect();
      const fit = this.fit(t, a), most = Math.min((a.width * 0.94) / t.grip.size.x, (a.height * 0.9) / t.grip.size.y); // a trick may make it bigger, but not past the edge
      Object.assign(h, { x: a.left + a.width / 2, y: a.top + a.height / 2, tall: a.height / (t.grip.size.y * fit), s: t.grow > 1 ? Math.max(fit, Math.min(fit * t.grow, most)) : fit * t.grow });
    }
    t.root.quaternion.copy(t.rest);
    if (p > 0.0005) {
      const v = this.view();
      x += (h.x + v.left - x) * p; y += (-h.y - v.top + t.hop - y) * p; z += (HAND - z) * p; s += (h.s - s) * p;
      this.temp.copy(t.twist).multiply(t.spin).multiply(t.held);
      if (t.whirl) this.temp.multiply(this.temp2.setFromAxisAngle(zAxis, t.whirl));
      t.root.quaternion.slerp(this.temp, Math.min(1, p));
      if (t.left) { const off = this.temp4.copy(t.grip.mid).applyQuaternion(t.root.quaternion).multiplyScalar(-s * p); x += off.x; y += off.y; } // its own middle, not the crumbs' too
    }
    const m = t.mess.x * (1 - Math.min(1, p)); // whatever happens on the table, it does not happen to what you hold
    if (m > 0.0005) {
      x += t.fling.x * m; y += t.fling.y * m; z += Math.sin(Math.min(1, m) * Math.PI) * 150 + (t.fling.z + Math.abs(t.fling.turn.x) * z0) * m;
      t.root.quaternion.slerp(t.fling.turn, Math.min(1, m));
    }
    t.root.position.set(x, y, z);
    t.root.scale.setScalar(s);
    t.shade.material.userData.lift.value = Math.min(1, Math.max(0, z - z0) / 34 + m * 5);
    if (t.outline) { t.outline.position.set(t.at.x, t.at.y, 1); t.outline.visible = p > 0.02; }
  }
  private temp = new T.Quaternion();
  private temp2 = new T.Quaternion();
  private temp3 = new T.Vector2();
  private temp4 = new T.Vector3();

  /** Words beside or under the object get bare page behind them: the table fades out just before they start. */
  private bare(v: View, opacity: number) {
    const a = this.area?.isConnected ? this.area.getBoundingClientRect() : undefined, { clear } = this;
    clear.visible = !!a;
    if (!a) return;
    const under = a.right > v.w - 40, fade = under ? 36 : FADE;
    const from = under ? v.top + Math.max(a.bottom, -SPARE) : v.left + a.right - fade, long = (under ? v.y + v.h : v.x + v.w) - from, wide = under ? v.w : v.h;
    clear.material.opacity = opacity;
    clear.material.alphaMap!.repeat.set(long / fade, wide / 64);
    if (under) clear.position.set(v.x + v.w / 2, -(from + long / 2), 1000);
    else clear.position.set(from + long / 2, -(v.y + v.h / 2), 1000);
    clear.rotation.z = under ? -Math.PI / 2 : 0;
    clear.scale.set(long, wide, 1);
  }

  /** Bare page over all that has been drawn so far. */
  private lay(v: View, opacity: number) {
    this.wash.material.opacity = opacity;
    this.bare(v, opacity);
    this.cam.layers.set(0);
    this.r.render(this.over, this.cam);
  }

  /** The part of the table the canvas shows, and where the window's corner is, in table pixels, y down. */
  private view(): View {
    const t = this.o.table.getBoundingClientRect(), { w, h } = pane();
    const corner = { left: -t.left, top: -t.top }, over = this.o.table.offsetTop; // what lies above the table: a phone's menu
    if (this.aloft) return { ...corner, x: -t.left, y: -t.top - SPARE, w, h: h + SPARE * 2 };
    const side = Math.max(0, Math.min(OVERHANG, (document.documentElement.clientWidth - t.width) / 2)); // on a wide window there is page beside the table for a shadow to fall on
    return { ...corner, x: -side, y: -over, w: t.width + side * 2, h: t.height + over + OVERHANG };
  }

  private fitCanvas({ x, y, w, h }: View) {
    const c = this.o.canvas, most = Math.min(Math.max(devicePixelRatio, 1.5), this.aloft ? 3 : 2, Math.sqrt(this.o.budget / (w * h))); // at least 1.5, or edges look cut with scissors
    const dpr = Math.max(0.75, most * (this.sharp ? 1 : this.quality[this.aloft ? "hand" : "table"]));
    Object.assign(c.style, { left: `${x}px`, top: `${y}px`, zIndex: this.aloft ? "40" : "2" });
    const s = this.size;
    if (s.w === w && s.h === h && s.dpr === dpr) return;
    this.size = { w, h, dpr };
    this.r.setPixelRatio(dpr);
    this.r.setSize(w, h);
    this.stale = true; // that wiped it
  }

  /** While things move, only the part on screen is redrawn. The rest catches up once they are `still`. */
  private render(still: boolean) {
    const { r, cam } = this, v = this.view();
    if (!v.w || !v.h) return;
    this.fitCanvas(v);
    Object.assign(cam, { left: v.x, right: v.x + v.w, top: -v.y, bottom: -v.y - v.h });
    cam.updateProjectionMatrix();

    const dir = new T.Vector3(this.now.x, this.now.y, 1).normalize();
    this.sun.position.copy(this.sun.target.position).addScaledVector(dir, REACH);
    const low = 1 - Math.min(1, Math.asin(dir.z) / 1.1);
    this.sun.color.setRGB(1, 0.95 - 0.13 * low, 0.87 - 0.28 * low);
    this.light.sun.copy(this.sun.color).multiplyScalar(2.3);
    this.o.onSun(-this.now.x, this.now.y);

    const from = Math.max(0, v.top - v.y - 320), to = Math.min(v.h, v.top - v.y + pane().h + 320); // of the canvas, from its top
    if (!this.aloft && to <= from) { this.stale = true; return; } // out of sight, so it can wait
    const all = this.aloft || this.stale || still, top = all ? 0 : from, bottom = all ? v.h : to;
    this.stale = false;
    r.setScissorTest(true);
    r.setScissor(0, v.h - bottom, v.w, bottom - top);

    this.floor.position.set(v.x + v.w / 2, -(v.y + v.h / 2), -0.6); // just under the objects, or it would be drawn over thin ones, such as paper
    this.floor.scale.set(v.w, v.h, 1);
    this.wash.position.set(v.x + v.w / 2, -(v.y + v.h / 2), 1000);
    this.wash.scale.set(v.w, v.h, 1);

    let raised = 0;
    const air: Thing[] = [];
    for (const t of this.things.values()) {
      const y = -t.root.position.y, home = -t.at.y, reach = (t.size.length() / 2) * t.at.s * 3 + 60, up = t.up.x > 0.004, near = (at: number) => at > v.y + top - reach && at < v.y + bottom + reach;
      t.root.visible = up || near(y);
      t.shade.visible = near(home);
      if (t.left) t.left.visible = t.shade.visible;
      if (up) air.push(t);
      t.root.traverse((m) => {
        if (up) m.layers.enable(t.layer);
        if (m instanceof T.Mesh) m.material.aoMapIntensity = 1 - 0.35 * Math.min(1, t.up.x); // the shade baked into it was the table's too, and in the hand there is no table under it
      });
      raised = Math.max(raised, t.up.x);
    }
    const veil = Math.min(1, raised * 1.15); // how much of the table is hidden behind what is held
    this.frame(dir, veil < 1);
    cam.layers.set(0);
    r.shadowMap.needsUpdate = true;
    r.clear();
    if (veil < 1) r.render(this.scene, cam);
    air.sort((a, b) => b.dim.x - a.dim.x); // the more it has faded, the deeper it lies
    air.forEach((t, i) => {
      this.lay(v, i ? 1 - (1 - air[i - 1].dim.x) / Math.max(0.004, 1 - t.dim.x) : veil);
      for (const o of air) if (o.outline) o.outline.visible = false; // once is enough: they are painted on the table, under all that is in the air
      r.clearDepth();
      if (air.length > 1) r.shadowMap.needsUpdate = true; // its own shadows on itself, not those of its neighbour
      cam.layers.set(t.layer);
      r.render(this.scene, cam);
    });
    const front = air.at(-1);
    if (front && front.dim.x > 0.002) this.lay(v, front.dim.x);
    if (all) for (const t of this.things.values()) if (!t.shown && t.root.visible) { t.shown = true; this.o.onShown(t.id); }
  }
}
