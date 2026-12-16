import type { Macro, MenuItem, Targets } from "./types";

export const HALLS: [slug: string, name: string][] = [
  ["bursley", "Bursley"],
  ["east-quad", "East Quad"],
  ["markley", "Markley"],
  ["mosher-jordan", "Mosher-Jordan"],
  ["north-quad", "North Quad"],
  ["south-quad", "South Quad"],
  ["twigs-at-oxford", "Twigs at Oxford"],
  ["wolverine-village-dining-hall", "Wolverine Village"],
];
export const HALL_NAME: Record<string, string> = Object.fromEntries(HALLS);
export const HALL_SLUGS = new Set(HALLS.map(([s]) => s));

export const MEAL_ORDER = ["Breakfast", "Brunch", "Lunch", "Dinner"];

/** Rows on the site that are not food. */
export const HIDDEN_ITEMS = new Set(["no service at this time"]);

export const MACROS: { key: Macro; field: keyof MenuItem; label: string; unit: string }[] = [
  { key: "cal", field: "calories", label: "Cal", unit: "" },
  { key: "p", field: "protein_g", label: "Protein", unit: "g" },
  { key: "c", field: "carbs_g", label: "Carbs", unit: "g" },
  { key: "f", field: "fat_g", label: "Fat", unit: "g" },
  { key: "fib", field: "fiber_g", label: "Fiber", unit: "g" },
];

export const DEFAULT_TARGETS: Targets = { cal: 2000, p: 150, fatMin: null, fatMax: null, fib: 30 };

export const SERVING_PRESETS = [0.5, 1, 2, 3, 4];
