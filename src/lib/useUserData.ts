"use client";

import { useCallback, useEffect, useState } from "react";
import type { LogEntry, QuickAdd, Targets } from "./types";

/**
 * Everything that belongs to one user. For now it lives in this browser's
 * localStorage; it moves to Supabase (per-user rows) once auth is wired up.
 */
export interface UserData {
  targets: Targets | null; // null until the setup screen is done
  logs: LogEntry[];
  quick: QuickAdd[];
  lastServ: Record<string, number>; // normalized item name -> last servings
  pinnedHalls: string[];
  pinnedStations: string[]; // "hall|station"
  lastHall: string | null;
}

const EMPTY: UserData = {
  targets: null,
  logs: [],
  quick: [],
  lastServ: {},
  pinnedHalls: [],
  pinnedStations: [],
  lastHall: null,
};

const KEY = "hallpass.v1";

function read(): UserData {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

export function useUserData() {
  const [data, setData] = useState<UserData | null>(null);

  useEffect(() => {
    // Read after mount so server and client render the same first frame.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setData(read());
  }, []);

  const update = useCallback((fn: (d: UserData) => UserData) => {
    setData((prev) => {
      const next = fn(prev ?? EMPTY);
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  return { data, update };
}
