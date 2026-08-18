---
name: verify
description: How to build/launch/drive this repo's static sites for runtime verification.
---

# Verifying this repo

This repo is a collection of self-contained static sites (no build step):
- `index.html` — CFM landing page
- `pipetech/index.html` — PipeTech Solutions one-pager
- `pot/index.html` — Round Pot night-out kitty app (localStorage, vanilla JS)
- `fi/index.html` — Football Intelligence prototype (multi-file, vanilla JS)

## Launch

No server needed — pages work over `file://`. Playwright is installed
globally; Chromium is pre-provisioned:

```bash
NODE_PATH=/opt/node22/lib/node_modules node <script>.js
```

```js
const { chromium } = require('playwright');
const browser = await chromium.launch(); // finds /opt/pw-browsers/chromium via env
const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await ctx.newPage();
await page.goto('file:///home/user/Ollie/fi/index.html#/stats/team/a');
```

## Driving the pot app

- State lives in `localStorage` under key `roundpot-v1`. To skip the setup
  flow, seed it with `page.evaluate(() => localStorage.setItem('roundpot-v1', JSON.stringify({...})))`
  then `page.reload()`. Shape: `{name, buyIn, startedAt, people:[{id, name, contributions:[{amount, paid, label}]}], rounds:[{id, amount, note, buyerId, time}]}`.
- Bottom sheets animate in over ~0.2s — `waitForTimeout(400)` before
  screenshotting or they capture ghosted mid-fade.
- "Owes" chips render in BOTH the warning card and the crew list, so
  `.chip.owes` counts double per unpaid person.
- Clipboard test needs `ctx.grantPermissions(['clipboard-read','clipboard-write'])`.

## Driving the Football Intelligence prototype (`fi/`)

Load order matters — `index.html` pulls `data.js`, `core.js`, `views-common.js`,
`views-stats.js`, `views-sections.js`, `views-tools.js`, `app.js` as plain
scripts sharing a `window.FI` namespace. No modules, so it works over `file://`.

- **Routing is hash-based.** Navigate with `page.goto(BASE + '#/stats/team/a')`
  rather than clicking. Key routes:
  `#/`, `#/search?q=`, `#/ask?q=`,
  `#/{stats,facts,tactics,analysis}/{team,player}/{id}`,
  `#/analysis/match/ab`, `#/compare?type=player&a=a9&b=b9`,
  `#/research`, `#/research/{packId}`, `#/content`, `#/fpl`, `#/saved`, `#/settings`.
- **IDs**: teams are `a`–`j`; players are team letter + shirt number
  (`a9` = Team A's number 9, "Player A"). `FI.team(id)`, `FI.player(id)`.
- **Saved state** lives in `localStorage` under `fi-research-v1`:
  `{players, teams, matches, stats, packs, activePack, recent, settings}`.
  Clear it between runs or the pack picker changes behaviour (see below).
- **The "Add to Research" flow branches on pack count**: zero packs adds
  silently to a new one, one pack adds straight to it, two or more opens the
  `#picker` overlay. Tests that assume the picker appears must seed two packs.
- **Verify data consistency headlessly** without a browser:
  ```bash
  node -e "const vm=require('vm'),fs=require('fs');const c={console};c.window=c;
    vm.createContext(c);vm.runInContext(fs.readFileSync('fi/data.js','utf8'),c);
    console.log(c.FI.teams.length, c.FI.players.length)"
  ```
  Invariants worth asserting: squad goals sum to `team.gf`, `setPieceGf` totals
  equal `setPieceGa` totals league-wide, wins equal losses, and every
  `metrics[k].home + .away` equals `.value` for `agg:'sum'` metrics.
- **Charts are hand-rolled SVG** in `core.js` (`FI.CH.bars/line/radar/pitchXI/
  heat/gauge/rankStrip`). They use a proportional viewBox and scale uniformly,
  so text size follows container width — `.chart` is capped at 820px for that reason.
- `[hidden]` needs `display:none!important` because several components set an
  explicit `display`; that rule is already in `styles.css`.
- **No native `prompt()`/`confirm()`** — they are blocked in sandboxed embeds, so
  naming, renaming and deleting go through `FI.askName` / `FI.askConfirm`, which
  render into `#dialog`. Drive them with `#dlg-input` and `[data-ok]`/`[data-cancel]`.
- `node fi/build.js [out]` inlines everything into one HTML file for hosts that
  serve a single page. The multi-file version stays the source of truth and works
  as-is on any static host.

## Flows worth driving

**pot**: setup (add ≥2 people, buy-in) → mark paid → log round (pot decreases) →
top-up → overdraw (warn banner) → settle sheet → wipe (confirm, clears storage).

**fi**: Home → Stats → Team → `#/stats/team/a` → click a metric tile for the
league-context breakdown → select players to see their share of team totals →
open a player → Compare panel → `#/compare` → Facts → Generate Talking Points →
Tactics (attacking / defensive / changes, click a pitch position for the role) →
Analysis (strengths tie back to statistics; set pieces) → add items to a
research pack → `#/research/{id}` → copy/print.
