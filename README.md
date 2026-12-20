# Pramukh Cup 2026 admin: handover notes

Read this first if you are a chat (or a person) picking up work on this page.

## What this is

The organisers' match day page for the Pramukh Cup 2026 website, kept apart
from the public site at the owner's request (Dec 2026), so visitors never see
a link, page or wording about it.

- This artifact: "Pramukh Cup Admin". Keep it **private** (owner only, or
  shared with organisers who are Editors of the public site). Do not share
  it publicly.
- The public site: https://claude.ai/artifact/XzcMhhhRN6vD6k54WXMzLx
  (slug `fafd581b-8630-4ea3-87fa-47b958aec969`), with its own README.
- Plain HTML, CSS and JavaScript, no build step, like the site.

## How it works

1. A 6-digit PIN, known to the owner, opens the page. It is never written
   down in the files; only its SHA-256 is stored:
   `PIN_HASH` in `js/admin.js`, the hash of `"pramukh-cup-admin:" + PIN`.
   After five wrong tries it waits 30 seconds. Once opened it stays open in
   that browser tab until "Lock" or the tab is closed (the PIN is kept in
   the tab's sessionStorage, because each save sends it to the site).
2. Once open, the page shows the public site in **What visitors see**: a
   sheet waiting at the bottom of the screen on phones and tablets (tap it
   to open), a column beside the page from 1100px wide. This is a live
   embed of the real site (`claude.use("embed")`, `render_artifact`), run
   with the viewer's own access.
3. The site does all the saving. `js/bridge.js` passes each change to it as
   the embed's input; the site's `js/live.js` checks the PIN against its own
   `PIN_HASH`, saves to the site's database, and answers with
   `embed.emit()`. Every answer carries the connection state, the keys, the
   file's schedule and caps, what is saved and the merged data, so this page
   always shows exactly what the site shows (its own copy of
   `data/tournament.js` is only a starting point until the site answers).
   One request at a time; a request older than 2 minutes is never run.
4. Only the site's owner and its Editors can save: the site's database rule
   `{ path: "", read: "view", write: "admin" }` decides, whatever this page
   does. Anyone else sees "This account can view but not save".

So the page works only on claude.ai, signed in as the site's owner (or an
Editor), with the site loaded in "What visitors see". The status line under
the title says what is wrong when it cannot save.

## Using it on match day

- **Now** card: the live match and the next one, with one button that ends
  the live one (Past) and starts the next (Live). "Undo" shows for a few
  seconds after.
- **Matches**: every schedule entry as a card (tap to open). Upcoming /
  Live / Past save at once. Scores ("98/4 (10)"), the result (quick chips
  "<team> won by ", "Match tied", "No result") and the CricHeroes link
  (the full cricheroes.com address, never a chshare.link share link) save
  with "Save". The final can take its two teams ("Use the two group
  leaders" fills them from the points tables). "Reset" removes what was
  saved, so the site's `data/tournament.js` shows again.
- **Heroes**: the Orange Cap and Purple Cap lists, players picked from the
  squads, copied from the tournament's Leaderboard on CricHeroes.
- Only what differs from the site's file is saved.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | The frame: top bar, `<main>` for the page, "What visitors see" with the embed's element (`#site`), the `<script>` list. |
| `css/site.css` | A copy of the public site's styles with the admin styles ("Admin" section) and this page's frame ("Admin site" section) added. The lining-nums block stays last. |
| `data/tournament.js` | A copy of the site's data, used only until the site answers. No need to keep it in step. |
| `js/core.js`, `js/standings.js` | Copies of the site's files: helpers, and `Cup.standings.leaders()` for the final. Copy them again if the site's versions change. |
| `js/bridge.js` | `Cup.live` over the embed: the same calls the page used when it was part of the site (`saveMatch`, `resetMatch`, `saveHeroes`, `resetHeroes`, `saved`, `base`, `info`, `watch`), plus `attach` and `unlock`. `SITE` is the site's link. |
| `js/admin.js` | The page itself: PIN gate, Now card, match cards, Heroes editors, Undo, Reset. |
| `js/main.js` | Starts it, opens and closes "What visitors see", and draws the page again if the site's schedule differs from this copy. |
| `img/logo.png`, `fonts/`, `favicon.ico` | Copied from the site. |

## Changing things

- **PIN**: change `PIN_HASH` in `js/admin.js` here and in the site's
  `js/live.js`, together.
- **Schedule, teams, caps**: edit the site's `data/tournament.js`; this page
  follows it.
- **Look**: same tokens and theme as the site. Check 320px wide, a phone and
  a desktop.
- If the site's `js/live.js` protocol changes, change `js/bridge.js` to
  match (and the other way round).
