/* ==========================================================================
   schedule.js - the Schedule page (Past / Live / Upcoming tabs), the fixture
   rows and the match pop-up.
   Content comes from "schedule" and "tournament" in data/tournament.js. Each
   entry's "status" ("Upcoming", "Live" or "Past") decides its tab.
   Team pages reuse Cup.fixtures (list, status, wire).

   The page is the tabs, a search and the matches (owner's request, Dec
   2026): no match count, no CricHeroes frames, no when/where/format box.

   Past and Live (owner's request, Dec 2026) open with a CricHeroes card
   linking to the tournament's past or live matches there, and show each
   match as a score card with its own button: "Scorecard" (Past) or
   "Live score" (Live). The button uses the match's "cricheroes" link; a
   match without one links to the tournament's past or live matches.
   Upcoming keeps the plain rows. Both show the two teams side by side,
   facing each other with a "v" between them (owner's request, Dec 2026).
   Every CricHeroes link goes to the Pramukh Cup's own tournament there
   (tournament.cricheroes) or to its matches: the sample cards from other
   tournaments that showed before the day are gone (owner's request,
   Dec 2026).

   Motion: cards and rows rise in as they scroll into view, buttons ripple
   where they are pressed, and a CricHeroes button shows a short "Opening
   CricHeroes" note. None of it runs with reduced motion, except the note.

   An entry is a match (two teams, opens a pop-up) or an event (type: "event",
   such as the opening ceremony; a plain row that is not clickable).
   ========================================================================== */
