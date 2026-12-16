"use client";

import { useState } from "react";
import type { Targets } from "@/lib/types";

const num = (s: string) => (s.trim() === "" ? null : Number(s));

/** Used for first-run setup and later for editing goals. */
export function GoalsForm({ initial, title, intro, cta, onSave }: {
  initial: Targets;
  title: string;
  intro?: string;
  cta: string;
  onSave: (t: Targets) => void;
}) {
  const [cal, setCal] = useState(String(initial.cal));
  const [p, setP] = useState(String(initial.p));
  const [fatMin, setFatMin] = useState(initial.fatMin?.toString() ?? "");
  const [fatMax, setFatMax] = useState(initial.fatMax?.toString() ?? "");
  const [fib, setFib] = useState(initial.fib?.toString() ?? "");

  const calN = num(cal), pN = num(p);
  const ok = calN != null && calN > 0 && pN != null && pN >= 0;

  return (
    <div className="goals">
      <h2>{title}</h2>
      {intro && <p className="muted">{intro}</p>}
      <div className="form">
        <label className="lbl">
          Calories per day
          <input className="field" type="number" inputMode="numeric" value={cal} onChange={(e) => setCal(e.target.value)} />
        </label>
        <label className="lbl">
          Protein per day (g)
          <input className="field" type="number" inputMode="numeric" value={p} onChange={(e) => setP(e.target.value)} />
        </label>
        <div className="label">Optional</div>
        <div className="two">
          <label className="lbl">
            Fat min (g)
            <input className="field" type="number" inputMode="numeric" value={fatMin} onChange={(e) => setFatMin(e.target.value)} />
          </label>
          <label className="lbl">
            Fat max (g)
            <input className="field" type="number" inputMode="numeric" value={fatMax} onChange={(e) => setFatMax(e.target.value)} />
          </label>
        </div>
        <label className="lbl">
          Fiber per day (g)
          <input className="field" type="number" inputMode="numeric" value={fib} onChange={(e) => setFib(e.target.value)} />
        </label>
      </div>
      <button
        className="go"
        disabled={!ok}
        onClick={() => onSave({ cal: calN!, p: pN!, fatMin: num(fatMin), fatMax: num(fatMax), fib: num(fib) })}
      >
        {cta}
      </button>
    </div>
  );
}
