# Dining hall macro tracker (working name: Hallpass)

## What this is
A macro logging web app for University of Michigan dining halls. Built by Ben, but anyone should be able to open it and understand it with no explanation. Nothing in the app is set up specifically for Ben. No App Store yet. Runs as a home-screen web app (PWA) on iPhone. A native iOS app comes later, after the design settles.

v1 is logging only. Onboarding and an AI fitness coach come in v2 and v3. Build v1 so that saved data supports them later.

## Accounts and targets (decided 2026-12-16)
- Sign in with any email via a one-time link (Supabase magic link). No passwords. No Michigan SSO: menus are public, and university SSO would need IT approval.
- Each user's logs, targets, pins, and quick-adds are private to them (Supabase row-level security).
- First open after sign-in: a quick setup screen for calorie and protein goals (fat range and fiber optional) with sensible defaults pre-filled. Editable later in settings. Always show carbs.

## Core loop
1. Open app. See today's totals vs targets.
2. Pick a dining hall. Users can pin halls (pinned go first) and pin stations within a hall (pinned stations go first). No pins by default.
3. See today's menu for that hall, grouped by meal (Breakfast, Brunch, Lunch, Dinner) and station.
4. Tap an item to log it. A sheet opens to customize before saving:
   - Servings: 0.5, 1, 2, 3, 4, or custom. People often ask servers for double or triple portions.
   - Remove components where the menu lists them separately (e.g. no fries, no bun).
   - Add-ons: pick from posted items first. If an add-on has no posted nutrition, use a normal-portion estimate (e.g. BBQ sauce on a burger = about 2 tbsp) and tag it "est."
5. Totals update. Show remaining calories and protein in large type.

## Other food (non dining hall)
- Manual entry: name, serving, cal, P, C, F, fiber. For fixed items with published macros (a Cane's box combo, a bag of chips, a White Claw).
- Every manual entry can be saved as a quick-add for one-tap logging later.
- Quick-adds start empty for each new user. No personal preloads.
- Optional: barcode scan through Open Food Facts (free). USDA FoodData Central (free) for generic foods. No paid APIs.

## History and learned preferences
- Save every log entry with timestamp, hall, meal, item, servings, customizations, macros, and an estimated flag.
- History screen: browse any past day and see its full log and totals.
- Weekly view: average calories and protein, days at or above the protein goal.
- "Your usuals": items a user logs often rise to the top of a hall's menu when they appear that day. Match by item name across days since menus rotate. Rank by frequency at that hall and meal. Each usual has a one-tap + that logs the user's last serving count without opening the sheet.

## Nutrition rules (non-negotiable)
- Dining hall macros = Michigan Dining's posted per-serving numbers x servings. Never invent numbers.
- Any estimated value is tagged "est." Day totals show how much is estimated, e.g. "2,410 cal (85 est.)".
- Items with missing posted nutrition are visible but marked; logging them requires an estimate or manual entry.

## Menu data
Checked on 2026-12-10 in a real browser:
- Public pages. No login needed. Do not build any Michigan/Okta sign-in.
- No JSON endpoint. The full menu and nutrition is server-rendered in the page HTML.
- Date parameter works: `?menuDate=YYYY-MM-DD` returns that day's menu, including future days. Pull the next 7 days in one run.
- Halls (slugs under https://dining.umich.edu/menus-locations/dining-halls/): bursley, east-quad, markley, mosher-jordan, north-quad, south-quad, twigs-at-oxford, wolverine-village-dining-hall. Skip select-access.
- HTML structure: `<h3>` = meal (Breakfast, Brunch, Lunch, Dinner) > `<h4>` = station > `li` item with `span.item-name` > `table.nutrition-facts` containing Serving Size, Calories, Total Fat, Total Carbohydrate, Dietary Fiber, Protein. Allergens in `div.allergens`.
- Verified 2026-12-10: a plain server-side fetch with a browser user agent works; Cloudflare does not block it. Scraper: scripts/scrape_menu.py. Weekly pull: scripts/pull_week.py (8 halls x 7 days, about 2.5 minutes with a 1 s delay).
- Placeholder rows exist with no nutrition ("No Service at this Time", "Sandwiches Made to Order", "UNIT CHOICE MEAL"). Hide "No Service at this Time".
- The same item name can have different serving sizes at different halls. Always use that hall's posted serving.
- Run the pull once each morning and store results. The phone never scrapes.

## Stack (free tiers only)
- Next.js PWA on Vercel Hobby (free). Supabase free tier for auth, logs, and menus (500 MB per project). Daily menu pull on GitHub Actions cron.
- Supabase's built-in email sender is heavily rate limited (a few emails per hour). Fine for testing. Before sharing widely, add a free SMTP provider.
- Supabase free projects pause after one week with no activity. The daily menu write should keep it active. Verify this.
- The GitHub repo (bentzemel-876/DiningApp) is public, so Actions minutes are free. Never commit secrets: keys go in Vercel and GitHub Actions secrets.
- Node.js is installed at ~/.local/node (PATH set in ~/.zprofile). No Homebrew on this Mac.

## Design
- Mobile-first, fast at the table: logging a usual item should take 1 to 2 taps.
- Within a meal, protein-heavy stations come before drinks, desserts, bakery, and soup (after pinned stations).
- When an item is missing some values, offer a one-tap "These are 0" button next to the estimate fields.
- Michigan navy #00274C and maize #FFCB05 accents. No university logos or trademarks.

## How to work with Ben
- Ben is new to GitHub and app building. Claude leads the project: make the decisions that are technical, ask Ben product questions, and give exact step-by-step instructions for anything only he can do (sign-ins, tokens, creating accounts).
- Build in small prototypes. Show each one, take feedback, iterate.
- Push back on ideas that hurt the core loop. Suggest improvements he hasn't asked for.
- Plain, direct language. No em dashes in UI copy.
