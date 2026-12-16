"use client";

import { useState } from "react";
import { HALL_NAME, MACROS, SERVING_PRESETS } from "@/lib/constants";
import type { Macro, Macros, MenuItem } from "@/lib/types";
import { fmt, missingMacros, perServing, r1, scale } from "@/lib/util";

export function ItemSheet({ item, initialServings, onLog }: {
  item: MenuItem;
  initialServings: number;
  onLog: (servings: number, mac: Macros, est: Macro[]) => void;
}) {
  const missing = missingMacros(item);
  const [serv, setServ] = useState(initialServings);
  const [custom, setCustom] = useState(!SERVING_PRESETS.includes(initialServings));
  const [est, setEst] = useState<Partial<Record<Macro, string>>>({});

  const estNums = Object.fromEntries(
    Object.entries(est).map(([k, v]) => [k, v === "" || v == null ? null : Number(v)]),
  ) as Partial<Record<Macro, number | null>>;
  const mac = serv > 0 ? scale(perServing(item, estNums), serv) : null;
  const canZero = missing.length > 0 && !missing.includes("cal");
  const label = (k: Macro) => MACROS.find((m) => m.key === k)!.label;

  return (
    <>
      <h2>{item.name}</h2>
      <div className="meta">
        {item.station} · {item.meal} · {HALL_NAME[item.hall]}
      </div>
      <div className="meta">Per serving: {item.serving_size ?? "not posted"}</div>

      <div className="label">Servings</div>
      <div className="seg">
        {SERVING_PRESETS.map((s) => (
          <button key={s} className={!custom && serv === s ? "on" : ""} onClick={() => { setCustom(false); setServ(s); }}>
            {s === 0.5 ? "½" : s}
          </button>
        ))}
        <button className={custom ? "on" : ""} onClick={() => { setCustom(true); if (SERVING_PRESETS.includes(serv)) setServ(1.5); }}>
          Other
        </button>
      </div>
      {custom && (
        <input
          className="field custom"
          type="number"
          inputMode="decimal"
          step="0.25"
          min="0.25"
          autoFocus
          defaultValue={serv}
          placeholder="Servings, e.g. 1.5"
          onChange={(e) => setServ(Number(e.target.value) || 0)}
        />
      )}

      {missing.length > 0 && (
        <>
          <div className="label">
            Estimate per serving <span className="tag">est.</span>
            {canZero && (
              <button className="zero" onClick={() => setEst(Object.fromEntries(missing.map((k) => [k, "0"])))}>
                These are 0
              </button>
            )}
          </div>
          <div className="est-inputs">
            {missing.map((k) => (
              <label key={k}>
                {label(k)}
                {k === "cal" ? "" : " (g)"}
                <input
                  className="field"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  value={est[k] ?? ""}
                  onChange={(e) => setEst((p) => ({ ...p, [k]: e.target.value }))}
                />
              </label>
            ))}
          </div>
          <div className="note">
            Michigan Dining doesn&apos;t post{" "}
            {missing.length === MACROS.length ? "nutrition" : missing.map((k) => label(k).toLowerCase()).join(", ")} for this
            item. Enter your best estimate to log it.
          </div>
        </>
      )}

      <div className="label">You&apos;re logging</div>
      <div className="grid5">
        {MACROS.map((m) => {
          const per = perServing(item, estNums)[m.key];
          return (
            <div key={m.key}>
              <div className={`v ${missing.includes(m.key) ? "e" : ""}`}>
                {per == null || !(serv > 0) ? "?" : fmt(per * serv)}
                {m.unit}
              </div>
              <div className="k">{m.label}</div>
            </div>
          );
        })}
      </div>
      <button className="go" disabled={!mac} onClick={() => mac && onLog(serv, mac, missing)}>
        {mac ? `Log ${r1(serv)} serving${serv === 1 ? "" : "s"} · ${fmt(mac.cal)} cal` : "Enter an estimate to log"}
      </button>
    </>
  );
}
