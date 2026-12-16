import type { Targets } from "@/lib/types";
import { fmt } from "@/lib/util";

type T = { cal: number; p: number; c: number; f: number; fib: number; estCal: number };

function Bar({ label, val, target, unit, over }: { label: string; val: number; target: number | null; unit: string; over?: boolean }) {
  const pct = target ? Math.min(100, (val / target) * 100) : 0;
  return (
    <div className="bar">
      <div className="t">{label}</div>
      <div className="v">
        {fmt(val)}
        {unit}
        {target ? <span className="of">/{fmt(target)}</span> : null}
      </div>
      <div className="track">
        <div className={`fill ${over ? "over" : ""}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function Totals({ t, targets, onSettings }: { t: T; targets: Targets; onSettings: () => void }) {
  const calLeft = targets.cal - t.cal;
  const pLeft = targets.p - t.p;
  const fatTarget = targets.fatMax ?? targets.fatMin;
  return (
    <header className="top">
      <div className="date">
        <span>{new Date().toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}</span>
        <button className="gear" onClick={onSettings} aria-label="Goals and settings">
          Goals
        </button>
      </div>
      <div className="big">
        <div>
          <div className={`n ${calLeft < 0 ? "over" : ""}`}>{fmt(Math.abs(calLeft))}</div>
          <div className="l">cal {calLeft < 0 ? "over" : "left"}</div>
        </div>
        <div>
          <div className={`n ${pLeft < 0 ? "met" : ""}`}>{pLeft <= 0 ? "Done" : `${fmt(pLeft)}g`}</div>
          <div className="l">{pLeft <= 0 ? "protein goal met" : "protein left"}</div>
        </div>
      </div>
      <div className="bars">
        <Bar label="Cal" val={t.cal} target={targets.cal} unit="" over={t.cal > targets.cal} />
        <Bar label="Protein" val={t.p} target={targets.p} unit="g" />
        <Bar label="Carbs" val={t.c} target={null} unit="g" />
        <Bar label="Fat" val={t.f} target={fatTarget} unit="g" over={targets.fatMax != null && t.f > targets.fatMax} />
        <Bar label="Fiber" val={t.fib} target={targets.fib} unit="g" />
      </div>
      <div className="estline">
        {fmt(t.cal)} cal eaten
        {t.estCal ? ` (${fmt(t.estCal)} est.)` : ""}
        {targets.fatMin != null && targets.fatMax != null ? ` · fat goal ${targets.fatMin} to ${targets.fatMax}g` : ""}
      </div>
    </header>
  );
}
