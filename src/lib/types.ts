export type Macro = "cal" | "p" | "c" | "f" | "fib";
export type Macros = Record<Macro, number>;

/** One item as posted by Michigan Dining (per serving). null = not posted. */
export interface MenuItem {
  hall: string;
  date: string;
  meal: string;
  station: string;
  name: string;
  serving_size: string | null;
  calories: number | null;
  protein_g: number | null;
  carbs_g: number | null;
  fat_g: number | null;
  fiber_g: number | null;
  nutrition_complete: boolean;
  allergens: string[];
}

export interface LogEntry {
  id: string;
  ts: string; // ISO timestamp
  date: string; // YYYY-MM-DD, local day it counts toward
  source: "hall" | "quick" | "manual";
  hall: string | null;
  meal: string | null;
  station: string | null;
  name: string;
  serving_size: string | null;
  servings: number;
  customizations: Record<string, unknown>;
  mac: Macros; // totals for this entry (already multiplied by servings)
  est: Macro[]; // which values are estimates
}

export interface Targets {
  cal: number;
  p: number;
  fatMin: number | null;
  fatMax: number | null;
  fib: number | null;
}

export interface QuickAdd {
  name: string;
  serving: string;
  cal: number;
  p: number;
  c: number;
  f: number;
  fib: number;
  est: boolean;
}
