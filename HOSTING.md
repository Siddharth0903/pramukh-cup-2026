# Hosting (GitHub Pages)

This repository is a hosted copy of the Pramukh Cup 2026 website. GitHub
Pages serves it from the `main` branch, root folder, at
https://codewvansh.github.io/pramukh-cup-2026/

- **Where changes are made:** the site is built and edited as the Claude
  artifact "Pramukh Cup 2026" (see README.md, the handover notes). This
  copy matches artifact version 1797751939-357e (20 Dec 2026: captain
  headshots in `img/captains/`). After the
  artifact changes, copy its files here again, as they are, and push to
  `main`; Pages updates within a minute or two.
- **No match day updates here yet.** Results saved on the organisers'
  admin page live in the artifact's database on claude.ai, which only the
  claude.ai link can read. This copy shows `data/tournament.js` only.
  Live updates for this address are being moved to Firebase (a free
  Google database both this site and a new admin page can reach); until
  that is in place, to show results here, copy them into that file and
  push.
- **The admin page is not hosted here**, on purpose: it only works at its
  own claude.ai link, and visitors should not find it. A backup of its
  files is on the `claude/admin-site` branch, which GitHub Pages does not
  serve.
- **Files only in this repository:** `HOSTING.md` (this file), `.nojekyll`
  (tells GitHub Pages to serve the files as they are) and
  `cricheroes-frame-test.html`.
- **`cricheroes-frame-test.html`**, at
  https://codewvansh.github.io/pramukh-cup-2026/cricheroes-frame-test.html,
  checks whether CricHeroes lets its pages show inside this site. On 19 Dec
  2026 every box was blank: CricHeroes answered with a Cloudflare 403 page
  that browsers will not show inside another site, even for USCL 2026,
  whose own site embeds it. CricHeroes has to allow this site's address
  first. Open this page again after asking them.
