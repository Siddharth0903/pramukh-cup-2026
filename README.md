# Pramukh Cup 2026 website: handover notes

Read this first if you are a chat (or a person) picking up work on this site.

## What this is

The website for Pramukh Cup 2026, a Toronto cricket tournament. It began as a
copy of the OISCT 2025 site and was then redesigned.

- **The address to share** is GitHub Pages:
  https://codewvansh.github.io/pramukh-cup-2026/, served from the `main`
  branch of the GitHub repository `codewvansh/pramukh-cup-2026` (see
  HOSTING.md there). Match day updates show live only at this address.
- It is built and checked as a Claude artifact,
  https://claude.ai/artifact/XzcMhhhRN6vD6k54WXMzLx (slug
  `fafd581b-8630-4ea3-87fa-47b958aec969`), private to the owner, and its
  files are copied to the repository as they are. The artifact cannot reach
  the live updates database (claude.ai pages cannot reach outside
  services), so there it shows `data/tournament.js` only.
- There is no build step and no framework: plain HTML, CSS and JavaScript.
  The one built file is `js/vendor/firestore.js` (see "Match day updates").
- An earlier React (Create React App) version existed. It is retired. Do not
  bring it back or add a build step.

## Rules for anyone changing it

1. **Work on this artifact, not a copy.** List its files and read the current
   version of each file you will touch before editing. Never edit from memory
   or from an old chat: another chat may have changed the file since.
2. **Change only the files your task needs** and publish only those files
   (patch mode). Leave every other file as it is.
3. **Keep the look** (see "Design"): one theme on every page. Use the colour,
   shadow and font tokens at the top of `css/site.css`; do not hard-code new
   colours or shadows, and restyle shared pieces in the "Site theme" section
   rather than page by page. Entrance and scroll animations belong to Home
   and the loading screen only.
4. **Do not rename or move files.** Adding files is fine.
5. **Check phone and desktop.** The layout switches at 768px: bottom tab bar
   below, links in the top bar above. Nothing may scroll sideways at 320px.
   Check the admin page too (see "Match day updates") if you touch the
   schedule, the caps, the teams, `js/core.js`, `js/standings.js` or
   `js/live.js`: it loads those files from this site.
