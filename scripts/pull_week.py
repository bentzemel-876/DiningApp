#!/usr/bin/env python3
"""Pull every dining hall for the next N days (default 7) starting today.

Usage:
  python3 scripts/pull_week.py                 # today + next 6 days
  python3 scripts/pull_week.py 2026-12-11 7    # start date, number of days

Writes data/menus/<date>/<hall>.json and prints a summary.
Waits 1 second between requests to be polite to the dining site.
"""
import datetime as dt
import json
import pathlib
import sys
import time

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from scrape_menu import fetch, parse  # noqa: E402

HALLS = ["bursley", "east-quad", "markley", "mosher-jordan", "north-quad",
         "south-quad", "twigs-at-oxford", "wolverine-village-dining-hall"]
OUT = pathlib.Path(__file__).resolve().parent.parent / "data" / "menus"


def main():
    start = dt.date.fromisoformat(sys.argv[1]) if len(sys.argv) > 1 else dt.date.today()
    days = int(sys.argv[2]) if len(sys.argv) > 2 else 7
    failures = []
    for d in range(days):
        date = (start + dt.timedelta(days=d)).isoformat()
        (OUT / date).mkdir(parents=True, exist_ok=True)
        for hall in HALLS:
            try:
                items = parse(fetch(hall, date), hall, date)
            except Exception as e:  # network or HTTP error
                failures.append((date, hall, repr(e)))
                print(f"{date} {hall:30} FAILED {e}")
                continue
            (OUT / date / f"{hall}.json").write_text(json.dumps(items, indent=2))
            incomplete = sum(not i["nutrition_complete"] for i in items)
            meals = sorted({i["meal"] for i in items})
            print(f"{date} {hall:30} {len(items):3} items  {incomplete:2} incomplete  {','.join(meals)}")
            time.sleep(1)
    write_bundle()
    if failures:
        sys.exit(1)


def write_bundle():
    """Write prototype/menus.js so the prototype also works when opened as a plain file."""
    bundle = {}
    for f in sorted(OUT.glob("*/*.json")):
        bundle.setdefault(f.parent.name, {})[f.stem] = json.loads(f.read_text())
    js = OUT.parent.parent / "prototype" / "menus.js"
    js.write_text("window.MENUS = " + json.dumps(bundle, separators=(",", ":")) + ";\n")
    print(f"wrote {js} ({js.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
