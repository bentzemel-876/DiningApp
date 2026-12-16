"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_TARGETS, HALL_NAME, HALLS, MEAL_ORDER } from "@/lib/constants";
import type { LogEntry, Macro, Macros, MenuItem, QuickAdd } from "@/lib/types";
import { useUserData } from "@/lib/useUserData";
import { fmt, isHidden, localDate, mealByClock, newId, norm, orderStations, r1, totals } from "@/lib/util";
import { GoalsForm } from "./GoalsForm";
import { ItemSheet } from "./ItemSheet";
import { OtherSheet } from "./OtherSheet";
import { Sheet } from "./Sheet";
import { Totals } from "./Totals";

type SheetState = { kind: "item"; item: MenuItem } | { kind: "other" } | { kind: "goals" } | null;

export default function App() {
  const { data, update } = useUserData();
  const [today, setToday] = useState<string | null>(null);
  const [hall, setHall] = useState<string | null>(null);
  const [menu, setMenu] = useState<MenuItem[] | null>(null);
  const [meal, setMeal] = useState<string | null>(null);
  const [view, setView] = useState<"menu" | "log">("menu");
  const [sheet, setSheet] = useState<SheetState>(null);
  const [toast, setToast] = useState<{ msg: string; undoId?: string } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    // The date depends on the visitor's clock, so read it after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToday(localDate());
  }, []);

  // Pick the starting hall once user data has loaded.
  const activeHall = hall ?? data?.lastHall ?? data?.pinnedHalls[0] ?? null;

  useEffect(() => {
    if (!activeHall || !today) return;
    let cancelled = false;
    fetch(`/api/menu?hall=${activeHall}&date=${today}`)
      .then((r) => (r.ok ? r.json() : []))
      .catch(() => [])
      .then((items: MenuItem[]) => {
        if (cancelled) return;
        const visible = items.filter((i) => !isHidden(i));
        setMenu(visible);
        const meals = MEAL_ORDER.filter((m) => visible.some((i) => i.meal === m));
        setMeal((cur) => (cur && meals.includes(cur) ? cur : mealByClock(meals)));
      });
    return () => {
      cancelled = true;
    };
  }, [activeHall, today]);

  const showToast = useCallback((msg: string, undoId?: string) => {
    setToast({ msg, undoId });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 4000);
  }, []);

  const addLog = useCallback(
    (e: Omit<LogEntry, "id" | "ts" | "date">) => {
      const entry: LogEntry = { ...e, id: newId(), ts: new Date().toISOString(), date: today ?? localDate() };
      update((d) => ({ ...d, logs: [...d.logs, entry] }));
      setSheet(null);
      showToast(`Logged ${entry.name} · ${fmt(entry.mac.cal)} cal`, entry.id);
    },
    [today, update, showToast],
  );
  const removeLog = (id: string) => update((d) => ({ ...d, logs: d.logs.filter((l) => l.id !== id) }));

  const logHallItem = (item: MenuItem, servings: number, mac: Macros, est: Macro[]) => {
    update((d) => ({ ...d, lastServ: { ...d.lastServ, [norm(item.name)]: servings } }));
    addLog({
      source: "hall", hall: item.hall, meal: item.meal, station: item.station, name: item.name,
      serving_size: item.serving_size, servings, customizations: {}, mac, est,
    });
  };

  const quickLog = (item: MenuItem, servings: number) => {
    const mac = {
      cal: item.calories! * servings, p: item.protein_g! * servings, c: item.carbs_g! * servings,
      f: item.fat_g! * servings, fib: item.fiber_g! * servings,
    };
    logHallItem(item, servings, mac, []);
  };

  const todayLogs = useMemo(() => (data ? data.logs.filter((l) => l.date === today) : []), [data, today]);
  const t = useMemo(() => totals(todayLogs), [todayLogs]);

  if (!data || !today) return <div className="loading" />;

  // ---------- first run ----------
  if (!data.targets) {
    return (
      <div className="setup">
        <div className="brand">Hallpass</div>
        <GoalsForm
          initial={DEFAULT_TARGETS}
          title="Set your daily goals"
          intro="Track what you eat at Michigan dining halls. Start with calories and protein. You can change these any time."
          cta="Start logging"
          onSave={(targets) => update((d) => ({ ...d, targets }))}
        />
      </div>
    );
  }

  const pinnedHalls = data.pinnedHalls;
  const hallOrder = [...pinnedHalls, ...HALLS.map(([s]) => s).filter((s) => !pinnedHalls.includes(s))];
  const meals = MEAL_ORDER.filter((m) => menu?.some((i) => i.meal === m));
  const items = (menu ?? []).filter((i) => i.meal === meal);

  // Usuals: items this user has logged at this hall + meal before, by frequency.
  const counts: Record<string, number> = {};
  for (const l of data.logs) {
    if (l.source === "hall" && l.hall === activeHall && l.meal === meal) counts[norm(l.name)] = (counts[norm(l.name)] ?? 0) + 1;
  }
  const usuals = items
    .filter((i) => counts[norm(i.name)])
    .sort((a, b) => counts[norm(b.name)] - counts[norm(a.name)])
    .slice(0, 6);

  const stationMap = new Map<string, MenuItem[]>();
  for (const i of items) stationMap.set(i.station, [...(stationMap.get(i.station) ?? []), i]);
  const pinnedSt = new Set(data.pinnedStations.filter((k) => k.startsWith(`${activeHall}|`)).map((k) => k.split("|")[1]));
  const stations = orderStations([...stationMap].map(([name, items]) => ({ name, items })), pinnedSt);

  const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const row = (i: MenuItem, usual = false) => {
    const missing = i.calories == null;
    const partial = !missing && !i.nutrition_complete;
    const serv = data.lastServ[norm(i.name)] ?? 1;
    return (
      <div className={`row ${missing ? "missing" : ""}`} key={`${i.station}|${i.name}`}>
        <button className="rowmain" onClick={() => setSheet({ kind: "item", item: i })}>
          <div className="main">
            <div className="name">
              {i.name}
              {missing ? <span className="tag miss">no nutrition</span> : partial ? <span className="tag miss">partial</span> : null}
            </div>
            <div className="sub">{i.serving_size ?? "Serving not posted"}</div>
          </div>
          {!missing && (
            <div className="mac">
              <b>{fmt(i.calories!)}</b>
              {i.protein_g ?? "?"}g P
            </div>
          )}
        </button>
        {usual && i.nutrition_complete && (
          <button className="plus" aria-label={`Log ${serv} serving of ${i.name}`} onClick={() => quickLog(i, serv)}>
            +{serv !== 1 ? <small>{r1(serv)}x</small> : null}
          </button>
        )}
      </div>
    );
  };

  return (
    <>
      <Totals t={t} targets={data.targets} onSettings={() => setSheet({ kind: "goals" })} />

      {view === "menu" ? (
        <>
          <nav className="halls">
            {hallOrder.map((s) => (
              <button
                key={s}
                className={`chip ${s === activeHall ? "on" : ""}`}
                onClick={() => {
                  setHall(s);
                  setMenu(null);
                  update((d) => ({ ...d, lastHall: s }));
                  window.scrollTo({ top: 0 });
                }}
              >
                {pinnedHalls.includes(s) && <span className="star">★</span>}
                {HALL_NAME[s]}
              </button>
            ))}
          </nav>

          {!activeHall ? (
            <main>
              <div className="pick">Pick a dining hall above to see today&apos;s menu.</div>
            </main>
          ) : (
            <>
              <div className="hallbar">
                <h2>{HALL_NAME[activeHall]}</h2>
                <button className="pin" onClick={() => update((d) => ({ ...d, pinnedHalls: toggle(d.pinnedHalls, activeHall) }))}>
                  {pinnedHalls.includes(activeHall) ? "★ Pinned" : "☆ Pin hall"}
                </button>
              </div>
              {meals.length > 0 && (
                <div className="meals">
                  {meals.map((m) => (
                    <button key={m} className={`meal ${m === meal ? "on" : ""}`} onClick={() => setMeal(m)}>
                      {m}
                    </button>
                  ))}
                </div>
              )}
              <main>
                {menu === null ? (
                  <div className="pick">Loading menu…</div>
                ) : menu.length === 0 ? (
                  <div className="pick">No menu posted for {HALL_NAME[activeHall]} today.</div>
                ) : (
                  <>
                    {usuals.length > 0 && (
                      <section className="sec usual">
                        <h3>Your usuals</h3>
                        <div className="list">{usuals.map((i) => row(i, true))}</div>
                      </section>
                    )}
                    {stations.map((s) => {
                      const key = `${activeHall}|${s.name}`;
                      const pinned = pinnedSt.has(s.name);
                      return (
                        <section className="sec" key={s.name}>
                          <h3>
                            {s.name}
                            <button
                              className={`stpin ${pinned ? "on" : ""}`}
                              onClick={() => update((d) => ({ ...d, pinnedStations: toggle(d.pinnedStations, key) }))}
                            >
                              {pinned ? "★ Pinned" : "☆ Pin"}
                            </button>
                          </h3>
                          <div className="list">{s.items.map((i) => row(i))}</div>
                        </section>
                      );
                    })}
                  </>
                )}
              </main>
            </>
          )}
        </>
      ) : (
        <main className="logview">
          <section className="sec">
            <h3>Today</h3>
            <div className="list">
              {todayLogs.length === 0 ? (
                <div className="empty">Nothing logged yet today.</div>
              ) : (
                [...todayLogs].reverse().map((e) => (
                  <div className="row" key={e.id}>
                    <div className="rowmain static">
                      <div className="main">
                        <div className="name">
                          {e.name}
                          {e.est.length > 0 && <span className="tag">est.</span>}
                        </div>
                        <div className="sub">
                          {new Date(e.ts).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })} ·{" "}
                          {e.hall ? `${HALL_NAME[e.hall]} ${e.meal}` : "Other"}
                          {e.servings !== 1 ? ` · ${r1(e.servings)}x` : ""}
                        </div>
                      </div>
                      <div className="mac">
                        <b>{fmt(e.mac.cal)}</b>
                        {fmt(e.mac.p)}g P
                      </div>
                    </div>
                    <button className="del" aria-label={`Remove ${e.name}`} onClick={() => { removeLog(e.id); showToast("Removed"); }}>
                      ×
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        </main>
      )}

      <div className="fab">
        <button className="b" onClick={() => { setView(view === "menu" ? "log" : "menu"); window.scrollTo({ top: 0 }); }}>
          {view === "menu" ? `Today's log (${todayLogs.length})` : "Menu"}
        </button>
        <button className="a" onClick={() => setSheet({ kind: "other" })}>
          Other food
        </button>
      </div>

      <Sheet open={sheet !== null} onClose={() => setSheet(null)}>
        {sheet?.kind === "item" && (
          <ItemSheet
            key={`${sheet.item.station}|${sheet.item.name}`}
            item={sheet.item}
            initialServings={data.lastServ[norm(sheet.item.name)] ?? 1}
            onLog={(servings, mac, est) => logHallItem(sheet.item, servings, mac, est)}
          />
        )}
        {sheet?.kind === "other" && (
          <OtherSheet
            quick={data.quick}
            onRemoveQuick={(idx) => update((d) => ({ ...d, quick: d.quick.filter((_, j) => j !== idx) }))}
            onLog={(q: QuickAdd, saveQuick, fromQuickList) => {
              if (saveQuick) update((d) => ({ ...d, quick: [...d.quick, q] }));
              addLog({
                source: fromQuickList ? "quick" : "manual", hall: null, meal: null, station: null, name: q.name,
                serving_size: q.serving, servings: 1, customizations: {},
                mac: { cal: q.cal, p: q.p, c: q.c, f: q.f, fib: q.fib },
                est: q.est ? ["cal", "p", "c", "f", "fib"] : [],
              });
            }}
          />
        )}
        {sheet?.kind === "goals" && (
          <GoalsForm
            initial={data.targets}
            title="Your goals"
            cta="Save"
            onSave={(targets) => {
              update((d) => ({ ...d, targets }));
              setSheet(null);
              showToast("Goals saved");
            }}
          />
        )}
      </Sheet>

      {toast && (
        <div className="toast">
          <span>{toast.msg}</span>
          {toast.undoId && (
            <button onClick={() => { removeLog(toast.undoId!); setToast(null); }}>Undo</button>
          )}
        </div>
      )}
    </>
  );
}
