# Pramukh Cup 2026 website: handover notes

Read this first if you are a chat (or a person) picking up work on this site.

## What this is

The website for Pramukh Cup 2026, a Toronto cricket tournament. It began as a
copy of the OISCT 2025 site and was then redesigned.

- It lives in one Claude artifact: https://claude.ai/artifact/XzcMhhhRN6vD6k54WXMzLx
  (slug `fafd581b-8630-4ea3-87fa-47b958aec969`).
- **The artifact's files are the site and the source.** There is no build step,
  no framework and no other copy. Plain HTML, CSS and JavaScript.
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
6. If you change how something works, update this file in the same publish.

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
| `index.html` | The frame only: top bar, desktop links, phone tab bar (four tabs), the empty match pop-up, and the `<script>` list. |
| `css/site.css` | All styling. Tokens first, then the frame, shared pieces, one section per page, then "Site theme" (the look every page shares: background, frosted bars, cards, pill controls), and last the slab-numerals list. |
| `data/tournament.js` | **All content**: tournament day facts, teams (zone, group, captain, colour, squad), schedule, standings, sponsors. |
| `data/rules.js` | The wording of the Rules page. Not loaded now (see "Rules and Sponsors, off for now"). |
| `js/core.js` | Shared helpers (`Cup.esc`, `Cup.badge`, `Cup.banner`, `Cup.players`, `Cup.playerPicture`, `Cup.findTeam`, `Cup.isTBA`, `Cup.link`, pop-up helpers, image fallbacks). The CricHeroes frame helpers (`Cup.embed`, `Cup.hasEmbed`, `Cup.cricheroesLink`) are still here but no page uses them now. |
| `js/avatars.js` | `Cup.avatar(seed, colour)`: draws the cartoon cricketer as inline SVG, in the team's jersey colour. `seed` picks the avatar; `Cup.avatarSeeds` in `js/core.js` gives each team the same set in its own scrambled order. |
| `js/schedule.js` | Schedule page: Past / Live / Upcoming tabs, search and group buttons, the rows by date, and nothing else; the fixture rows (`Cup.fixtures.list`, `Cup.fixtures.status`, also used by team pages) and the match pop-up. |
| `js/home.js` | Home page: one full-screen stage around the crest (rings, countdown, date and venue) over the animated background; scrolling down shows About the tournament (with the motto) and BAPS Charities. Their wording is at the top of the file. No fixtures and no buttons to other pages (owner's request, Dec 2026). |
| `js/ball.js` | The 3D cricket ball (`Cup.ball.mount`): one small WebGL shader, no library. Used by the loading screen. |
| `js/loader.js` | The loading screen in `index.html`: the ball bounces while the crest and fonts load, then clears. Sets `Cup.ready`, which Home waits for before its entrance. |
| `js/teams.js` | Teams page (only a card per team: cinematic banner, name and zone; the card opens the team) and each team's page (banner, facts, the player cards, the team's matches). |
| `js/standings.js` | Standings: one card per group holding its points table (Pos, Team, M, W, L, Pts, NRR), and nothing else. |
| `js/rules.js` | Rules page (reads `data/rules.js`). Not loaded now. |
| `js/sponsors.js` | Sponsors page. Not loaded now. |
| `js/app.js` | The router: picks the page from the address and marks the current link. |
| `img/`, `fonts/`, icons | Logo (transparent PNG), default avatar, the three self-hosted fonts, favicon and app icons. |

Scripts are ordinary (not modules) and load in the order listed in
`index.html`. Each page file sets `Cup.pages.<name> = { render(root, param) }`.

## Addresses

The page shown follows the address: `#home` (or nothing), `#schedule`,
`#teams`, `#team-3` (third team in the list), `#standings`. Any other
address leaves the page as it is (Home on a first visit). Use plain names
only: letters, digits and hyphens. Links are
ordinary `<a href="#schedule">`.

To add a page: create `js/<name>.js`, add its `<script>` line to `index.html`
before `js/app.js`, add the name to `PAGES` in `js/app.js`, and add links with
`data-nav="<name>"` in the top bar and the tab bar (widen the tab bar's
grid in `css/site.css` for a fifth tab).

## Common changes

