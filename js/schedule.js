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
   Until the Pramukh Cup's own matches are played, cricheroesPreview in
   data/tournament.js can fill Past and Live with sample cards (marked
   "Preview") that link to matches of other tournaments on CricHeroes.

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

  function teamCell(teamName, score) {
    var team = Cup.team(teamName);
    return (
      '<span class="fixture__team">' + Cup.badge(team) +
        '<span class="fixture__name">' +
          "<span>" + esc(teamName) + "</span>" +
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

  /* cricheroesPreview, while it is on and its "until" date has not come. */
  function previewData() {
    var p = Cup.data.cricheroesPreview;
    if (!p || p.on === false) return null;
    var until = new Date(String(p.until || "") + "T00:00:00");
    if (!isNaN(until.getTime()) && new Date() >= until) return null;
    return p;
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
          "<span>" + esc(teamName) + "</span>" +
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

  /* One score card. "index" is the entry's place in the schedule (real
     matches open their pop-up); preview cards have none and do not open. */
  function card(match, index, state, base, preview) {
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
    var label = preview
      ? match.series || "Another tournament"
      : [isFinal(match) ? "Final" : match.series, match.group ? "Group " + match.group : ""].filter(has).join(" · ");
    var mark = (state === "live" && !preview ? liveMark() : "") +
      (preview ? '<span class="rcard__tag">Preview</span>'
        : state === "past" ? '<span class="rcard__time">' + esc(isTBA(match.matchTime) ? "Result" : match.matchTime) + "</span>" : "");

    var result = has(match.result)
      ? esc(match.result)
      : state === "past" && !preview ? "Result to be added" : "";

    var tagOpen = preview ? '<div class="rcard__main">' : '<button type="button" class="rcard__main" data-match="' + index + '">';
    var tagClose = preview ? "</div>" : "</button>";

    return (
      '<li class="rcard rcard--' + state + (isFinal(match) ? " is-final" : "") + (preview ? " is-preview" : "") + ' rv">' +
        tagOpen +
          '<span class="rcard__head"><span class="rcard__label">' + esc(label) + '</span><span class="rcard__mark">' + mark + "</span></span>" +
          '<span class="rcard__teams">' +
            side(match.team1, match.score1, match.score2, state, win === match.team1) +
            '<span class="rcard__v">v</span>' +
            side(match.team2, match.score2, match.score1, state, win === match.team2) +
          "</span>" +
          (result ? '<span class="rcard__result' + (has(match.result) ? "" : " is-quiet") + '">' + result + "</span>" : "") +
        tagClose +
        goButton(own || chLink(base, state), state, !!own) +
      "</li>"
    );
  }

  /* Score cards, under a heading per date (real matches) or in one list (preview). */
  function cardList(items, state, base, preview) {
    if (preview) {
      return '<ul class="rcards">' + items.map(function (m) { return card(m, -1, state, base, true); }).join("") + "</ul>";
    }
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
            byDate[key].map(function (item) { return card(item.match, item.index, state, base, false); }).join("") +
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
  function hub(tab, base, preview) {
    var href = chLink(base, tab);
    if (!href) return "";
    var live = tab === "live";
    return (
      '<section class="ch-hub ch-hub--' + tab + ' rv" aria-labelledby="ch-hub-title">' +
        SEAM +
        '<p class="ch-hub__eyebrow">' +
          (live ? '<span class="live-dot" aria-hidden="true"></span>Live scoring' : "Scorecards") +
          '<span class="ch-hub__on">on CricHeroes</span>' +
          (preview && Cup.link(preview.link) ? '<span class="ch-hub__preview">Preview</span>' : "") +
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
      var preview = previewData();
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
        var sample = usePreview(tab);
        if (sample) {
          results.innerHTML =
            '<p class="preview-note rv"><span class="preview-note__tag">Preview</span>' +
              "<span>Sample cards linked to matches from other tournaments on CricHeroes, to try the buttons. " +
              "Pramukh Cup matches take their place once they are played.</span>" +
            "</p>" +
            cardList(sample, tab, hubBase(), true);
        } else if (!items.length) {
          results.innerHTML = '<p class="panel empty rv">' + esc(emptyText(tab, all.length)) + "</p>";
        } else if (!shown.length) {
          results.innerHTML = '<p class="panel empty rv">No matches for that search. Try a different team, zone or group.</p>';
        } else if (scored) {
          results.innerHTML = cardList(shown, tab, hubBase(), false);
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

      /* Preview cards for Past or Live while that tab has no Pramukh Cup match. */
      function usePreview(key) {
        if (!preview || key === "upcoming" || countMatches(byTab[key])) return null;
        var cards = (preview[key] || []).filter(function (m) { return m && has(m.team1) && has(m.team2); });
        return cards.length ? cards : null;
      }

      /* The CricHeroes address the hub opens: the preview's while it shows. */
      function hubBase() {
        return (usePreview(tab) && Cup.link(preview.link)) || (Cup.data.tournament || {}).cricheroes;
      }

      function showToast() {
        if (!toast) return;
        toast.querySelector(".out-toast__text").textContent = "Opening CricHeroes in a new tab";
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
        hubBox.innerHTML = key === "upcoming" ? "" : hub(key, hubBase(), usePreview(key) && preview);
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
        if (event.target.closest("[data-out]")) showToast();
      });
      selectTab(tab);
    },
  };
})();
