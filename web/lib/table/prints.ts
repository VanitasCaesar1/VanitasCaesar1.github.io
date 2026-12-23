// What the page itself draws on the objects: a name on the billboard, and the label on the back of my picture.
import contributions from "../contributions.json";

type Pen = CanvasRenderingContext2D;
const face = () => getComputedStyle(document.body).fontFamily;
const set = (g: Pen, weight: number, size: number, spacing = 0) => { g.font = `${weight} ${size}px ${face()}`; g.letterSpacing = `${spacing}px`; };
const canvas = (width: number, height: number, draw: (g: Pen) => void) => {
  const c = Object.assign(document.createElement("canvas"), { width, height });
  draw(c.getContext("2d")!);
  return c;
};

/** Paper over a stretch of a print, from what is just above and just below it. Rain runs the same way. */
function mend(g: Pen, x: number, y: number, w: number, h: number) {
  const strip = (from: number, fade: boolean) => canvas(w, h, (q) => {
    q.drawImage(g.canvas, x, from, w, 5, 0, 0, w, h);
    if (!fade) return;
    const ramp = q.createLinearGradient(0, 0, 0, h);
    ramp.addColorStop(0, "#0000"); ramp.addColorStop(1, "#000");
    q.globalCompositeOperation = "destination-in";
    q.fillStyle = ramp;
    q.fillRect(0, 0, w, h);
  });
  const above = strip(y - 5, false), below = strip(y + h, true);
  g.drawImage(above, x, y);
  g.drawImage(below, x, y);
}

export const BOARD = [1600, 800] as const;
/** The board, with somebody's name on it. The rest of the sheet stays as the weather left it. */
export function poster(g: Pen, name: string) {
  if (!name) return;
  const [w, h] = BOARD, left = 882;
  // The same worn cream as the 1: a piece of it, mirrored both ways so it can repeat
  const cream = g.createPattern(canvas(232, 600, (q) => {
    for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { q.setTransform(sx, 0, 0, sy, sx < 0 ? 232 : 0, sy < 0 ? 600 : 0); q.drawImage(g.canvas, 587, 236, 116, 300, 0, 0, 116, 300); }
  }), "repeat")!;
  mend(g, 868, 166, 660, 222); // the old line
  mend(g, 1180, 424, 44, 72); // and a tear in the seam that would fall in the new one
  g.fillStyle = cream;
  let size = 172;
  do set(g, 800, (size -= 4), -1.5); while (g.measureText(name).width > 650 && size > 28);
  g.fillText(name, left, 262);
  set(g, 800, 76, -1);
  g.fillText("until someone", left, 366);
  g.fillText("pays $1 more", left, 452);
  // Under its lamps: four pools of light down the paper, and dusk in between
  g.fillStyle = "rgb(40 10 20 / .16)";
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = "soft-light";
  for (const x of [200, 600, 1000, 1400]) {
    const pool = g.createRadialGradient(x, 14, 0, x, 80, 480);
    pool.addColorStop(0, "rgb(255 236 190 / .95)"); pool.addColorStop(0.45, "rgb(255 220 160 / .45)"); pool.addColorStop(1, "rgb(255 214 150 / 0)");
    g.fillStyle = pool;
    g.fillRect(0, 0, w, h);
  }
  g.globalCompositeOperation = "source-over";
}

export const LABEL = [1600, 1200] as const;
const month = (d: Date) => d.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
/** Framers write on the back what a picture is. This one is a year of work, a square a day. */
export function label(g: Pen) {
  const [w, h] = LABEL, side = 104, ink = "#4b0b2c", from = new Date(`${contributions.start}T00:00:00Z`), last = new Date(from.getTime() + (contributions.counts.length - 1) * 864e5);
  // Typed on a printed form: a double rule round the edge, as gallery labels have
  g.strokeStyle = g.fillStyle = ink;
  g.lineWidth = 5;
  g.strokeRect(40, 40, w - 80, h - 80);
  g.lineWidth = 2;
  g.strokeRect(54, 54, w - 108, h - 108);
  g.textBaseline = "alphabetic";
  set(g, 600, 112, -2);
  g.fillText("Chakravarthi Chintapatla", side, 224);
  set(g, 400, 70);
  g.fillText("A year of work, a square a day", side, 328);
  // Fifty-three weeks side by side, Sunday on top
  const weeks = Math.ceil(contributions.counts.length / 7), step = (w - side * 2) / weeks, box = step * 0.82, top = 440, tall = 1.5;
  contributions.counts.forEach((n, i) => {
    g.globalAlpha = n ? 0.2 + 0.8 * Math.min(1, Math.sqrt(n) / 7) : 0.07;
    g.fillRect(side + Math.floor(i / 7) * step, top + (i % 7) * step * tall, box, step * tall - (step - box));
  });
  g.globalAlpha = 1;
  const under = top + step * tall * 7 + 118;
  set(g, 600, 104, -1);
  const total = contributions.total.toLocaleString("en-US");
  g.fillText(total, side, under + 24);
  const wide = g.measureText(`${total} `).width;
  set(g, 400, 70);
  g.fillText("contributions on GitHub", side + wide, under + 24);
  g.fillText(`${month(from)} to ${month(last)}`, side, under + 128);
}
