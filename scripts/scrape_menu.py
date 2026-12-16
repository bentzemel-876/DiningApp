#!/usr/bin/env python3
"""Pull one Michigan Dining hall menu for one date and print clean JSON.

Usage:
  python3 scripts/scrape_menu.py east-quad 2026-12-11
  python3 scripts/scrape_menu.py east-quad 2026-12-11 --file saved.html   # parse a saved page

Standard library only. Numbers are exactly what the page posts, per serving.
A value the page does not post (or posts in a form we can't read) is null,
and the item gets "nutrition_complete": false. Nothing is estimated here.
"""
import argparse
import html
import json
import re
import sys
import urllib.request

BASE = "https://dining.umich.edu/menus-locations/dining-halls/{hall}/?menuDate={date}"
UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36")
MEALS = {"Breakfast", "Brunch", "Lunch", "Dinner"}

# Tokens we care about, in document order.
TOKEN = re.compile(
    r"<h3[^>]*>(?P<h3>.*?)</h3>"
    r"|<h4[^>]*>(?P<h4>.*?)</h4>"
    r'|<span class="item-name">(?P<item>.*?)</span>',
    re.S,
)

FIELDS = {
    "calories": r"<strong>Calories</strong>\s*([^<]*)",
    "fat_g": r"<strong>Total Fat</strong>\s*([^<]*)",
    "carbs_g": r"<strong>Total Carbohydrate</strong>\s*([^<]*)",
    "fiber_g": r"Dietary Fiber\s*([^<]*)",
    "protein_g": r"<strong>Protein</strong>\s*([^<]*)",
}


def text(s):
    return " ".join(html.unescape(re.sub(r"<[^>]+>", " ", s)).split())


def number(raw):
    m = re.fullmatch(r"(\d+(?:\.\d+)?)\s*(?:g|mg)?", raw.strip())
    return float(m.group(1)) if m else None


def parse_item_block(block):
    out = {}
    m = re.search(r"Serving Size</strong>\s*([^<]*)", block)
    out["serving_size"] = text(m.group(1)) if m else None
    complete = True
    for key, pat in FIELDS.items():
        m = re.search(pat, block)
        val = number(m.group(1)) if m else None
        if val is not None and val.is_integer():
            val = int(val)
        out[key] = val
        if val is None:
            complete = False
    out["nutrition_complete"] = complete and out["serving_size"] is not None
    m = re.search(r'<div class="allergens">(.*?)</div>', block, re.S)
    out["allergens"] = re.findall(r"<li[^>]*>([^<]*)</li>", m.group(1)) if m else []
    out["allergens"] = [text(a) for a in out["allergens"]]
    return out


def parse(page, hall, date):
    tokens = list(TOKEN.finditer(page))
    items, meal, station = [], None, None
    for i, t in enumerate(tokens):
        if t.group("h3") is not None:
            name = text(t.group("h3"))
            meal = name if name in MEALS else None
            station = None
        elif t.group("h4") is not None:
            station = text(t.group("h4"))
        elif t.group("item") is not None and meal:
            end = tokens[i + 1].start() if i + 1 < len(tokens) else len(page)
            block = page[t.end():end]
            items.append({
                "hall": hall,
                "date": date,
                "meal": meal,
                "station": station,
                "name": text(t.group("item")),
                **parse_item_block(block),
            })
    return items


def fetch(hall, date):
    req = urllib.request.Request(BASE.format(hall=hall, date=date), headers={
        "User-Agent": UA,
        "Accept": "text/html,application/xhtml+xml",
        "Accept-Language": "en-US,en;q=0.9",
    })
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", errors="replace")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("hall")
    ap.add_argument("date", help="YYYY-MM-DD")
    ap.add_argument("--file", help="parse a saved HTML file instead of fetching")
    a = ap.parse_args()
    page = open(a.file, encoding="utf-8").read() if a.file else fetch(a.hall, a.date)
    items = parse(page, a.hall, a.date)
    if not items:
        print("No menu items found. Page may be blocked or the layout changed.", file=sys.stderr)
        sys.exit(1)
    json.dump(items, sys.stdout, indent=2)
    print()


if __name__ == "__main__":
    main()