All of these are edits to `data/tournament.js` only.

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
  `cricheroes` is the match's full `https://cricheroes.com/...` address,
  never the app's `chshare.link` share link (see "CricHeroes integration"
  under Known gaps); Past rows
  link to its scorecard, Live rows to its live score. Within a tab, matches
  group under a heading per `matchDate`, and the date filter appears once that
  tab has more than one date. Past lists the latest result first. The page
  opens on Live when a match is live, otherwise on Upcoming. The group
  buttons (All / Group A / Group B) and the search (team or zone) filter the
  open tab; events only show while nothing is filtered. The page shows no
  match counts, no CricHeroes link or frames and no when/where/format box
  (owner's request, Dec 2026); a tab with no rows says so in one line.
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
  once there is a photo. **Only the captains are real; every other name is a
  sample name** until the owner sends the squads. The team pages no longer
  say so (owner's request, Dec 2026); `squadNote` in `tournament` is kept in
  the data but not shown.
- **Player pictures**: a photo if set. Otherwise a cartoon cricketer whose
  jersey is the team's `jerseyColor` (the colour of its banner). Every team
  uses the same set of avatars, but in its own scrambled order, and no two
  captains share one (owner's request, Dec 2026; before, every captain got
  the same helmet avatar). `Cup.avatarSeeds` in `js/core.js` works the
  order out from the team's name and place in the list, so it never changes
  between visits. No turbans (owner's request).
  `cartoonAvatars: false` on a team shows a plain head-and-shoulders
  placeholder in its colour instead. A team with an empty `players` list
  still shows 11 placeholder cards on its page (the captain first, if
  `captainName` is set): the team page never says "to be announced".
- **Team wallpapers**: set `wallpaper` on the team to an image added to the
  site (for example `img/teams/pragji-veers.jpg`, 3:1, about 1500 x 500) or a
  full https link. Empty means the cinematic title card: the group and the
  team name in Cinzel on the team's `jerseyColor` (the team page's big banner
  also shows the zone). Under every banner the card shows the team name and,
  smaller, the zone.
- **Standings**: the numbers in `standings` (copy them from the CricHeroes
  points table). Each group gets its own table (group comes from the team),
  with nothing else on the page: no notice, no CricHeroes table, link or
  wording (owner's request, Dec 2026). Sorting (points, then NRR) and the
  leader mark are automatic once any team in that group has played.
- **CricHeroes**: `tournament.cricheroes` and `tournament.cricheroesEmbed`
  are still in the data, but no page shows the tournament link or the frames
  now (owner's request, Dec 2026). A match's own `cricheroes` link still
  shows on its Past or Live row and in its pop-up.
- **Sponsors**: the `sponsors` list, `{ name, image }`. Not shown now.
- **Rules wording**: `data/rules.js`. Not shown now.

### Rules and Sponsors, off for now

The owner asked for the Rules and Sponsors pages and the "More" menu to come
off the site (Dec 2026). Their files (`js/rules.js`, `js/sponsors.js`,
`data/rules.js`), their styles in `css/site.css` and the `sponsors` list
stay in place. To bring a page back: add its `<script>` line(s) to
`index.html` before `js/app.js`, add its name to `PAGES` in `js/app.js`,
and add links (see "Addresses").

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
  On phones a fixture row stacks the two sides, badge over badge.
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
  `data/tournament.js` ("Live now" during the day, "Played on ..." after),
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

- No highlights / top moments section. No Heroes page.
- Home is one main element, the crest (owner's request, Dec 2026): no
  fixture preview and no "View the schedule" / "See the teams" buttons. The
  tab bar and top bar lead to the other pages. About the tournament and BAPS
  Charities came back below the stage, as scroll content (owner's request).
  BAPS Charities has no page of its own (owner's choice).
- Schedule has Past / Live / Upcoming tabs again (owner's request, Dec 2026),
  set by each match's `status`. This replaced the earlier single list.
- Ten real teams in two groups of five, with zones and captains from the
  organisers' schedule PDF. Other player names are sample names (asked for
  by the owner) until the real squads arrive. Banner images come later.
- Teams page: team cards only; tapping a card opens the team and its player
  cards (owner's request, Dec 2026). All teams get the cartoon avatars, the
  same set for every team, each in its team colour, with no turbans. Never
  show "to be announced" on the Teams or team pages: placeholder cards
  instead. The search still finds a team by a captain's or player's name.
- Four pages: Home, Schedule, Teams, Standings. Rules, Sponsors and the
  "More" menu are off the site for now (owner's request, Dec 2026).
- No live-stream page. The Live tab shows any match marked `"Live"` with the
  score as entered.
- Matches are scored on CricHeroes
  (tournament 2321093, https://chshare.link/tournament/kCk7e7). The site
  showed CricHeroes' pages in frames for a while; the owner then asked for
  them, the tournament link and the CricHeroes wording to come off Schedule
  and Standings (Dec 2026). Scores and standings are entered by hand in
  `data/tournament.js`.
- OISCT branding replaced everywhere with the Pramukh Cup crest.
- No visitor tracking and no database: the site is static.

## Known gaps

- Squads: only captains are real names so far; the rest are samples.
- Rules still describe 8-a-side (OISCT 2025 wording: "maximum of 8 players",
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
  - Single-match scorecards cannot be embedded; Past and Live rows link to
    them instead (each match's `cricheroes` link).
  - Share links redirect phones away from the web page (checked 19 Dec
    2026). The app's Share button gives `https://chshare.link/...` links.
    Their page sends desktops to the cricheroes.com address it wraps, but
    sends Android phones to the CricHeroes app or, without the app, the Play
    Store, and iPhones to the App Store or a "Download app" page. The site
    cannot unwrap them in the browser (chshare.link does not allow other
    sites to read it), so the data must hold the full cricheroes.com
    address, which opens the web page on any phone. Claude can resolve a
    share link: the full address is in the page's `__NEXT_DATA__`
    (`link_data.url`).
  - The frames never show inside the Claude artifact preview, which blocks
    frames from other sites. The site is not on a normal web host yet.
  - CricHeroes lists the tournament as 26 to 27 December 2026 with 10 teams;
    the site has one day, Saturday 26 December, from the organisers' PDF.

## Putting it on a normal web host

Copy every file as it is to any static host (Netlify, GitHub Pages, and so
on). No build command; the publish folder is the site root.
