// Photographs every project's live website for the portfolio, so the pictures on it are never old.
// Usage: node scripts/shoot-sites.mjs [name…]   (all of them when none is named; needs Playwright's WebKit)
//        node scripts/shoot-sites.mjs --index    (only re-reads the pictures, after you changed one by hand)
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const need = createRequire(join(root, "web/"));
const { webkit } = need("playwright-core");
const sharp = need("sharp");
const out = join(root, "web/public/work");
mkdirSync(out, { recursive: true });

const desk = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 };

// `scroll` is how far down the page the picture is taken, `wait` how long its entrance needs. `end` takes it where the
// section with these words in its heading ends, for one that sits deep in a page that still grows and shrinks.
const shots = [
  { name: "borrro", url: "https://borrro.com", width: 1600 },
  { name: "borrro-price", url: "https://borrro.com", scroll: 930, width: 1600 },
  { name: "borrro-street", url: "https://borrro.com", scroll: 4440, width: 1600 },
  { name: "borrro-trust", url: "https://borrro.com", scroll: 7260, width: 1600 },
  { name: "treato", url: "https://treato.cloud", width: 1600 },
  { name: "treato-family", url: "https://treato.cloud", scroll: 1076, width: 1600 },
  { name: "treato-desk", url: "https://treato.cloud", end: "The front desk", width: 1600 },
  { name: "torq", url: "https://torq.vestapowered.in/", width: 1280 },
  { name: "lullaby", url: "https://vanitascaesar1.github.io/lullaby/", width: 1280 },
  // The site first offers the visitor's own city. Global keeps that out of the picture.
  { name: "hoarding", url: "https://hoarding.top", width: 1280, first: (p) => p.getByRole("dialog").getByText("Global", { exact: true }).first().click(), wait: 7000 },
  { name: "tabcn", url: "https://vanitascaesar1.github.io/tabcn/", width: 1280 },
  { name: "persona", url: "https://vanitascaesar1.github.io/persona/", width: 1280 },
  { name: "expo-hot-toast", url: "https://vanitascaesar1.github.io/expo-hot-toast/", width: 1280 },
  { name: "cyber", url: "https://cyber.vestapowered.in/", width: 1280, wait: 2300 },
  { name: "arcade", url: "https://vestapowered.in", width: 1280 },
];

const wanted = process.argv.slice(2);
const queue = shots.filter((s) => !wanted.length || wanted.includes(s.name));
const browser = queue.length ? await webkit.launch() : null;
const failed = [];

async function shoot({ name, url, scroll = 0, end, width, first, wait = 3500 }) {
  const context = await browser.newContext({ ...desk, colorScheme: "light" });
  const page = await context.newPage();
  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 25_000 });
    await page.waitForLoadState("load", { timeout: 8_000 }).catch(() => {}); // a slow third-party file is no reason to stop
    await page.waitForTimeout(first ? 3500 : 1200);
    if (first) await first(page);
    if (end) scroll = await page.evaluate((words) => {
      const heading = [...document.querySelectorAll("h2")].find((h) => h.textContent.replace(/\s+/g, " ").includes(words));
      return Math.round(heading.closest("section").getBoundingClientRect().bottom + scrollY - innerHeight);
    }, end);
    // In steps, as a person scrolls, because the pages draw as they go
    for (let y = 240; y < scroll + 240; y += 240) {
      await page.evaluate((to) => scrollTo({ top: to, behavior: "instant" }), Math.min(y, scroll));
      await page.waitForTimeout(24);
    }
    await page.waitForTimeout(wait);
    const png = await page.screenshot({ timeout: 15_000 });
    const { size } = await sharp(png).resize({ width }).webp({ quality: 82 }).toFile(join(out, `${name}.webp`));
    console.log(`${name}: ${Math.round(size / 1024)} KB`);
  } catch (e) {
    failed.push(name);
    console.error(`${name}: ${e.message.split("\n")[0]}`);
  } finally {
    await context.close();
  }
}

await Promise.all([1, 2, 3].map(async () => { while (queue.length) await shoot(queue.shift()); }));
await browser?.close();

// The size of every picture and a tiny blurred copy, so the page can hold its place while it loads. And the day they
// were taken, which the page tells its visitors: a new one only once every site has been photographed again.
const indexFile = join(root, "web/lib/shots.json"), pictures = {};
const taken = wanted.length || failed.length ? JSON.parse(readFileSync(indexFile, "utf8")).taken : new Date().toLocaleDateString("sv-SE");
for (const file of readdirSync(out).filter((f) => f.endsWith(".webp")).sort()) {
  const picture = sharp(join(out, file)), { width: w, height: h } = await picture.metadata();
  const tiny = await picture.resize(56).blur(3).webp({ quality: 30 }).toBuffer(); // blurred here, because browsers enlarge a small sharp copy in blocks
  pictures[file.slice(0, -5)] = { w, h, blur: `data:image/webp;base64,${tiny.toString("base64")}` };
}
writeFileSync(indexFile, JSON.stringify({ taken, pictures }, null, 2) + "\n");
if (failed.length) { console.error(`Not updated: ${failed.join(", ")}`); process.exitCode = 1; }
