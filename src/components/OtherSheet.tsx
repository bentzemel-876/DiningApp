"use client";

import { useState } from "react";
import type { QuickAdd } from "@/lib/types";
import { fmt } from "@/lib/util";

export function OtherSheet({ quick, onLog, onRemoveQuick }: {
  quick: QuickAdd[];
  onLog: (q: QuickAdd, saveAsQuick: boolean, fromQuickList: boolean) => void;
  onRemoveQuick: (index: number) => void;
}) {
  const [f, setF] = useState({ name: "", serving: "", cal: "", p: "", c: "", fat: "", fib: "" });
  const [est, setEst] = useState(false);
  const [save, setSave] = useState(true);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  const n = (s: string) => Number(s) || 0;
  const ok = f.name.trim() !== "" && f.cal.trim() !== "";

  return (
    <>
      <h2>Other food</h2>
      {quick.length > 0 && (
        <>
          <div className="label">Quick add (one tap logs it)</div>
          <div className="list">
            {quick.map((q, i) => (
              <div className="row" key={i}>
                <button className="rowmain" onClick={() => onLog(q, false, true)}>
                  <div className="main">
                    <div className="name">
                      {q.name}
                      {q.est && <span className="tag">est.</span>}
                    </div>
                    <div className="sub">{q.serving}</div>
                  </div>
                  <div className="mac">
                    <b>{fmt(q.cal)}</b>
                    {fmt(q.p)}g P
                  </div>
                </button>
                <button className="del" aria-label={`Remove ${q.name} from quick add`} onClick={() => onRemoveQuick(i)}>
                  ×
                </button>
              </div>
            ))}
          </div>
        </>
      )}
      <div className="label">{quick.length ? "Something else" : "Enter what you ate"}</div>
      <div className="form">
        <div className="two">
          <input className="field" placeholder="Name" value={f.name} onChange={set("name")} />
          <input className="field" placeholder="Serving (e.g. 1 box)" value={f.serving} onChange={set("serving")} />
        </div>
        <div className="two">
          <input className="field" type="number" inputMode="decimal" placeholder="Calories" value={f.cal} onChange={set("cal")} />
          <input className="field" type="number" inputMode="decimal" placeholder="Protein g" value={f.p} onChange={set("p")} />
        </div>
        <div className="three">
          <input className="field" type="number" inputMode="decimal" placeholder="Carbs g" value={f.c} onChange={set("c")} />
          <input className="field" type="number" inputMode="decimal" placeholder="Fat g" value={f.fat} onChange={set("fat")} />
          <input className="field" type="number" inputMode="decimal" placeholder="Fiber g" value={f.fib} onChange={set("fib")} />
        </div>
        <label className="check">
          <input type="checkbox" checked={est} onChange={(e) => setEst(e.target.checked)} /> These numbers are an estimate
        </label>
        <label className="check">
          <input type="checkbox" checked={save} onChange={(e) => setSave(e.target.checked)} /> Save to quick add
        </label>
      </div>
      <button
        className="go"
        disabled={!ok}
        onClick={() =>
          onLog(
            { name: f.name.trim(), serving: f.serving.trim() || "1 serving", cal: n(f.cal), p: n(f.p), c: n(f.c), f: n(f.fat), fib: n(f.fib), est },
            save,
            false,
          )
        }
      >
        {ok ? `Log it · ${fmt(n(f.cal))} cal` : "Add a name and calories"}
      </button>
    </>
  );
}