6. If you change how something works, update this file in the same publish.
7. **After changing any file in `css/`, `js/` or `data/`, raise the `?v=`
   version on every stylesheet and script link in `index.html`** (one new
   value for all of them, for example `?v=20261221-1`). GitHub Pages lets
   browsers keep files for 10 minutes, and an ordinary reload reuses them,
   so without a new version visitors can keep seeing the old files for a
   while (owner's report, 20 Dec 2026).

## How to publish a change (Claude artifact tools)

- `list_files` on the slug shows every file and the live version id.
- `read_file` fetches the files you need.
- Small text change: `edit_version` with `path` (for example
  `path: "data/tournament.js"`), `base_version` set to the live version.
- Bigger change or new files: write the files, then `publish_files` with the
  slug, `base_version`, and `mode: "patch"` naming only the changed files.
- A "conflict" answer means someone published in between. List the files again,
  re-read what you are changing, redo the edit on the fresh copy, and retry.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | The frame only: top bar with the desktop links, phone tab bar (five tabs: Home, Schedule, Teams, Standings, Heroes), the empty match pop-up, and the `<script>` list. |
| `css/site.css` | All styling. Tokens first, then the frame, shared pieces, one section per page, then "Site theme" (the look every page shares: background, frosted bars, cards, pill controls), and last the slab-numerals list. |
| `data/tournament.js` | **All content**: tournament day facts, teams (zone, group, captain, colour, squad), schedule, standings, caps, sponsors. On the day, the admin page's saves lay over the schedule and caps (see "Match day updates"). |
| `data/rules.js` | The wording of the Rules page. Not loaded now (see "Rules, off for now"). |
| `js/core.js` | Shared helpers (`Cup.esc`, `Cup.badge`, `Cup.banner`, `Cup.players`, `Cup.playerPicture`, `Cup.findTeam`, `Cup.isTBA`, `Cup.link`, pop-up helpers, image fallbacks). The CricHeroes frame helpers (`Cup.embed`, `Cup.hasEmbed`, `Cup.cricheroesLink`) are still here but no page uses them now. |
| `js/avatars.js` | `Cup.avatar(seed, colour)`: draws the cartoon cricketer as inline SVG, in the team's jersey colour. `seed` picks the avatar; `Cup.avatarSeeds` in `js/core.js` gives each team the same set in its own scrambled order. |
| `js/live.js` | Listens to the match day updates in the organisers' Firebase database and lays them over `Cup.data.schedule` and `Cup.data.caps` (see "Match day updates"). Holds the Firebase project settings (`FIREBASE`). Loads right after `js/core.js`, before the pages. |
| `js/vendor/firestore.js` | The Firestore listener `js/live.js` loads once the page has drawn: a small build of the official Firebase JS SDK (Apache License 2.0), made from `tools/firebase/` (`npm install && npm run build` there). Do not edit by hand. |
| `tools/firebase/` | The source and recipe for `js/vendor/firestore.js`. Not loaded by the site. |
| `js/schedule.js` | Schedule page: Past / Live / Upcoming tabs, search and group buttons; the CricHeroes card and score cards on Past and Live; the fixture rows of Upcoming (`Cup.fixtures.list`, `Cup.fixtures.status`, also used by team pages); the match pop-up; the scroll, tap and "Opening CricHeroes" motion. Rows and cards put the two teams side by side, "Team 1 v Team 2". |
| `js/home.js` | Home page: one full-screen stage around the crest (rings, countdown, date and venue) over the animated background; scrolling down shows About the tournament (with the motto) and BAPS Charities. Their wording is at the top of the file. No fixtures and no buttons to other pages (owner's request, Dec 2026). |
| `js/ball.js` | The 3D cricket ball (`Cup.ball.mount`): one small WebGL shader, no library. Used by the loading screen. |
| `js/loader.js` | The loading screen in `index.html`: the ball bounces while the crest and fonts load, then clears. Sets `Cup.ready`, which Home waits for before its entrance. |
| `js/teams.js` | Teams page (only a card per team: cinematic banner, name and zone; the card opens the team) and each team's page (banner, facts, the player cards, the team's matches). |
| `js/standings.js` | Standings: one card per group holding its points table (Pos, Team, M, W, L, Pts, NRR), worked out from the schedule's results, and the small CricHeroes card under them. `Cup.standings.leaders()` gives each group's leader (the admin page loads this file and uses it for the final). |
| `js/heroes.js` | Heroes page (the fifth tab): the Orange Cap and Purple Cap cards and the CricHeroes leaderboard card. |
| `js/rules.js` | Rules page (reads `data/rules.js`): search, jump chips, one card per section. Not loaded now. |
| `js/sponsors.js` | Sponsors page. Not loaded now. |
| `js/app.js` | The router: picks the page from the address and marks the current link; `Cup.refresh()`, which draws the open page again when saved data arrives. |
| `img/`, `fonts/`, icons | Logo (transparent PNG), default avatar, the captains' headshots (`img/captains/`), the three self-hosted fonts, favicon and app icons. |

Scripts are ordinary (not modules) and load in the order listed in
`index.html`. Each page file sets `Cup.pages.<name> = { render(root, param) }`.

## Addresses

The page shown follows the address: `#home` (or nothing), `#schedule`,
`#teams`, `#team-3` (third team in the list), `#standings` and `#heroes`.
Any other
address leaves the page as it is (Home on a first visit). Use plain names
only: letters, digits and hyphens. Links are
ordinary `<a href="#schedule">`.

To add a page: create `js/<name>.js`, add its `<script>` line to `index.html`
before `js/app.js`, add the name to `PAGES` in `js/app.js`, and add links with
`data-nav="<name>"` in the top bar and the tab bar. The tab bar is full (five
tabs): a sixth page needs a "More" menu again. Its styles are still in
`css/site.css` (`.nav__more`, `.sheet-links`) and the menu's markup and
script are in the site's history (December 2026, before Rules came off).
A page that shows schedule or caps data gets drawn again when saved
data arrives (`Cup.refresh` in `js/app.js`); add the name to `STATIC` there
if it shows neither. While that redraw runs, `Cup.quietDraw` is true: skip
entrance motion then.

## Common changes

All of these are edits to `data/tournament.js` only. On match day, results
go in through the admin page instead (see "Match day updates").

- **Schedule**: one line per entry in `schedule`, in playing order.
  A match is `{ series, group, team1, team2, matchDate, matchTime, location,
  status, score1, score2, result, cricheroes }`. `team1` and `team2` must match
  a `teamName` exactly. An event without teams (opening ceremony, exhibition)
  is `{ type: "event", title, detail, matchDate, matchTime, status }` and shows
  as a plain row that does not open. The final uses "Group A winner" /
  "Group B winner" until it is known: replace them with the two team names
  then. Use `"TBA"` for anything undecided. `status` is `"Upcoming"`
  (default), `"Live"` or `"Past"` and picks the tab the match sits under.
  `score1` / `score2` (e.g. `"142/6 (20)"`) and `result` show on Live and Past.
  `cricheroes` is the match's CricHeroes address: the full
  `https://cricheroes.com/...` one, or the app's `https://chshare.link/...`
  share link (see "CricHeroes integration" under Known gaps). Within a tab, matches
  group under a heading per `matchDate`, and the date filter appears once that
  tab has more than one date. Past lists the latest result first. The page
  opens on Live when a match is live, otherwise on Upcoming. The group
  buttons (All / Group A / Group B) and the search (team or zone) filter the
  open tab; events only show while nothing is filtered. Until the visitor
  picks a tab, the page picks again whenever saved data arrives, so a match
  started from the admin page opens the Live tab. The page shows no
  match counts, no CricHeroes frames and no when/where/format box
  (owner's request, Dec 2026); a tab with no matches says so in one line.
- **Past and Live (CricHeroes)** (owner's request, Dec 2026): both tabs open
  with a navy CricHeroes card whose button opens the tournament's past or
  live matches on CricHeroes (`tournament.cricheroes` plus
  `/matches/past-matches` or `/matches/live-matches`; with `cricheroes` set
  to `""` the card does not show). Each match is a score card: the two teams
  with their scores, a red "Won" tag on the side named in `result`
  ("<team> won ..."), the result, and a button at the bottom: "Scorecard"
  on Past, "Live score" on Live (red, with a red bar running along the
  card's top). The button opens the match's own `cricheroes` link; a match
  without one gets "Find the scorecard", which opens the tournament's past
  or live matches. Tapping the rest of the card opens the match pop-up.
  Upcoming keeps the plain rows.
- **Day facts** (date, hours, venue, address): `tournament` at the top of the
  file. Home counts down from them and shows the date and the start time
  only (the part of `hours` before "to"; the end time is not shown, owner's
  request, Dec 2026). The venue and address link to Google Maps directions,
  built from `venue` and `address`; set `mapLink` in `tournament` to a full
  https link to point it somewhere else.
  `format` and `note` are kept in the data but no page shows them now.
- **Team names, zone, group, captain, colour, squad**: the `teams` list.
  Renaming a team means renaming it in `schedule` and `standings` too.
- **Player names**: each team's `players` list, captain first. A player is a
  name in quotes, or `{ name: "Full Name", photo: "img/players/x.jpg" }`
  once there is a photo. The captain's entry must be spelt exactly like
  `captainName`, or the captain shows twice. The squads are the real ones,
  from the organisers' sign-up sheet "Pramukh Cup 2026- Players" (Dec 2026),
  matched to teams by the sheet's mandal / captain column. Names are as
  signed up, with all-lower-case or all-capital names put in normal
  capitals; "Pankajpatel" was written "Pankaj Patel", one repeated
  "Yash Brahmbhatt" (Keshav Kings) was dropped, and Keshav Kings' captain
  (signed up as "Tarangkumar Patel") is listed as "Tarang Patel", as in
  `captainName`. The captain of Pragji Veers is spelt "Rajiv Tarsarya", as
  on the sheet (it was "Tarsanya" from the schedule PDF). Squads have 11 to
  12 players; the team page no longer shows a squad count (owner's request,
  Dec 2026). The old `squadNote` is gone.
- **Player pictures**: a photo if set. Otherwise a cartoon cricketer whose
  jersey is the team's `jerseyColor` (the colour of its banner). Every team
  uses the same set of avatars, but in its own scrambled order (owner's
  request, Dec 2026; before, every captain got the same helmet avatar):
  every captain gets a different avatar, never the wicket keeper (keeper
  gloves), and the three cards after the captain also differ from every
  other team's at the same places. `Cup.avatarSeeds` in `js/core.js` works
  the order out from the team's name and place in the list, so it never
  changes between visits; `Cup.avatarIsKeeper` in `js/avatars.js` tells it
  which avatars are keepers (keep it in step with how `Cup.avatar` picks the
  head and prop). No turbans (owner's request). Every avatar has the same
  warm, light-brown skin tone (`SKIN` in `js/avatars.js`, owner's request,
  Dec 2026); hair, expression, headwear and props still vary.
  `cartoonAvatars: false` on a team shows a plain head-and-shoulders
  placeholder in its colour instead. A team with an empty `players` list
  still shows 11 placeholder cards on its page (the captain first, if
  `captainName` is set): the team page never says "to be announced".
- **Captain headshots** (owner's request, Dec 2026): each team's
  `profileImage` is its captain's photo in `img/captains/<team>.jpg`
  (square, 400 x 400, cropped around the face from the photos the owner
  sent). It takes the place of the team's lettered circle in the schedule
  (rows, score cards, the match pop-up) and the standings, ringed in the team
  colour. The captain's entry in `players` points to the same photo, so their
  card on the team page and in the pop-up's squad matches. Heroes keeps the
  lettered circle beside each player (`Cup.badge(team, true)`), because a
  captain's face there would read as that player's photo. All ten teams
  have one; Tapo Murti Central's (Utkarsh Patel) came last, on 21 Dec 2026.
  A photo that fails to load falls back to the circle.
- **Team wallpapers**: set `wallpaper` on the team to an image added to the
  site (for example `img/teams/pragji-veers.jpg`, 3:1, about 1500 x 500) or a
  full https link. Empty means the cinematic title card: the group and the
  team name in Cinzel on the team's `jerseyColor` (the team page's big banner
  also shows the zone). Under every banner the card shows the team name and,
  smaller, the zone.
- **Standings**: only the points tables (the Points table / Caps switch
  came off, owner's request, Dec 2026; the caps moved to Heroes).
  - **Points table**: worked out from the results, nothing to type. Every
    group match on the Schedule marked `"Past"` counts: its result names the
    winner ("<team> won ...", "Match tied", "No result"; without a result,
    the higher score wins), and its two scores give the net run rate. A side
    that is all out ("64/10 (9.1)" or "64 all out (9.1)") counts its full
    overs, as CricHeroes does; a no result counts for points but not for the
    net run rate. Points: `tournament.pointsForWin` (2) and
    `tournament.pointsForTie` (1, also for a no result); overs:
    `tournament.oversPerSide` (10). Each group gets its own table, sorted by
    points, then net run rate, then wins, with the leader marked once any
    team in that group has played, and each team's results so far as small
    W / L / T / N dots under its name. The table headers and numbers are
    centred, so "Pos" and "Team" read as two words (owner's request).
    The `standings` list in the data normally stays at 0. Typing numbers
    there (for example copied from CricHeroes' table) makes the page show
    them as typed instead, as soon as any team has `match` above 0; set them
    back to 0 to go back to the worked-out tables. The owner wants the
    table to keep itself up to date (26 Dec 2026), so the rows stay at 0.
    Matches 1, 2 and 7 were saved without their overs (or a run out), so
    their schedule entries carry a `standingsFix`, worked out from
    CricHeroes' own table. Each one is used only while the saved scores are
    exactly the ones it was made for, so a score corrected on the admin page
    takes over by itself. The admin page now asks for the overs of a side
    that won by wickets.
    CricHeroes itself cannot be shown or read by the site: it has no public
    API, it refuses automated reads, browsers do not let one site read
    another, and Claude's preview blocks frames from other sites. A small
    navy card under the tables opens the points table on CricHeroes.
- **Heroes** (its own tab, owner's request, Dec 2026): the Orange Cap
  (most runs) and the Purple Cap (most wickets), from `caps.orange` and
  `caps.purple` in the data or the lists saved on the admin page, typed in
  from the tournament's Leaderboard on CricHeroes. Each shows its leader in a
  big card (orange or purple, with a cricket cap that drops in): their avatar
  from their team's squad (if the name is spelt as in the players list),
  team, "in N matches" and strike rate (from `balls`) or economy (from
  `overs` and `runs`) when given, and the number, which counts up as the
  page opens. The next four follow in a list. Ties sort by strike rate
  (Orange) or economy (Purple). With nothing typed in, each card says the
  leader shows after the first match. A small card under them opens the
  full leaderboard on CricHeroes.
- **CricHeroes**: `tournament.cricheroes` feeds the CricHeroes card on Past
  and Live (above). `tournament.cricheroesEmbed` is still in the data, but
  no page shows the frames now (owner's request, Dec 2026). A match's own
  `cricheroes` link shows on its score card, on its row on team pages and in
  its pop-up.
- **Sponsors**: the `sponsors` list, `{ name, image }`. Not shown now.
### Rules, off for now

The owner asked for the Rules page to come off the site (Dec 2026), and
Heroes took its place as the fifth tab. `js/rules.js`, `data/rules.js` and
their styles stay in place. Its wording is still OISCT 2025's (see Known
gaps). To bring it back: add `<script src="data/rules.js">` and
`<script src="js/rules.js">` to `index.html` before `js/app.js`, add
`"rules"` to `PAGES` and `STATIC` in `js/app.js`, and give it a link (the
tab bar is full, see "Addresses"). The page has a search field, an "Open
all" button, a chip per section that jumps to it, and a key for the `+2` /
`-5` / free-hit pills.

### Sponsors, off for now

The owner asked for the Sponsors page to come off the site (Dec 2026).
`js/sponsors.js`, its styles in `css/site.css` and the `sponsors` list stay
in place. To bring it back: add its `<script>` line to `index.html` before
`js/app.js`, add its name to `PAGES` in `js/app.js`, and give it a link (see "Addresses").

## Match day updates (the admin page)

Asked for by the owner (Dec 2026) so results can be moved on during the
day without editing files, and kept off this site (owner's request,
Dec 2026): visitors see no link, page or wording about it, and `#admin`
leads nowhere. The admin page is a **separate site with its own GitHub
repository** and its own README. Its address is not written in this
repository, on purpose: the owner has it.

- **Where updates are kept**: one document, `live/state`, in the
  organisers' Firebase project (Cloud Firestore, free Spark plan, location
  northamerica-northeast2, Toronto). `FIREBASE` at the top of `js/live.js`
  names the project (`apiKey` and `projectId`: "Web API Key" and "Project
  ID" in the Firebase console's Project settings > General). These are not
  secret; the rules below decide who may do what. Empty settings: no live
  updates, the file only.
- **What the document holds**: `matches`, one entry per changed schedule
  entry, keyed from its `series` or `title` ("Match 3" is `match-3`,
  "Final" `final`, "Opening ceremony" `opening-ceremony`), with only the
  fields that differ from the file (`status`, `score1`, `score2`,
  `result`, `cricheroes`, `team1`, `team2`) and `at`; and `heroes`,
  `orange` and `purple`, each `{ rows, at }`. Renaming a match's `series`
  in the file changes its key, so its saved changes stop showing (Reset
  first, or save it again after).
- **Who sees it**: every visitor at the GitHub Pages address, signed in to
  nothing, within a second or two, on every page (the open page draws
  again without moving). `js/live.js` keeps one connection while the page
  is in view and lets go after a minute in the background (Firestore's
  free plan allows 50,000 reads a day; each save costs one read per open
  page, so a full match day stays well inside it).
- **Who can save**: only the admin login, `pramukh-cup-admin@example.com`
  in the project's Authentication > Users (a login name, not a mailbox).
  Its password is the admin PIN (6 digits), so Google checks the PIN; it
  is not written in either site's code. The admin page makes that login
  the first time ("First time here? Set the PIN"); once it exists, nobody
  can make it again from the page. To change the PIN, delete that user in
  Authentication > Users, then set the PIN again on the admin page. The
  database's rules (Firestore > Rules in the console, not in a file here)
  are:

  ```
  rules_version = '2';
  service cloud.firestore {
    match /databases/{database}/documents {
      match /live/{doc} {
        allow read: if true;
        allow write: if request.auth != null
                     && request.auth.token.email == "pramukh-cup-admin@example.com";
      }
    }
  }
  ```
- **How the admin page works**: it is served from the same host
  (codewvansh.github.io) and loads this site's `css/site.css`,
  `data/tournament.js`, `js/core.js`, `js/live.js` and `js/standings.js`
  from `/pramukh-cup-2026/`, so both always agree on the schedule, the keys
  and how saves are laid over the file. It signs in with the PIN, writes
  through Firestore's REST API, and shows this site in a frame ("What
  visitors see"). `js/live.js` gives it `Cup.live.keys`, `base`, `saved`,
  `put` and `config` for that. So renaming or moving those files, or this
  repository, breaks the admin page.
- **The old claude.ai admin artifact** ("Pramukh Cup Admin", slug
  `ea6f0f6f-617b-4422-80d1-62609a8fc0ba`) saved to the artifact's own
  database through an embed. It is retired: this site no longer reads that
  database or answers that page.
- After the day, copy the final results into `data/tournament.js` if the
  Firebase project is to be closed.

A typo in `data/tournament.js` (missing comma or quote) blanks the site with a
"tournament data could not be loaded" message. Check the syntax before publishing.

## Design

Asked for by the owner: **professional and modest**, not flashy.

- One theme on every page, taken from Home (owner's request, Dec 2026): soft
  light in the crest's colours and a fine grid behind the page, frosted top
  bar and tab bar, white cards with one soft shadow (`--card`, `--lift`,
  `--lift-up`, `--radius`), pill-shaped buttons, search fields and group
  buttons, and a short stitched red seam (like a ball's) under each page
  title. Page titles stand alone: no counts or links beside them. The look
  lives in the "Site theme" section of `css/site.css`.
- Colours come from the crest: navy for titles, links and badges; red is the
  single accent and only marks the current page, a match that is live now
  (a small dot), plus penalties and errors.
- The Schedule tabs are a pill track; a navy pill slides to the open tab.
  Fixture rows and score cards put the two teams side by side with a small
  "v" between them (owner's request, Dec 2026); on phones each side shows
  its badge over its name. Each team's name sits on two lines with its
  centre (`zone`) below (owner's request, Dec 2026); a one-word name takes
  the lower line so both centres line up.
- Champions pop-up (owner's request, Dec 2026): once the final (`series`
  "Final") is Past and its result names a winner ("<team> won ..."), the
  Schedule page greets each visitor once with a "Champions" pop-up: the
  winner's headshot, centre, result and both scores, with confetti from the
  bottom corners. It is remembered per result in localStorage
  (`cup-champions-seen`), so it comes back only if the result changes. A
  gold "Champions" line on the final's score card shows it again. With
  reduced motion the pop-up shows without confetti.
- Five tabs, the same on desktop and phones: Home, Schedule, Teams,
  Standings, Heroes (owner's request, Dec 2026: Rules off, so no "More").
- Past and Live motion: the CricHeroes card has a slowly turning ball seam
  and a light sweep now and then; score cards, rows and the card rise in,
  one after another, as they scroll into view; the CricHeroes buttons ripple
  from the point pressed and shrink a little while pressed, and their arrow
  slips out through the corner on hover; live dots pulse. Pressing any
  CricHeroes button shows "Opening CricHeroes in a new tab" for a moment.
  With reduced motion none of it moves; the note still shows.
- Type: Zilla Slab for titles (it echoes the crest lettering), Libre Franklin
  for everything else, and Cinzel only for the team names on team banners
  (asked for by the owner as a "cinematic" placeholder until banner images
  arrive). All three are self-hosted in `fonts/`. Numbers in tables use
  tabular figures.
- Team cards: the team name in Zilla Slab, navy, with the zone under it; the
  card lifts a little on hover. Team pages put the facts (captain, zone,
  group) in a card, with no squad count (owner's request, Dec 2026), and
  end with the team's matches: no note under
  the players or the matches, and no previous / next team links (owner's
  request, Dec 2026). The footer on every page reads only "Pramukh Cup 2026,
  Toronto".
- Teams page exception, asked for by the owner: team banners are cinematic
  title cards (flat team colour, letterbox bars, two see-through floodlight
  wedges, Cinzel name). The Teams page shows only these cards with the team
  name and zone under the banner; the player cards (cartoon avatar with the
  name under it) are on each team's page. No rating stars or skill dots
  (removed at the owner's request).
- Each team has its own `jerseyColor` (deep tones, white text passes AA).
  These are placeholders, not official team colours.
- Fixtures are written the cricket way: "Team 1 v Team 2".
- Motion: on every page except Home, only small touches: pop-ups opening,
  the tab pill sliding, cards lifting on hover, controls dipping when tapped.
- Home moves (owner's request, Dec 2026), built for phones first. It opens
  on one full-screen stage: the crest, given depth by a solid
  edge and a soft shadow (`--crest-edge`, `--crest-shade`), floats inside a
  stitched ball seam and a turning ring of text ("Samp, Suhradbhav, Ekta, Pramukh Cup,
  Toronto 2026"), over a background of soft light in the crest's colours, a
  fine grid, a cricket ground in thin lines and the motto drifting past in
  outline (it replaces the still background other pages have; `.is-home`
  on `<html>`). Under the crest: a countdown
  to the first ball, worked out in Toronto time from `date` and `hours` in
  `data/tournament.js` ("Live now" during the day; once the day is over the box is
  hidden, owner's request, Dec 2026),
  then the date and start time, then the venue and address as a link with a
  round navigation button beside it that opens directions in Google Maps.
  Tap the crest to toss it, drag it to tilt
  it; tapping the background leaves a pitch mark that ripples out. A small
  red ball rolling down a track at the foot of the stage invites a scroll
  (tap it to jump). Below: About the tournament, with the motto, and BAPS
  Charities, in frosted cards that rise in as they come into view while the
  stage eases back; the footer ends the page. The background colours are tokens at the top of `css/site.css` (`--glass`,
  `--glow-*`, `--grid`, `--words`, `--halo`).
- Loading screen (every page, first load): the 3D ball bounces and spins
  while the crest and fonts load (at least 1.4 s on the first visit in a
  session, never more than 5 s), then flies at the viewer and Home's crest
  tosses in. All motion is off for visitors who ask for reduced motion:
  no loading screen, and Home shows still.
- Light theme only, on purpose (the crest is drawn for a light background).
- Wording: sentence case, plain and short. "To be announced" for unknowns.

## Decisions so far

- No highlights / top moments section. A Heroes page holds the
  Orange and Purple Caps (owner's request, Dec 2026).
- Home is one main element, the crest (owner's request, Dec 2026): no
  fixture preview and no "View the schedule" / "See the teams" buttons. The
  tab bar and top bar lead to the other pages. About the tournament and BAPS
  Charities came back below the stage, as scroll content (owner's request).
  BAPS Charities has no page of its own (owner's choice).
- Schedule has Past / Live / Upcoming tabs again (owner's request, Dec 2026),
  set by each match's `status`. This replaced the earlier single list.
- Ten real teams in two groups of five, with zones and captains from the
  organisers' schedule PDF. Real squads from the organisers' player sign-up
  sheet (Dec 2026). Banner images come later.
- Teams page: team cards only; tapping a card opens the team and its player
  cards (owner's request, Dec 2026). All teams get the cartoon avatars, the
  same set for every team, each in its team colour, with no turbans. Never
  show "to be announced" on the Teams or team pages: placeholder cards
  instead. The search still finds a team by a captain's or player's name.
- Five pages: Home, Schedule, Teams, Standings and Heroes. Rules and
  Sponsors are off for now (owner's request, Dec 2026).
- No live-stream page. The Live tab shows any match marked `"Live"` with the
  score as entered.
- Matches are scored on CricHeroes
  (tournament 2321093, https://chshare.link/tournament/kCk7e7). The site
  showed CricHeroes' pages in frames for a while; the owner then asked for
  them, the tournament link and the CricHeroes wording to come off Schedule
  and Standings (Dec 2026). Later the owner asked for Past and Live to link
  to CricHeroes again, as cards with a scorecard button on each match (see
  "Past and Live (CricHeroes)"). Scores are entered by hand: on the admin
  page on the day, or in `data/tournament.js`. Standings work themselves
  out from them.
- OISCT branding replaced everywhere with the Pramukh Cup crest.
- No visitor tracking. The only database is the match day saves (see
  "Match day updates"); everything else is static.
- The admin page is a separate site, not part of this one (owner's
  request, Dec 2026). Live updates moved from the artifact's database on
  claude.ai to Firebase (owner's choice, 20 Dec 2026), so they reach the
  GitHub Pages address, which visitors open without signing in to
  anything.

## Known gaps

- Squads: a few players signed up with a first name only (for example
  "Sharad", "Gunjan", "Anuj"), and Pramukh Warriors lists both
  "Patel Harsh" and "Harsh Patel", which may be the same player. Kept as
  signed up until the organisers say otherwise. On 20 Dec 2026 the owner
  took 12 players off the squads: Dev and Vishal (BE Sevaks), Dilip Nandha
  and Rakesh Vyas (Tapo Murti Central), Biren Patel and Rahil Kanani
  (Keshav Kings), Amrish Kotecha and Gyan (Samp Spartans), Jenish Vekariya
  (Pramukh Warriors), and Moksh Beldar, Jigs Patel and Raj Patel (Pragji
  Veers). On 21 Dec 2026 the owner took 4 more off: Dhruv Chetan Soni
  (Sarvasva), Ritesh Dalwadi (BE Sevaks), Nehanshu Nai (Samp Spartans) and
  Keval Patel (Sahajanandi Team), and added Harsh Patel to Samp Spartans
  in Nehanshu Nai's place. Keshav Warriors and Pramukh Warriors also list
  a "Harsh Patel": on Heroes, the team tells them apart. Later on 21 Dec
  the owner sent Tapo Murti Central's (Brampton Central) full list: Vivek
  Thakkar is off, Saumya Soni and Sagar Kakadiya are on, and the squad is
  now in the owner's order. Then Sahajanandi Team's: Ruchir is off and
  "Ved" is now "Ved Patel". That list gave Yash, Parth and Manav by first
  name only, so the surnames they signed up with stay (Yash Khandla, Parth
  Patel, Manav Parekh). Squads follow the owner's order, captain first.
  On 22 Dec 2026 the owner put Ritesh Dalwadi back on BE Sevaks, in his
  old place. Then Sarvasva's full list: Bhavesh Patel and Ankit Lakhani
  are off; Jay Shah, Prit Patel and Ruchir Prajapati are on.
- The Rules page (off for now) still has OISCT 2025's wording, which
  describes 8-a-side indoor play ("maximum of 8 players",
  the Impact Player rule for 8 v 9, "7 wickets (8 batsmen)"), but the
  organisers' schedule says 11 players per team. Needs the organisers' rules
  for 11-a-side before `data/rules.js` is changed.
- Team colours and banner title cards are placeholders until the owner sends
  banner images.
- Sponsor banners and the BAPS Charities logo still load from the OISCT 2025
  site's storage links. They show on a normal web host but not inside the
  Claude artifact preview, which blocks images from other sites. To make them
  show everywhere, add the image files to `img/` and point to those.
- Code of Conduct rule 3 ends mid-sentence ("...will result"). It was like
  that in the source rules and needs the organisers' wording.

- **CricHeroes integration (checked 19 Dec 2026; the frames are no longer
  shown, kept here in case they come back).**
  - CricHeroes has no public API, API keys or published embed code, and no
    Claude plugin or connector exists for it. Its Cloudflare protection
    blocks automated requests from servers, so the site cannot pull data
    from it.
  - The main site (cricheroes.com) and its `cricheroes.com/tournament-embed/`
    pages send `frame-ancestors 'none'`: they cannot be shown inside other
    sites.
  - The frames use `iframe.cricheroes.com`, CricHeroes' host for embeddable
    pages. Another 2026 tournament site frames
    `iframe.cricheroes.com/tournament/{id}/{slug}/matches`, so `past` and
    `live` use that form. It could not be opened from here to confirm it for
    this tournament. The `standings` address (`/point-table`) is a guess
    based on the main site's address. Check both on the real web address; if
    a frame shows an error, set it to `""` or ask CricHeroes for embed codes.
  - Single-match scorecards cannot be embedded; Past and Live score cards
    link to them instead (each match's `cricheroes` link).
  - Share links (checked 19 and 26 Dec 2026). The app's Share button gives
    `https://chshare.link/...` links (the admin page takes the whole share
    message and keeps the link). Their page sends desktops to the
    cricheroes.in address it wraps; on phones it tries the app, then the
    store. iPhones open chshare.link links in the CricHeroes app by
    themselves. Android doesn't: Google's App Links check shows
    cricheroes.com and cricheroes.in tied to the app
    (`com.cricheroes.cricheroes.alpha`) but not chshare.link, so a tap
    opened the browser. On Android, `js/core.js` (`Cup.appLink`) turns a tap
    on a chshare.link link into a request for the CricHeroes app, with the
    link itself as the fallback, so it opens in the browser as before if
    the app can't take it (owner's request, 26 Dec 2026). Not tested on a
    real Android phone from here; the full cricheroes.com or cricheroes.in
    address always opens the app. The site cannot unwrap a share link in
    the browser (chshare.link does not allow other sites to read it).
    Claude can: the full address is in the page's `__NEXT_DATA__`
    (`link_data.url`).
  - The frames never show inside the Claude artifact preview, which blocks
    frames from other sites. The site is not on a normal web host yet.
  - CricHeroes lists the tournament as 26 to 27 December 2026 with 10 teams;
    the site has one day, Saturday 26 December, from the organisers' PDF.

## Putting it on a normal web host

It is on GitHub Pages already (see "What this is"). For another static host,
copy every file as it is; no build command, and the publish folder is the
site root. The live updates come along (any host can read the Firebase
database), but the admin page expects this site at `/pramukh-cup-2026/` on
its own host, so it would need its paths changed.
