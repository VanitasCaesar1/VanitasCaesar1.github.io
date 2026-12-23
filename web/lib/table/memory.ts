// What a visitor has picked up so far, kept in their own browser and nowhere else. The elephant reads it out.
import { places } from "./layout";

const KEY = "picked-up", none: string[] = [], heard = new Set<() => void>();
let kept: string[] | undefined;

function read(): string[] {
  try { return (JSON.parse(localStorage.getItem(KEY) ?? "[]") as string[]).filter((id) => places[id]); } catch { return none; }
}
function keep(ids: string[]) {
  kept = ids;
  try { if (ids.length) localStorage.setItem(KEY, JSON.stringify(ids)); else localStorage.removeItem(KEY); } catch {} // private windows may refuse
  heard.forEach((tell) => tell());
}

export const memory = {
  all: () => (kept ??= read()),
  none: () => none,
  listen: (tell: () => void) => { heard.add(tell); return () => { heard.delete(tell); }; },
  add(id: string) { if (!memory.all().includes(id)) keep([...memory.all(), id]); },
  clear: () => keep([]),
};
