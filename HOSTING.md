# Hosting (GitHub Pages)

This repository is a hosted copy of the Pramukh Cup 2026 website. GitHub
Pages serves it from the `main` branch, root folder, at
https://codewvansh.github.io/pramukh-cup-2026/

- **Where changes are made:** the site is built and checked as the Claude
  artifact "Pramukh Cup 2026" (see README.md, the handover notes), and its
  files are copied here as they are, then pushed to `main`; Pages updates
  within a minute or two. Since 20 Dec 2026 this repository is ahead of
  the artifact in one way: live match day updates through Firebase
  (`js/live.js`, `js/vendor/firestore.js`, `tools/firebase/`), which only
  work here. When copying from the artifact, keep those.
- **Match day updates show here, live.** The organisers' admin page saves
  to a Firebase database that this site listens to (README.md, "Match day
  updates"). Nobody needs to sign in to see them. The project is
  `pramukhcup26` (set in `js/live.js`). It was connected on 20 Dec 2026 and
  tested end to end: a save on the admin page showed on a visitor's page in
  under a second.
- **The admin page is not in this repository**, on purpose: it has its own
  repository and address, and nothing here links to it, so visitors don't
  come across it. It loads this site's data and scripts from
  `/pramukh-cup-2026/`, so keep this repository's name and those files'
  paths as they are. An older admin page for claude.ai is kept on the
  `claude/admin-site` branch, which GitHub Pages does not serve; it is
  retired.
- **Files only in this repository:** `HOSTING.md` (this file), `.nojekyll`
  (tells GitHub Pages to serve the files as they are),
  `cricheroes-frame-test.html`, and the Firebase files named above.
- **`cricheroes-frame-test.html`**, at
  https://codewvansh.github.io/pramukh-cup-2026/cricheroes-frame-test.html,
  checks whether CricHeroes lets its pages show inside this site. On 19 Dec
  2026 every box was blank: CricHeroes answered with a Cloudflare 403 page
  that browsers will not show inside another site, even for USCL 2026,
  whose own site embeds it. CricHeroes has to allow this site's address
  first. Open this page again after asking them.
