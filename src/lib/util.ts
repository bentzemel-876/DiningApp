import { HIDDEN_ITEMS, MACROS } from "./constants";
import type { LogEntry, Macro, Macros, MenuItem } from "./types";

export const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
export const fmt = (n: number) => Math.round(n).toLocaleString();
export const r1 = (n: number) => Math.round(n * 10) / 10;

export function localDate(d = new Date()) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export function isHidden(item: MenuItem) {
  return HIDDEN_ITEMS.has(norm(item.name));
}

/** Which macro values the site did not post for this item. */
export function missingMacros(item: MenuItem): Macro[] {
  return MACROS.filter((m) => item[m.field] == null).map((m) => m.key);
}

export function perServing(item: MenuItem, est: Partial<Record<Macro, number | null>>): Record<Macro, number | null> {
  const out = {} as Record<Macro, number | null>;
  for (const m of MACROS) {
    const posted = item[m.field] as number | null;
    out[m.key] = posted != null ? posted : est[m.key] ?? null;
  }
  return out;
}

export function scale(per: Record<Macro, number | null>, servings: number): Macros | null {
  const out = {} as Macros;
  for (const m of MACROS) {
    const v = per[m.key];
    if (v == null) return null;
    out[m.key] = v * servings;
  }
  return out;
}

export function totals(entries: LogEntry[]) {
  const t = { cal: 0, p: 0, c: 0, f: 0, fib: 0, estCal: 0 };
  for (const e of entries) {
    for (const m of MACROS) t[m.key] += e.mac[m.key] || 0;
    if (e.est.includes("cal")) t.estCal += e.mac.cal;
  }
  return t;
}

/** Meal to open by default, based on the clock. */
export function mealByClock(available: string[]) {
  const now = new Date();
  const h = now.getHours() + now.getMinutes() / 60;
  const want = h < 10.5 ? ["Breakfast", "Brunch"] : h < 15 ? ["Brunch", "Lunch"] : ["Dinner"];
  return want.find((m) => available.includes(m)) ?? available[available.length - 1] ?? null;
}

const SIDE_STATIONS = /beverage|drink|refresher|juice|coffee|tea\b|bakery|baked|dessert|sweet|treat|soup|cereal|condiment|toppings|fruit|yogurt/i;

/**
 * Station order: pinned first, then "entree" stations ranked by average protein,
 * then drinks, desserts, bakery, soup and similar sides.
 */
export function orderStations(stations: { name: string; items: MenuItem[] }[], pinned: Set<string>) {
  const score = (s: { name: string; items: MenuItem[] }) => {
    const prot = s.items.map((i) => i.protein_g).filter((x): x is number => x != null);
    const avg = prot.length ? prot.reduce((a, b) => a + b, 0) / prot.length : 0;
    return (pinned.has(s.name) ? 2000 : 0) + (SIDE_STATIONS.test(s.name) ? 0 : 1000) + avg;
  };
  return [...stations].sort((a, b) => score(b) - score(a));
}
