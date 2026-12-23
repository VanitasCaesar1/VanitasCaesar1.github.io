// Photographs the objects on the table one at a time, exactly as the live version first draws them. The page shows these
// pictures until the 3D is up, and for good where there is none. A tiny blurred copy of each goes into the page itself,
// so that no object is ever missing while its picture loads. It also takes the outline on the 404 page and og.png.
// Usage: run the dev server (cd web && npm run dev), then: node scripts/shoot-table.mjs [http://localhost:3000]
// Only the blurred copies, from the pictures there are: node scripts/shoot-table.mjs --blur
import { readFileSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname, base = process.argv[2] ?? "http://localhost:3000";
const need = createRequire(join(root, "web/"));
const { webkit } = need("playwright-core");
const sharp = need("sharp");
const out = join(root, "web/public/table"), list = join(root, "web/lib/table/models.json");
const models = JSON.parse(readFileSync(list, "utf8"));

const blur = async (picture) => {
  const { width, height } = await sharp(picture).metadata();
  const tiny = await sharp(picture).resize(width > height * 2 ? 112 : 56).blur(1.2).webp({ quality: 30, alphaQuality: 60, effort: 6 }).toBuffer(); // blurred here, because browsers enlarge a small sharp copy in blocks
  return `data:image/webp;base64,${tiny.toString("base64")}`;
};
const save = () => writeFileSync(list, JSON.stringify(models, null, 2).replace(/\[\s+([-\d.]+),\s+([-\d.]+),\s+([-\d.]+),\s+([-\d.]+)\s+\]/g, "[$1, $2, $3, $4]") + "\n");
if (process.argv.includes("--blur")) {
  for (const id of Object.keys(models)) models[id].blur = await blur(join(out, `${id}.webp`));
  save();
  process.exit();
}

const browser = await webkit.launch();
const live = async (viewport, deviceScaleFactor) => {
  const page = await browser.newPage({ viewport, deviceScaleFactor });
  page.on("pageerror", (e) => console.error(e.message));
  await page.goto(base);
  await page.waitForFunction(() => window.stage && document.querySelectorAll("[data-live]").length === document.querySelectorAll("[data-id]").length, null, { timeout: 60000 });
  return page;
};

/** Cut a picture down to what is in it. Returns the file and where it was cut from. The table is 1760 wide here and drawn at 2x; the
 *  picture is kept at 1.5x of a table 1440 wide: it is only on screen for a moment, and shrinking it smooths the grain in the
 *  shadows, which would otherwise be half of the file. */
async function trim(png) {
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let [x0, y0, x1, y1] = [info.width, info.height, 0, 0];
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) if (data[(y * info.width + x) * 4 + 3] > 3) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const box = { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
  return { box, webp: await sharp(png).extract(box).resize(Math.round((box.width * 0.75 * 1440) / 1760)).webp({ quality: 76, alphaQuality: 80, effort: 6 }).toBuffer() };
}

// ── One object at a time, in the light the page wakes up in ──
const page = await live({ width: 2160, height: 2200 }, 2); // wide enough that no shadow reaches the window's edge
const shots = await page.evaluate(async () => {
  const s = window.stage, all = s.things, table = s.o.table.getBoundingClientRect(), pictures = {};
  cancelAnimationFrame(s.raf);
  s.raf = 1; // it stands still from here on
  s.o.budget = 1e9;
  s.now.set(-1.263, 0.69); // DAWN, in stage.ts
  const only = (id) => { for (const [k, t] of all) for (const part of [t.root, t.shade, t.left]) if (part) part.visible = k === id; };
  const v = s.view(); // where the canvas starts, seen from the table's corner
  const cut = (x, y, w, h) => {
    const dpr = s.size.dpr, c = Object.assign(document.createElement("canvas"), { width: Math.round(w * dpr), height: Math.round(h * dpr) });
    c.getContext("2d").drawImage(s.o.canvas, Math.round((x - v.x) * dpr), Math.round((y - v.y) * dpr), c.width, c.height, 0, 0, c.width, c.height);
    return { url: c.toDataURL("image/png"), dpr };
  };
  for (const [id, t] of all) {
    only(id);
    s.things = new Map([[id, t]]);
    s.render(true);
    const slot = t.slot.getBoundingClientRect(), room = 260, x = Math.max(v.x, slot.left - table.left - room), y = Math.max(v.y, slot.top - table.top - room);
    pictures[id] = { ...cut(x, y, slot.width + room * 2, slot.height + room * 2), x: x - slot.left + table.left, y: y - slot.top + table.top, w: slot.width };
  }
  // The place the wrench leaves empty
  const t = all.get("torq"), slot = t.slot.getBoundingClientRect();
  s.trace(t);
  t.outline.position.set(t.at.x, t.at.y, 1);
  s.wash.visible = s.clear.visible = false;
  s.cam.layers.set(0);
  s.r.clear();
  s.r.render(s.over, s.cam);
  pictures.gone = cut(slot.left - table.left - 20, slot.top - table.top - 20, slot.width + 40, slot.height + 40);
  return pictures;
});
let total = 0;
for (const [id, p] of Object.entries(shots)) {
  const { box, webp } = await trim(Buffer.from(p.url.split(",")[1], "base64"));
  writeFileSync(join(out, `${id}.webp`), webp);
  total += webp.length;
  if (id !== "gone") models[id].blur = await blur(webp);
  if (id !== "gone") models[id].still = [(p.x + box.left / p.dpr) / p.w, (p.y + box.top / p.dpr) / p.w, box.width / p.dpr / p.w, box.height / p.dpr / p.w].map((n) => +n.toFixed(4));
  console.log(id.padEnd(15), `${box.width}x${box.height}`.padEnd(11), `${Math.round(webp.length / 1024)} KB`);
}
save();
console.log("all of them    ", `${Math.round(total / 1024)} KB`);
await page.close();

// ── The picture that goes with a link to the page ──
const card = await live({ width: 1360, height: 714 }, 2);
await card.evaluate(() => { document.querySelector(".top").style.display = "none"; window.stage.point(-0.62, 0.3); });
await card.waitForTimeout(4500);
await card.addStyleTag({ content: "nextjs-portal, [data-retouche] { display: none }" });
await sharp(await card.screenshot()).resize(1200, 630).png({ palette: true, quality: 92, effort: 8 }).toFile(join(root, "web/public/assets/img/og.png"));
console.log("og.png         ", `${Math.round(statSync(join(root, "web/public/assets/img/og.png")).size / 1024)} KB`);
await browser.close();
