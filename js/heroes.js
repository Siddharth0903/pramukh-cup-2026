/* ==========================================================================
   heroes.js - the Heroes page, under More (owner's request, Dec 2026): the
   Orange Cap (most runs) and the Purple Cap (most wickets).

   The numbers come from "caps" in data/tournament.js, or, once the
   organisers save them on match day, from what was saved (js/live.js). Either way they are copied from CricHeroes' leaderboard:
   the site cannot read CricHeroes by itself.

   Each cap shows its leader in a big card with their avatar (found by name
   in their team's squad), then the next four. With nothing entered yet the
   card says the leader shows after the first match. The leader's number
   counts up as the page opens (not with reduced motion). Below the cards, a
   small card opens the full leaderboard on CricHeroes.
   ========================================================================== */
(function () {
  "use strict";

  var Cup = window.Cup;
  if (!Cup || !Cup.data) return;
  var esc = Cup.esc;

  function has(value) {
    return value != null && String(value).trim() !== "";
  }

  var OUT_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 16 16 8M9.5 8H16v6.5"></path></svg>';

  var CAPS = {
    orange: { title: "Orange Cap", sub: "Most runs", stat: "runs", one: "run", many: "runs", path: "/leaderboard" },
    purple: { title: "Purple Cap", sub: "Most wickets", stat: "wickets", one: "wicket", many: "wickets", path: "/leaderboard" },
  };

  var CAP_ICON =
    '<svg class="cap-icon" viewBox="0 0 64 48" aria-hidden="true">' +
      '<path class="cap-icon__peak" d="M8 35.5c10-4.6 28-5.6 43-2.4 7.4 1.6 11 4 9.6 6.2-1.3 2-6.6 2.2-13.4 1-13.6-2.4-26.6-2-38.4 1.4-5 1.4-7-4.2-.8-6.2z"></path>' +
      '<path class="cap-icon__dome" d="M10.5 36C10 19.5 19 8 32.5 8S55 19 54.5 33.8C40 30.6 25 31.2 10.5 36z"></path>' +
      '<path class="cap-icon__shine" d="M17 27c1-8 5.6-13.6 11.4-15.8"></path>' +
      '<path class="cap-icon__seam" d="M32.5 8c-3.4 7.6-4.6 15.6-3.8 23.6M32.5 8c5.6 6.6 8.6 14.4 9.6 23"></path>' +
      '<circle class="cap-icon__button" cx="32.5" cy="8.6" r="2.6"></circle>' +
    "</svg>";

  function capRows(kind) {
    var list = ((Cup.data.caps || {})[kind] || []).filter(function (r) {
      return r && has(r.player) && isFinite(Number(r[CAPS[kind].stat])) && Number(r[CAPS[kind].stat]) > 0;
    });
    return list.slice().sort(function (a, b) {
      var main = Number(b[CAPS[kind].stat]) - Number(a[CAPS[kind].stat]);
      if (main) return main;
      if (kind === "orange") return (strikeRate(b) || 0) - (strikeRate(a) || 0);
      return (economy(a) || 99) - (economy(b) || 99);
    });
  }

  function strikeRate(r) {
    var balls = Number(r.balls);
    return balls > 0 ? (Number(r.runs) * 100) / balls : null;
  }

  function economy(r) {
    var m = String(r.overs == null ? "" : r.overs).match(/^(\d+)(?:\.(\d))?$/);
    if (!m || !has(r.runs)) return null;
    var balls = Number(m[1]) * 6 + Math.min(Number(m[2] || 0), 5);
    return balls ? (Number(r.runs) * 6) / balls : null;
  }

  /* "in 2 matches · SR 145.0" / "in 2 matches · Econ 6.50" */
  function capDetail(kind, r) {
    var bits = [];
    if (Number(r.matches) > 0) bits.push("in " + Cup.plural(Number(r.matches), "match"));
    var extra = kind === "orange" ? strikeRate(r) : economy(r);
    if (extra != null) bits.push((kind === "orange" ? "SR " + extra.toFixed(1) : "Econ " + extra.toFixed(2)));
    return bits.join(" \u00b7 ");
  }

  /* The player's avatar from their team's squad, if the name is found there. */
  function capPicture(r) {
    var team = Cup.findTeam(r.team);
    if (!team) return Cup.placeholderPicture("#04346c");
    var key = String(r.player).trim().toLowerCase().replace(/\s+/g, " ");
    var found = Cup.players(team).filter(function (p) { return p.name.toLowerCase().replace(/\s+/g, " ") === key; })[0];
    return found ? Cup.playerPicture(team, found) : Cup.placeholderPicture(team.jerseyColor);
  }

  /* The team under a player's name, with its lettered circle: the
     captain's headshot here would look like the player's own photo. */
  function teamLine(name) {
    if (!has(name)) return "";
    var team = Cup.team(name);
    return '<span class="cap-team">' + Cup.badge(team, true) + "<span>" + esc(name) + "</span></span>";
  }

  function capCard(kind) {
    var cap = CAPS[kind];
    var list = capRows(kind);
    var top = list[0];
    var head =
      '<div class="cap-card__head">' + CAP_ICON +
        '<div><h2 class="cap-card__title">' + cap.title + '</h2><p class="cap-card__sub">' + cap.sub + "</p></div>" +
      "</div>";

    if (!top) {
      return (
        '<section class="cap-card cap-card--' + kind + ' is-empty">' +
          '<div class="cap-card__hero">' + head + "</div>" +
          '<p class="cap-card__empty">The leader shows here after the first match.</p>' +
        "</section>"
      );
    }

    var value = Number(top[cap.stat]);
    var detail = capDetail(kind, top);
    return (
      '<section class="cap-card cap-card--' + kind + '">' +
        '<div class="cap-card__hero">' + head +
          '<div class="cap-leader">' +
            '<span class="cap-leader__pic">' + capPicture(top) + "</span>" +
            '<span class="cap-leader__who">' +
              '<span class="cap-leader__name">' + esc(top.player) + "</span>" +
              teamLine(top.team) +
              (detail ? '<span class="cap-leader__detail">' + esc(detail) + "</span>" : "") +
            "</span>" +
            '<span class="cap-leader__stat"><b data-count="' + value + '">' + value + "</b>" + (value === 1 ? cap.one : cap.many) + "</span>" +
          "</div>" +
        "</div>" +
        (list.length > 1
          ? '<ol class="cap-list" start="2">' +
              list.slice(1, 5).map(function (r, i) {
                var d = capDetail(kind, r);
                return (
                  "<li>" +
                    '<span class="cap-list__pos">' + (i + 2) + "</span>" +
                    '<span class="cap-list__who"><span class="cap-list__name">' + esc(r.player) + "</span>" +
                      teamLine(r.team) + "</span>" +
                    '<span class="cap-list__stat"><b>' + esc(r[cap.stat]) + "</b>" + (d ? '<span class="cap-list__detail">' + esc(d) + "</span>" : "") + "</span>" +
                  "</li>"
                );
              }).join("") +
            "</ol>"
          : "") +
      "</section>"
    );
  }

  function leaderboardCard() {
    var base = Cup.link((Cup.data.tournament || {}).cricheroes);
    if (!base) return "";
    return (
      '<a class="ch-link" href="' + esc(base.replace(/\/+$/, "") + "/leaderboard") + '" target="_blank" rel="noopener noreferrer">' +
        '<span class="ch-link__text">' +
          '<span class="ch-link__label">Full leaderboard on CricHeroes</span>' +
          '<span class="ch-link__sub">Every batter and bowler, ball by ball</span>' +
        "</span>" +
        '<span class="ch-link__icon">' + OUT_ICON + "</span>" +
        '<span class="visually-hidden"> (opens CricHeroes in a new tab)</span>' +
      "</a>"
    );
  }

  /* The leaders' numbers count up from 0 as the page opens. */
  function countUp(root) {
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.querySelectorAll("[data-count]").forEach(function (el) {
      var to = Number(el.getAttribute("data-count")) || 0;
      var start = null;
      function step(now) {
        if (start === null) start = now;
        var k = Math.min((now - start) / 900, 1);
        el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
        if (k < 1 && el.isConnected) requestAnimationFrame(step);
      }
      el.textContent = "0";
      requestAnimationFrame(step);
    });
  }

  Cup.pages.heroes = {
    render: function (root) {
      root.innerHTML =
        '<div class="page-head"><h1>Heroes</h1></div>' +
        '<div class="heroes-view' + (Cup.quietDraw ? " is-quiet" : "") + '">' +
          '<div class="caps">' + capCard("orange") + capCard("purple") + "</div>" +
          leaderboardCard() +
        "</div>";
      if (!Cup.quietDraw) countUp(root); // not again when new numbers redraw the page
    },
  };
})();