(function () {
  "use strict";

  var Cup = window.Cup;
  if (!Cup || !Cup.data) return;
  var esc = Cup.esc;
  var isTBA = Cup.isTBA;

  var TABS = [
    { key: "past", label: "Past" },
    { key: "live", label: "Live" },
    { key: "upcoming", label: "Upcoming" },
  ];
  var chosenTab = null; // remembered while the visitor moves between pages

  function matches() {
    return Cup.data.schedule || [];
  }

  function isEvent(match) {
    return !!match && match.type === "event";
  }

  function isFinal(match) {
    return /final/i.test((match && match.series) || "");
  }

  /* "Past", "Completed", "Result" -> past; "Live" -> live; anything else -> upcoming. */
  function status(match) {
    var value = String((match && match.status) || "").trim().toLowerCase();
    if (/^(past|completed?|finished|result|done)/.test(value)) return "past";
    if (/^live/.test(value)) return "live";
    return "upcoming";
  }

  function has(value) {
    return value != null && String(value).trim() !== "";
  }

  function countMatches(items) {
    return items.filter(function (item) { return !isEvent(item.match); }).length;
  }

  /* A team's name on two lines, split where the two come out most even
     ("Tapo Murti" / "Central"). A one-word name keeps one line, set on the
     lower line so the centre under it lines up with the other side's. */
  function nameLines(name) {
    var words = String(name == null ? "" : name).trim().split(/\s+/);
    var cut = 0;
    var best = Infinity;
    for (var i = 1; i < words.length; i++) {
      var longer = Math.max(words.slice(0, i).join(" ").length, words.slice(i).join(" ").length);
      if (longer < best) { best = longer; cut = i; }
    }
    var lines = cut ? [words.slice(0, cut).join(" "), words.slice(cut).join(" ")] : [words.join(" ")];
    return '<span class="team-lines">' + lines.map(function (line) { return "<span>" + esc(line) + "</span>"; }).join("") + "</span>";
  }

  function teamCell(teamName, score) {
    var team = Cup.team(teamName);
    return (
      '<span class="fixture__team">' + Cup.badge(team) +
        '<span class="fixture__name">' +
          nameLines(teamName) +
          (team.zone ? '<span class="fixture__zone">' + esc(team.zone) + "</span>" : "") +
        "</span>" +
        (has(score) ? '<span class="fixture__score">' + esc(score) + "</span>" : "") +
      "</span>"
    );
  }

  function liveMark() {
    return '<span class="live-mark"><span class="live-dot" aria-hidden="true"></span>Live</span>';
  }

  function when(match, state) {
    if (state === "live") return '<span class="fixture__when">' + liveMark() + "</span>";
    var tba = isTBA(match.matchTime);
    return '<span class="fixture__when' + (tba ? " is-tba" : "") + '">' + esc(tba ? "Time TBA" : match.matchTime) + "</span>";
  }

  /* One row. "index" is the entry's position in the schedule list. */
  function row(match, index) {
    var state = status(match);

    if (isEvent(match)) {
      return (
        '<li class="fixture fixture--event">' +
          when(match, state) +
          '<span class="fixture__teams">' + esc(match.title || "Event") + "</span>" +
          '<span class="fixture__meta">' + esc(match.detail || "") + "</span>" +
        "</li>"
      );
    }

    var showScores = state !== "upcoming";
    var tag = isFinal(match)
      ? '<span class="tag tag--final">Final</span>'
      : match.group ? '<span class="tag">Group ' + esc(match.group) + "</span>" : "";
    var label = isFinal(match) ? "" : esc(match.series || "");

    var link = Cup.link(match.cricheroes);
    var outLink = "";
    if (link && state !== "upcoming") {
      outLink =
        '<a class="fixture__link" href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">' +
          (state === "live" ? "Live score on CricHeroes" : "Scorecard on CricHeroes") +
        "</a>";
    }

    return (
      '<li class="fixture-item' + (isFinal(match) ? " is-final" : "") + '">' +
        '<button type="button" class="fixture" data-match="' + index + '">' +
          when(match, state) +
          '<span class="fixture__teams">' +
            teamCell(match.team1, showScores ? match.score1 : "") +
            '<span class="fixture__v">v</span>' +
            teamCell(match.team2, showScores ? match.score2 : "") +
            (showScores && has(match.result) ? '<span class="fixture__result">' + esc(match.result) + "</span>" : "") +
          "</span>" +
          '<span class="fixture__meta">' + (label ? "<span>" + label + "</span>" : "") + tag + "</span>" +
        "</button>" +
        outLink +
      "</li>"
    );
  }

  /* Rows grouped under a heading per date, in the order given.
     options.level: heading level for the date (2 on the Schedule page, 3 when
     the list sits inside a section, as on team pages). */
  function list(items, options) {
    options = options || {};
    var tag = "h" + (options.level === 3 ? 3 : 2);
    var order = [];
    var byDate = {};
    items.forEach(function (item) {
      var key = isTBA(item.match.matchDate) ? "" : String(item.match.matchDate);
      if (!byDate[key]) {
        byDate[key] = [];
        order.push(key);
      }
      byDate[key].push(item);
    });

    return order
      .map(function (key) {
        var day = byDate[key];
        return (
          '<section class="day">' +
            '<div class="day__head">' +
              "<" + tag + ' class="day__title">' + esc(key || "Date to be announced") + "</" + tag + ">" +
            "</div>" +
            '<ul class="panel fixtures">' +
              day.map(function (item) { return row(item.match, item.index); }).join("") +
            "</ul>" +
          "</section>"
        );
      })
      .join("");
  }

  /* ----------------------- Past and Live: score cards ----------------------- */

  var OUT_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 16 16 8M9.5 8H16v6.5"></path></svg>';
  var NEW_TAB = '<span class="visually-hidden"> (opens CricHeroes in a new tab)</span>';
  var CH_PATHS = { past: "/matches/past-matches", live: "/matches/live-matches" };

  /* The tournament's past or live matches on CricHeroes ("" without a link). */
  function chLink(base, key) {
    base = Cup.link(base);
    return base && CH_PATHS[key] ? base.replace(/\/+$/, "") + CH_PATHS[key] : base;
  }

  /* The team named as winner in the result ("Pragji Veers won by 12 runs"). */
  function winner(match) {
    var result = String(match.result || "").toLowerCase();
    if (!result) return "";
    var names = [match.team1, match.team2];
    for (var i = 0; i < names.length; i++) {
      if (has(names[i]) && result.indexOf(String(names[i]).toLowerCase() + " won") !== -1) return names[i];
    }
    return "";
  }

  /* "98/4 (10)" -> the runs big, "10 ov" small under them. */
  function scoreParts(score) {
    var m = String(score).match(/^(.*?)\s*\(([^)]*)\)\s*$/);
    if (!m || !m[1]) return esc(score);
    var overs = m[2].trim();
    if (overs && !/ov/i.test(overs)) overs += " ov";
    return esc(m[1]) + (overs ? '<small class="rcard__overs">' + esc(overs) + "</small>" : "");
  }

  /* One side of a score card: badge, name and zone, score, then "Won".
     Always four parts, so the two sides line up even when one is empty. */
  function side(teamName, score, otherScore, state, win) {
    var team = Cup.team(teamName);
    var runs = has(score)
      ? '<span class="rcard__score">' + scoreParts(score) + "</span>"
      : state === "live" && has(otherScore) ? '<span class="rcard__score is-waiting">Yet to bat</span>' : "<span></span>";
    return (
      '<span class="rcard__side' + (win ? " is-win" : "") + '">' +
        Cup.badge(team) +
        '<span class="rcard__name">' +
          nameLines(teamName) +
          (team.zone ? '<span class="rcard__zone">' + esc(team.zone) + "</span>" : "") +
        "</span>" +
        runs +
        (win ? '<span class="rcard__won">Won</span>' : "<span></span>") +
      "</span>"
    );
  }

  function goButton(link, state, own) {
    if (!link) return "";
    var live = state === "live";
    var label = live ? "Live score" : own ? "Scorecard" : "Find the scorecard";
    var sub = live
      ? own ? "Ball by ball on CricHeroes" : "Live matches on CricHeroes"
      : own ? "Full scorecard on CricHeroes" : "Past matches on CricHeroes";
    return (
      '<a class="rcard__go" href="' + esc(link) + '" target="_blank" rel="noopener noreferrer" data-out>' +
        '<span class="rcard__go-text">' +
          '<span class="rcard__go-label">' + label + "</span>" +
          '<span class="rcard__go-sub">' + sub + "</span>" +
        "</span>" +
        '<span class="rcard__go-icon">' + OUT_ICON + "</span>" +
        NEW_TAB +
      "</a>"
    );
  }

  /* One score card. "index" is the entry's place in the schedule (it opens
     the match's pop-up). */
  function card(match, index, state, base) {
    if (isEvent(match)) {
      return (
        '<li class="rcard-event rv">' +
          '<span class="rcard-event__time">' + esc(isTBA(match.matchTime) ? "Time TBA" : match.matchTime) + "</span>" +
          '<span class="rcard-event__title">' + esc(match.title || "Event") + "</span>" +
          (has(match.detail) ? '<span class="rcard-event__detail">' + esc(match.detail) + "</span>" : "") +
        "</li>"
      );
    }

    var own = Cup.link(match.cricheroes);
    var win = state === "past" ? winner(match) : "";
    var label = [isFinal(match) ? "Final" : match.series, match.group ? "Group " + match.group : ""].filter(has).join(" · ");
    var mark = state === "live" ? liveMark()
      : state === "past" ? '<span class="rcard__time">' + esc(isTBA(match.matchTime) ? "Result" : match.matchTime) + "</span>" : "";

    var result = has(match.result)
      ? esc(match.result)
      : state === "past" ? "Result to be added" : "";

    return (
      '<li class="rcard rcard--' + state + (isFinal(match) ? " is-final" : "") + ' rv">' +
        '<button type="button" class="rcard__main" data-match="' + index + '">' +
          '<span class="rcard__head"><span class="rcard__label">' + esc(label) + '</span><span class="rcard__mark">' + mark + "</span></span>" +
          '<span class="rcard__teams">' +
            side(match.team1, match.score1, match.score2, state, win === match.team1) +
            '<span class="rcard__v">v</span>' +
            side(match.team2, match.score2, match.score1, state, win === match.team2) +
          "</span>" +
          (result ? '<span class="rcard__result' + (has(match.result) ? "" : " is-quiet") + '">' + result + "</span>" : "") +
        "</button>" +
        (isFinal(match) && win
          ? '<button type="button" class="rcard__cheer" data-cheer>' + TROPHY +
              "<span><b>Champions</b> " + esc(win) + "</span>" +
            "</button>"
          : "") +
        goButton(own || chLink(base, state), state, !!own) +
      "</li>"
    );
  }

  /* Score cards, under a heading per date. */
  function cardList(items, state, base) {
    var order = [];
    var byDate = {};
    items.forEach(function (item) {
      var key = isTBA(item.match.matchDate) ? "" : String(item.match.matchDate);
      if (!byDate[key]) { byDate[key] = []; order.push(key); }
      byDate[key].push(item);
    });
    return order.map(function (key) {
      return (
        '<section class="day">' +
          '<div class="day__head"><h2 class="day__title">' + esc(key || "Date to be announced") + "</h2></div>" +
          '<ul class="rcards">' +
            byDate[key].map(function (item) { return card(item.match, item.index, state, base); }).join("") +
          "</ul>" +
        "</section>"
      );
    }).join("");
  }

  var SEAM =
    '<svg class="ch-hub__ball" viewBox="0 0 120 120" aria-hidden="true">' +
      '<circle cx="60" cy="60" r="56"></circle>' +
      '<path class="ch-hub__seam" d="M34 9c17 27 17 75 0 102M86 9c-17 27-17 75 0 102"></path>' +
      '<path class="ch-hub__stitch" d="M28 13c15 26 15 68 0 94M40 13c15 26 15 68 0 94M80 13c-15 26-15 68 0 94M92 13c-15 26-15 68 0 94"></path>' +
    "</svg>";

  /* The big CricHeroes card at the top of Past and Live. */
  function hub(tab, base) {
    var href = chLink(base, tab);
    if (!href) return "";
    var live = tab === "live";
    return (
      '<section class="ch-hub ch-hub--' + tab + ' rv" aria-labelledby="ch-hub-title">' +
        SEAM +
        '<p class="ch-hub__eyebrow">' +
          (live ? '<span class="live-dot" aria-hidden="true"></span>Live scoring' : "Scorecards") +
          '<span class="ch-hub__on">on CricHeroes</span>' +
        "</p>" +
        '<h2 class="ch-hub__title" id="ch-hub-title">' + (live ? "Follow every ball as it happens" : "Every match, ball by ball") + "</h2>" +
        '<p class="ch-hub__text">' +
          (live
            ? "While a match is on, its score updates ball by ball on CricHeroes."
            : "Full scorecards and ball-by-ball commentary for every finished match.") +
        "</p>" +
        '<a class="ch-hub__go" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer" data-out>' +
          (live ? "Open live matches" : "Open past matches") +
          '<span class="ch-hub__go-icon">' + OUT_ICON + "</span>" +
          NEW_TAB +
        "</a>" +
      "</section>"
    );
  }

  /* ------------------------------- motion ------------------------------- */

  function calm() {
    return !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  /* Rise in whatever in "container" carries .rv as it scrolls into view;
     the ones that arrive together follow one another. */
  function reveal(container) {
    var items = Array.prototype.slice.call(container.querySelectorAll(".rv:not(.is-in)"));
    if (!items.length) return;
    if (calm() || Cup.quietDraw || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var seen = new IntersectionObserver(function (entries) {
      var k = 0;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.style.setProperty("--d", Math.min(k++, 7) * 70 + "ms");
        entry.target.classList.add("is-in");
        seen.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) { seen.observe(el); });
  }

  /* A ripple from the point pressed, on the CricHeroes buttons. */
  function ripple(event) {
    var target = event.target.closest(".rcard__go, .ch-hub__go");
    if (!target || calm()) return;
    var box = target.getBoundingClientRect();
    var dot = document.createElement("span");
    dot.className = "press-ripple";
    dot.setAttribute("aria-hidden", "true");
    dot.style.left = event.clientX - box.left + "px";
    dot.style.top = event.clientY - box.top + "px";
    dot.style.setProperty("--r", (Math.max(box.width, box.height) * 2.4 / 12).toFixed(1));
    target.appendChild(dot);
    dot.addEventListener("animationend", function () { dot.remove(); });
    setTimeout(function () { dot.remove(); }, 900);
  }

  /* ---------------------------- match pop-up ---------------------------- */

  function squad(teamName) {
    var team = Cup.team(teamName);
    if (!Cup.findTeam(teamName)) {
      // "Group A winner", "TBA": no squad yet.
      return (
        '<section class="match__squad">' +
          "<h3>" + Cup.badge(team) + '<span class="match__team"><span>' + esc(isTBA(teamName) ? "To be announced" : teamName) + "</span></span></h3>" +
          '<p class="quiet">Squad shown once the team is known.</p>' +
        "</section>"
      );
    }
    var players = Cup.players(team);
    var body = players.length
      ? '<ul class="squad squad--compact">' +
          players
            .map(function (player) {
              return (
                "<li>" +
                  '<span class="squad__pic">' + Cup.playerPicture(team, player) + "</span>" +
                  "<span>" + esc(player.name) + (player.captain ? ' <span class="quiet">(captain)</span>' : "") + "</span>" +
                "</li>"
              );
            })
            .join("") +
        "</ul>"
      : '<p class="quiet">Squad to be announced.</p>';

    return (
      '<section class="match__squad">' +
        "<h3>" + Cup.badge(team) +
          '<span class="match__team"><span>' + esc(teamName) + "</span>" +
          (team.zone ? '<span class="quiet">' + esc(team.zone) + "</span>" : "") + "</span>" +
        "</h3>" +
        body +
      "</section>"
    );
  }

  function fact(label, value) {
    return "<div><dt>" + label + "</dt><dd>" + esc(isTBA(value) ? "To be announced" : value) + "</dd></div>";
  }

  /* Scores, result and the CricHeroes link, for live and finished matches. */
  function scoreBlock(match, state) {
    var link = Cup.link(match.cricheroes);
    var anyScore = has(match.score1) || has(match.score2);

    function line(teamName, score) {
      return (
        '<div class="match__line">' +
          Cup.badge(Cup.team(teamName)) +
          '<span class="match__name">' + esc(teamName) + "</span>" +
          '<span class="match__runs">' + esc(has(score) ? score : state === "live" ? "Yet to bat" : "") + "</span>" +
        "</div>"
      );
    }

    var body = anyScore ? line(match.team1, match.score1) + line(match.team2, match.score2) : "";
    if (has(match.result)) body += '<p class="match__result">' + esc(match.result) + "</p>";
    if (!body) {
      body =
        '<p class="quiet">' +
          (state === "live" ? "Scores will be added here." : "Result to be added.") +
        "</p>";
    }

    var button = link
      ? '<a class="button button--primary match__out" href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">' +
          (state === "live" ? "Live score on CricHeroes" : "Full scorecard on CricHeroes") +
        "</a>"
      : "";

    return '<div class="match__score">' + body + button + "</div>";
  }

  function open(index) {
    var match = matches()[index];
    var dialog = document.getElementById("match-dialog");
    var body = document.getElementById("match-dialog-body");
    if (!match || isEvent(match) || !dialog || !body) return;
    var state = status(match);
    var link = Cup.link(match.cricheroes);
    var pending = !Cup.findTeam(match.team1) || !Cup.findTeam(match.team2);
    var label = [match.series || "Match"];
    if (match.group) label.push("Group " + match.group);

    body.innerHTML =
      '<div class="modal__head">' +
        "<div>" +
          '<p class="quiet">' + (state === "live" ? liveMark() + " " : "") + esc(label.join(", ")) + "</p>" +
          '<h2 id="match-dialog-title">' + esc(match.team1) + ' <span class="fixture__v">v</span> ' + esc(match.team2) + "</h2>" +
        "</div>" +
        '<button type="button" class="icon-button" data-close aria-label="Close">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg>' +
        "</button>" +
      "</div>" +
      (state === "upcoming" ? "" : scoreBlock(match, state)) +
      '<dl class="facts">' +
        fact("Date", match.matchDate) + fact("Time", match.matchTime) + fact("Venue", match.location) +
      "</dl>" +
      (state === "upcoming" && link
        ? '<p class="match__aside"><a href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">Match page on CricHeroes</a></p>'
        : "") +
      (isFinal(match) && pending
        ? '<p class="match__note">The winners of Group A and Group B meet in the final. Each side is filled in once its group finishes.</p>'
        : "") +
      '<div class="match__squads">' + squad(match.team1) + squad(match.team2) + "</div>";

    dialog.setAttribute("data-match", String(index)); // app.js redraws it when a new score arrives
    Cup.openDialog(dialog);
  }

  /* Any fixture row inside "root" opens its match when clicked. */
  function wire(root) {
    root.addEventListener("click", function (event) {
      var button = event.target.closest("[data-match]");
      if (button) open(Number(button.getAttribute("data-match")));
    });
  }

  Cup.fixtures = { list: list, open: open, wire: wire, status: status, isEvent: isEvent };

  /* ---------------------------- the champions ----------------------------
     Once the final has a winner, the Schedule page greets each visitor with
     a pop-up and a burst of confetti, once per result (remembered in
     localStorage). "Champions" on the final's card shows it again. Visitors
     who ask for reduced motion get the pop-up without confetti. */

  var TROPHY =
    '<svg class="trophy" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8v4.5a4 4 0 0 1-8 0z"></path><path d="M8 6H5.5a3 3 0 0 0 3 3.2M16 6h2.5a3 3 0 0 1-3 3.2M12 12.5v3.5M8.5 20h7M9.5 16h5v4h-5z"></path></svg>';
  var CHEER_KEY = "cup-champions-seen";
  var CONFETTI = ["#04346c", "#d7263b", "#f2b632", "#6fa8ff", "#ffffff"];

  /* The final, once it has a winner: { match, team }. */
  function champion() {
    var list = matches();
    for (var i = list.length - 1; i >= 0; i--) {
      var m = list[i];
      if (isEvent(m) || !isFinal(m)) continue;
      var team = status(m) === "past" ? winner(m) : "";
      return team ? { match: m, team: team } : null;
    }
    return null;
  }

  function cheerDialog() {
    var dialog = document.getElementById("cheer-dialog");
    if (dialog) return dialog;
    dialog = document.createElement("dialog");
    dialog.className = "cheer-dialog";
    dialog.id = "cheer-dialog";
    dialog.setAttribute("aria-labelledby", "cheer-title");
    document.body.appendChild(dialog);
    Cup.wireDialog(dialog);
    dialog.addEventListener("close", function () { stopConfetti(dialog); });
    return dialog;
  }

  function scoreLine(teamName, score) {
    if (!has(score)) return "";
    var m = String(score).match(/^(.*?)\s*\(([^)]*)\)\s*$/);
    var runs = m && m[1] ? m[1] : score;
    var overs = m && m[1] ? m[2].trim() : "";
    if (overs && !/ov/i.test(overs)) overs += " ov";
    return (
      '<li><span class="cheer__side">' + esc(teamName) + "</span>" +
        "<b>" + esc(runs) + "</b>" + (overs ? "<small>" + esc(overs) + "</small>" : "<small></small>") +
      "</li>"
    );
  }

  /* "Keshav Warriors won by 55 runs" -> "Won the final by 55 runs". */
  function finalLine(team, result) {
    var lead = String(team).toLowerCase() + " won ";
    var text = String(result).trim();
    return text.toLowerCase().indexOf(lead) === 0 ? "Won the final " + text.slice(lead.length) : text + " in the final";
  }

  function cheer() {
    var c = champion();
    if (!c) return;
    var match = c.match;
    var team = Cup.team(c.team);
    var dialog = cheerDialog();
    var title = (Cup.data.tournament || {}).title || "Pramukh Cup";

    dialog.innerHTML =
      '<canvas class="cheer__confetti" aria-hidden="true"></canvas>' +
      '<div class="cheer">' +
        '<button type="button" class="cheer__close" data-close aria-label="Close">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg>' +
        "</button>" +
        '<div class="cheer__band">' +
          '<span class="cheer__cup">' + TROPHY + "</span>" +
          '<p class="cheer__eyebrow">' + esc(title) + "</p>" +
          '<h2 class="cheer__title" id="cheer-title">Champions</h2>' +
        "</div>" +
        '<div class="cheer__badge">' + Cup.badge(team) + "</div>" +
        '<p class="cheer__team">' + esc(c.team) + "</p>" +
        (team.zone ? '<p class="cheer__zone">' + esc(team.zone) + "</p>" : "") +
        (has(match.result) ? '<p class="cheer__result">' + esc(finalLine(c.team, match.result)) + "</p>" : "") +
        '<ul class="cheer__score">' + scoreLine(match.team1, match.score1) + scoreLine(match.team2, match.score2) + "</ul>" +
        '<button type="button" class="cheer__go" data-close data-cheer-final>See the final</button>' +
      "</div>";

    Cup.openDialog(dialog);
    var go = dialog.querySelector(".cheer__go");
    if (go) go.focus();
    if (!calm()) startConfetti(dialog);
  }

  /* Two bursts from the bottom corners, then the pieces flutter down. */
  function startConfetti(dialog) {
    var canvas = dialog.querySelector(".cheer__confetti");
    var ctx = canvas && canvas.getContext && canvas.getContext("2d");
    if (!ctx) return;
    var ratio = Math.min(window.devicePixelRatio || 1, 2);
    var w = canvas.clientWidth || window.innerWidth;
    var h = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.scale(ratio, ratio);

    var pieces = [];
    var count = w < 600 ? 70 : 110;
    [[0, -1], [w, 1]].forEach(function (corner) {
      for (var i = 0; i < count; i++) {
        var angle = (Math.PI / 180) * (60 + Math.random() * 25); // up and inwards
        var speed = (0.55 + Math.random() * 0.6) * Math.sqrt(h) * 1.15;
        pieces.push({
          x: corner[0],
          y: h + 10,
          vx: Math.cos(angle) * speed * -corner[1],
          vy: -Math.sin(angle) * speed,
          size: 5 + Math.random() * 6,
          spin: Math.random() * Math.PI * 2,
          turn: (Math.random() - 0.5) * 0.3,
          flip: Math.random() * Math.PI * 2,
          color: CONFETTI[Math.floor(Math.random() * CONFETTI.length)],
          round: Math.random() < 0.25,
        });
      }
    });

    var start = 0;
    var LIFE = 4200;
    function frame(now) {
      if (!start) start = now;
      var t = now - start;
      ctx.clearRect(0, 0, w, h);
      var fade = t > LIFE - 900 ? Math.max(0, (LIFE - t) / 900) : 1;
      ctx.globalAlpha = fade;
      pieces.forEach(function (p) {
        p.vy += 0.32;          // gravity
        p.vx *= 0.985;         // air
        p.vy = Math.min(p.vy * 0.99, 5.5);
        p.x += p.vx + Math.sin(p.flip) * 0.6;
        p.y += p.vy;
        p.spin += p.turn;
        p.flip += 0.12;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.spin);
        ctx.scale(1, Math.cos(p.flip));
        ctx.fillStyle = p.color;
        if (p.round) {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2.6, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        }
        ctx.restore();
      });
      if (t < LIFE && dialog.open) dialog._confetti = requestAnimationFrame(frame);
      else stopConfetti(dialog);
    }
    stopConfetti(dialog);
    dialog._confetti = requestAnimationFrame(frame);
  }

  function stopConfetti(dialog) {
    if (dialog._confetti) cancelAnimationFrame(dialog._confetti);
    dialog._confetti = 0;
    var canvas = dialog.querySelector(".cheer__confetti");
    if (canvas && canvas.getContext) {
      var ctx = canvas.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  /* The first time a visitor sees the Schedule with a champion, once the
     loading screen has gone and no other pop-up is open. */
  function cheerOnce() {
    var c = champion();
    if (!c) return;
    var key = c.team + "|" + (c.match.result || "");
    try { if (localStorage.getItem(CHEER_KEY) === key) return; } catch (e) { /* private mode: show it */ }
    Promise.resolve(Cup.ready).then(function () {
      setTimeout(function () {
        var other = document.getElementById("match-dialog");
        var on = document.getElementById("schedule-panel");
        var dialog = document.getElementById("cheer-dialog");
        if (!on || (other && other.open) || (dialog && dialog.open)) return;
        try { if (localStorage.getItem(CHEER_KEY) === key) return; localStorage.setItem(CHEER_KEY, key); } catch (e) {}
        cheer();
      }, 700);
    });
  }

  Cup.cheer = { show: cheer, champion: champion };

  /* ------------------------------ the page ------------------------------ */

  function emptyText(tab, total) {
    if (!total) return "The schedule will be announced soon.";
    if (tab === "live") return "No match is being played right now. Live matches appear here with their scores.";
    if (tab === "past") return "No results yet. Finished matches appear here with their scores.";
    return "No more matches to come. See the Past tab for results.";
  }

  Cup.pages.schedule = {
    render: function (root) {
      var all = matches().map(function (match, index) { return { match: match, index: index }; });
      var byTab = { past: [], live: [], upcoming: [] };
      all.forEach(function (item) { byTab[status(item.match)].push(item); });
      byTab.past.reverse(); // latest result first

      var groups = [];
      all.forEach(function (item) {
        var g = item.match.group;
        if (g && groups.indexOf(g) === -1) groups.push(g);
      });
      groups.sort();

      var tab = chosenTab;
      if (!tab) {
        tab = countMatches(byTab.live) ? "live"
          : countMatches(byTab.upcoming) || !countMatches(byTab.past) ? "upcoming" : "past";
      }

      var chips = groups.length > 1
        ? '<div class="chips" role="group" aria-label="Show one group">' +
            '<button type="button" class="chip" data-group="" aria-pressed="true">All</button>' +
            groups.map(function (g) {
              return '<button type="button" class="chip" data-group="' + esc(g) + '" aria-pressed="false">Group ' + esc(g) + "</button>";
            }).join("") +
          "</div>"
        : "";

      root.innerHTML =
        '<div class="page-head">' +
          "<h1>Schedule</h1>" +
        "</div>" +
        '<div class="tabs" role="tablist" aria-label="Matches">' +
          TABS.map(function (t) {
            return (
              '<button type="button" role="tab" id="tab-' + t.key + '" data-tab="' + t.key + '" aria-controls="schedule-panel">' +
                (t.key === "live" && countMatches(byTab.live) ? '<span class="live-dot" aria-hidden="true"></span>' : "") +
                t.label +
              "</button>"
            );
          }).join("") +
        "</div>" +
        '<div id="schedule-panel" role="tabpanel">' +
          '<div id="schedule-hub"></div>' +
          (all.length
            ? '<div class="controls" id="schedule-controls">' +
                '<div class="field field--search">' +
                  '<label class="visually-hidden" for="schedule-search">Search by team or zone</label>' +
                  '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"></circle><path d="m16 16 4.5 4.5"></path></svg>' +
                  '<input type="search" id="schedule-search" placeholder="Team or zone" autocomplete="off">' +
                "</div>" +
                chips +
                '<div class="field field--select" id="schedule-date-field" hidden>' +
                  '<label class="visually-hidden" for="schedule-date">Show one date</label>' +
                  '<select id="schedule-date"></select>' +
                "</div>" +
              "</div>"
            : "") +
          '<p class="visually-hidden" role="status" id="schedule-status"></p>' +
          '<div id="schedule-results"></div>' +
        "</div>" +
        '<p class="out-toast" id="out-toast" role="status" aria-live="polite">' +
          '<span class="out-toast__ball" aria-hidden="true"></span><span class="out-toast__text"></span>' +
        "</p>";


      var tabButtons = Array.prototype.slice.call(root.querySelectorAll("[data-tab]"));
      var panel = root.querySelector("#schedule-panel");
      panel.classList.toggle("sched-motion", !calm() && !Cup.quietDraw); // no rise-in when new results redraw the page
      var results = root.querySelector("#schedule-results");
      var controls = root.querySelector("#schedule-controls");
      var search = root.querySelector("#schedule-search");
      var dateField = root.querySelector("#schedule-date-field");
      var select = root.querySelector("#schedule-date");
      var statusLine = root.querySelector("#schedule-status");
      var chipRow = root.querySelector(".chips");
      var hubBox = root.querySelector("#schedule-hub");
      var toast = root.querySelector("#out-toast");
      var toastTimer = 0;
      var group = "";
      var announce = false;

      /* The date filter lists only the dates in the open tab, and hides with fewer than two. */
      function fillDates() {
        if (!select) return;
        var dates = [];
        byTab[tab].forEach(function (item) {
          if (dates.indexOf(item.match.matchDate) === -1) dates.push(item.match.matchDate);
        });
        select.innerHTML =
          '<option value="">All dates</option>' +
          dates
            .map(function (date) {
              return '<option value="' + esc(date) + '">' + esc(isTBA(date) ? "Date to be announced" : date) + "</option>";
            })
            .join("");
        select.value = "";
        dateField.hidden = tab === "live" || dates.length < 2;
      }

      function teamHit(name, query) {
        var team = Cup.team(name);
        return (String(name) + " " + (team.zone || "")).toLowerCase().indexOf(query) !== -1;
      }

      function draw() {
        var query = search ? search.value.trim().toLowerCase() : "";
        var date = select && !dateField.hidden ? select.value : "";
        var items = byTab[tab];
        var shown = items.filter(function (item) {
          var m = item.match;
          if (date && m.matchDate !== date) return false;
          // The ceremony and exhibition only show while nothing is filtered.
          if (isEvent(m)) return !query && !group;
          if (group && m.group !== group) return false;
          return !query || teamHit(m.team1, query) || teamHit(m.team2, query);
        });

        var scored = tab !== "upcoming";
        if (!items.length) {
          results.innerHTML = '<p class="panel empty rv">' + esc(emptyText(tab, all.length)) + "</p>";
        } else if (!shown.length) {
          results.innerHTML = '<p class="panel empty rv">No matches for that search. Try a different team, zone or group.</p>';
        } else if (scored) {
          results.innerHTML = cardList(shown, tab, hubBase());
        } else {
          results.innerHTML = list(shown);
          results.querySelectorAll(".day__head, .fixtures > li").forEach(function (el) { el.classList.add("rv"); });
        }
        reveal(results);

        // Tell screen readers what a search or group button left.
        if (statusLine && announce) {
          var n = countMatches(shown);
          statusLine.textContent = n ? Cup.plural(n, "match") + " shown" : "No matches for that search";
        }
      }

      /* The Pramukh Cup's page on CricHeroes, which the big card opens. */
      function hubBase() {
        return (Cup.data.tournament || {}).cricheroes;
      }

      function showToast(inApp) {
        if (!toast) return;
        toast.querySelector(".out-toast__text").textContent = inApp ? "Opening the CricHeroes app" : "Opening CricHeroes in a new tab";
        toast.classList.add("is-on");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toast.classList.remove("is-on"); }, 2600);
      }

      /* "chosen": the visitor picked this tab, so it stays picked on their
         next visit; the tab opened by default is worked out again each time
         (a match that goes Live during the day then opens Live). */
      function selectTab(key, focus, chosen) {
        tab = key;
        if (chosen) chosenTab = key;
        tabButtons.forEach(function (button) {
          var on = button.getAttribute("data-tab") === key;
          button.setAttribute("aria-selected", String(on));
          button.tabIndex = on ? 0 : -1;
          if (on) {
            panel.setAttribute("aria-labelledby", button.id);
            if (focus) button.focus();
          }
        });
        if (controls) controls.hidden = !byTab[key].length;
        hubBox.innerHTML = key === "upcoming" ? "" : hub(key, hubBase());
        reveal(hubBox);
        fillDates();
        draw();
      }

      tabButtons.forEach(function (button, i) {
        button.addEventListener("click", function () { selectTab(button.getAttribute("data-tab"), false, true); });
        button.addEventListener("keydown", function (event) {
          var step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
          if (!step) return;
          event.preventDefault();
          var next = tabButtons[(i + step + tabButtons.length) % tabButtons.length];
          selectTab(next.getAttribute("data-tab"), true, true);
        });
      });

      // Listen on elements drawn just now, never on "root": <main> is reused
      // by every page, so listeners there would pile up on each visit.
      if (chipRow) {
        chipRow.addEventListener("click", function (event) {
          var chip = event.target.closest(".chip");
          if (!chip) return;
          group = chip.getAttribute("data-group");
          chipRow.querySelectorAll(".chip").forEach(function (c) {
            c.setAttribute("aria-pressed", String(c === chip));
          });
          announce = true;
          draw();
        });
      }
      if (search) search.addEventListener("input", function () { announce = true; draw(); });
      if (select) select.addEventListener("change", draw);
      wire(results);
      panel.addEventListener("pointerdown", ripple);
      panel.addEventListener("click", function (event) {
        var out = event.target.closest("[data-out]");
        if (out) showToast(!!Cup.appLink(out.href));
        if (event.target.closest("[data-cheer]")) cheer();
      });
      // "See the final" in the champions pop-up: the Past tab, at the final.
      var dialog = cheerDialog();
      dialog.onclick = function (event) {
        if (!event.target.closest("[data-cheer-final]")) return;
        if (tab !== "past") selectTab("past", false, true);
        var card = results.querySelector(".rcard.is-final");
        if (card) setTimeout(function () { card.scrollIntoView({ block: "center", behavior: calm() ? "auto" : "smooth" }); }, 60);
      };
      selectTab(tab);
      cheerOnce();
    },
  };
})();
