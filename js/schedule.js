/* ==========================================================================
   schedule.js - the Schedule page (Past / Live / Upcoming tabs), the fixture
   rows and the match pop-up.
   Content comes from "schedule" and "tournament" in data/tournament.js. Each
   entry's "status" ("Upcoming", "Live" or "Past") decides its tab.
   Team pages reuse Cup.fixtures (list, status, wire).

   The page is the tabs, a search and the rows, and nothing else (owner's
   request, Dec 2026): no match count, no CricHeroes link or frames, no
   when/where/format box. A match's own CricHeroes link (match.cricheroes)
   still shows on its row and in its pop-up once one is added.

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
        "</div>";

      var tabButtons = Array.prototype.slice.call(root.querySelectorAll("[data-tab]"));
      var panel = root.querySelector("#schedule-panel");
      var results = root.querySelector("#schedule-results");
      var controls = root.querySelector("#schedule-controls");
      var search = root.querySelector("#schedule-search");
      var dateField = root.querySelector("#schedule-date-field");
      var select = root.querySelector("#schedule-date");
      var statusLine = root.querySelector("#schedule-status");
      var chipRow = root.querySelector(".chips");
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

        if (!items.length) {
          results.innerHTML = '<p class="panel empty">' + esc(emptyText(tab, all.length)) + "</p>";
        } else if (!shown.length) {
          results.innerHTML = '<p class="panel empty">No matches for that search. Try a different team, zone or group.</p>';
        } else {
          results.innerHTML = list(shown);
        }

        // Tell screen readers what a search or group button left.
        if (statusLine && announce) {
          var n = countMatches(shown);
          statusLine.textContent = n ? Cup.plural(n, "match") + " shown" : "No matches for that search";
        }
      }

      function selectTab(key, focus) {
        tab = key;
        chosenTab = key;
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
        fillDates();
        draw();
      }

      tabButtons.forEach(function (button, i) {
        button.addEventListener("click", function () { selectTab(button.getAttribute("data-tab")); });
        button.addEventListener("keydown", function (event) {
          var step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
          if (!step) return;
          event.preventDefault();
          var next = tabButtons[(i + step + tabButtons.length) % tabButtons.length];
          selectTab(next.getAttribute("data-tab"), true);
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
      selectTab(tab);
    },
  };
})();
