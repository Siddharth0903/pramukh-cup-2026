/* ==========================================================================
   standings.js - the Standings page: one points table per group.

   The tables work themselves out from the results (owner's request, Dec
   2026: CricHeroes cannot be read from the site, so the site counts the
   points itself). Every group match on the Schedule marked "Past" counts:
   its two scores give the net run rate, and its result (or, without one,
   the higher score) gives the winner. Each team's group comes from "teams".

   Typed numbers instead: once any row of "standings" in data/tournament.js
   has played matches above 0, the page shows those rows exactly as typed
   (for copying CricHeroes' table by hand) and no form.

   Points come from tournament.pointsForWin (2) and pointsForTie (1, also for
   a no result); a side that is all out counts its full overs
   (tournament.oversPerSide, 10), as CricHeroes does. Sorting: points, then
   net run rate, then wins. The leader mark starts once a team in that group
   has played. Below the tables, a small card opens the points table on
   CricHeroes.

   The Orange Cap and Purple Cap moved to their own page, Heroes, under
   More (owner's request, Dec 2026): see js/heroes.js.

   Results saved on match day reach Cup.data.schedule through js/live.js,
   so the tables follow them too.
   ========================================================================== */
(function () {
  "use strict";

  var Cup = window.Cup;
  if (!Cup || !Cup.data) return;
  var esc = Cup.esc;

  function has(value) {
    return value != null && String(value).trim() !== "";
  }

  function num(value, fallback) {
    var n = Number(value);
    return isFinite(n) && n > 0 ? n : fallback;
  }

  /* "98/4 (10)", "72/3 (8.2 ov)", "101 all out (9.4)", "64/10" ->
     { runs, wickets, balls } (balls null when no overs are given). */
  function parseScore(text) {
    var s = String(text || "").toLowerCase();
    var m = s.match(/(\d+)\s*(?:[\/-]\s*(\d+))?/);
    if (!m) return null;
    var overs = s.match(/\(\s*(\d+)(?:\.(\d))?\s*(?:ov|overs?)?\s*\)/);
    return {
      runs: Number(m[1]),
      wickets: m[2] != null ? Number(m[2]) : /all\s*out/.test(s) ? 10 : 0,
      allOut: /all\s*out/.test(s) || (m[2] != null && Number(m[2]) >= 10),
      balls: overs ? Number(overs[1]) * 6 + Math.min(Number(overs[2] || 0), 5) : null,
    };
  }

  /* The team named as winner in the result, "tie", "nr", or "" if unsure. */
  function outcome(match, a, b) {
    var result = String(match.result || "").toLowerCase();
    if (/\b(no result|abandoned|washed out|cancell?ed)\b/.test(result)) return "nr";
    if (/\b(tie|tied)\b/.test(result) && !/super over/.test(result)) return "tie";
    var names = [match.team1, match.team2];
    for (var i = 0; i < names.length; i++) {
      if (result.indexOf(String(names[i]).toLowerCase() + " won") !== -1) return names[i];
    }
    if (a && b) {
      if (a.runs > b.runs) return match.team1;
      if (b.runs > a.runs) return match.team2;
      return "tie";
    }
    return "";
  }

  /* Rows worked out from the Past group matches in the schedule. */
  /* A match saved without its overs can carry a correction in the data
     (standingsFix), worked out from CricHeroes' own table. It's used only
     while the saved scores are still exactly the ones it was made for, so
     scores corrected on the admin page take over by themselves. */
  function scoresFor(match) {
    var fix = match.standingsFix;
    var same = function (x, y) { return String(x == null ? "" : x).trim() === String(y == null ? "" : y).trim(); };
    if (fix && fix.saved && fix.use && same(match.score1, fix.saved[0]) && same(match.score2, fix.saved[1])) return fix.use;
    return [match.score1, match.score2];
  }

  function fromResults() {
    var t = Cup.data.tournament || {};
    var quota = num(t.oversPerSide, 10) * 6;
    var forWin = num(t.pointsForWin, 2);
    var forTie = Number(t.pointsForTie);
    if (!isFinite(forTie) || forTie < 0) forTie = 1;

    var table = {};
    (Cup.data.teams || []).forEach(function (team) {
      table[team.teamName] = { teamName: team.teamName, match: 0, won: 0, lost: 0, pts: 0, runsFor: 0, ballsFor: 0, runsAgainst: 0, ballsAgainst: 0, form: [] };
    });

    (Cup.data.schedule || []).forEach(function (match) {
      if (!match || match.type === "event" || !Cup.fixtures || Cup.fixtures.status(match) !== "past") return;
      var one = table[match.team1];
      var two = table[match.team2];
      var team1 = Cup.findTeam(match.team1);
      var team2 = Cup.findTeam(match.team2);
      // group matches only: both teams listed, in the match's group
      if (!one || !two || !match.group || team1.group !== match.group || team2.group !== match.group) return;

      var scores = scoresFor(match);
      var a = has(scores[0]) ? parseScore(scores[0]) : null;
      var b = has(scores[1]) ? parseScore(scores[1]) : null;
      var won = outcome(match, a, b);
      if (!won) return; // not enough entered yet to count it

      one.match++;
      two.match++;
      if (won === "nr" || won === "tie") {
        one.pts += forTie;
        two.pts += forTie;
        one.form.push(won === "nr" ? "N" : "T");
        two.form.push(won === "nr" ? "N" : "T");
      } else {
        var winner = won === match.team1 ? one : two;
        var loser = winner === one ? two : one;
        winner.won++;
        winner.pts += forWin;
        loser.lost++;
        winner.form.push("W");
        loser.form.push("L");
      }

      // net run rate: a no result does not count; all out counts the full overs
      if (won !== "nr" && a && b) {
        var ballsA = a.allOut || a.balls == null ? quota : a.balls;
        var ballsB = b.allOut || b.balls == null ? quota : b.balls;
        one.runsFor += a.runs; one.ballsFor += ballsA; one.runsAgainst += b.runs; one.ballsAgainst += ballsB;
        two.runsFor += b.runs; two.ballsFor += ballsB; two.runsAgainst += a.runs; two.ballsAgainst += ballsA;
      }
    });

    return Object.keys(table).map(function (name) {
      var row = table[name];
      var rate = row.ballsFor && row.ballsAgainst
        ? (row.runsFor * 6) / row.ballsFor - (row.runsAgainst * 6) / row.ballsAgainst
        : 0;
      row.nrrValue = rate;
      row.nrr = (rate > 0.0005 ? "+" : "") + (Math.abs(rate) < 0.0005 ? 0 : rate).toFixed(3);
      return row;
    });
  }

  /* Typed rows win once any of them has played matches. */
  function rows() {
    var typed = Cup.data.standings || [];
    var useTyped = typed.some(function (row) { return Number(row.match) > 0; });
    return useTyped
      ? typed.map(function (row) { return { teamName: row.teamName, match: row.match, won: row.won, lost: row.lost, pts: row.pts, nrr: row.nrr, nrrValue: Number(row.nrr) || 0, form: null }; })
      : fromResults();
  }

  function column(short, long) {
    return '<th scope="col" class="num"><abbr title="' + long + '">' + short + '</abbr><span class="th-long">' + long + "</span></th>";
  }

  // Points first, then net run rate, then wins. Ties keep the order they were written in.
  function sorted(list) {
    return list.slice().sort(function (a, b) {
      var points = (Number(b.pts) || 0) - (Number(a.pts) || 0);
      if (points) return points;
      var rate = (b.nrrValue || 0) - (a.nrrValue || 0);
      if (rate) return rate;
      return (Number(b.won) || 0) - (Number(a.won) || 0);
    });
  }

  var FORM_WORD = { W: "Won", L: "Lost", T: "Tied", N: "No result" };

  function form(list) {
    if (!list || !list.length) return "";
    return (
      '<span class="standings__form">' +
        list.map(function (r) { return '<span class="form form--' + r.toLowerCase() + '" aria-hidden="true">' + r + "</span>"; }).join("") +
        '<span class="visually-hidden">, results: ' + list.map(function (r) { return FORM_WORD[r]; }).join(", ") + "</span>" +
      "</span>"
    );
  }

  function table(list, started, caption) {
    return (
      '<div class="table-wrap">' +
        '<table class="standings">' +
          '<caption class="visually-hidden">' + esc(caption) + "</caption>" +
          "<thead><tr>" +
            '<th scope="col" class="num pos"><abbr title="Position">Pos</abbr><span class="th-long">Pos</span></th>' +
            '<th scope="col">Team</th>' +
            column("M", "Played") + column("W", "Won") + column("L", "Lost") +
            column("Pts", "Points") + column("NRR", "Net run rate") +
          "</tr></thead>" +
          "<tbody>" +
            list
              .map(function (row, index) {
                var team = Cup.team(row.teamName);
                return (
                  '<tr class="' + (started && index === 0 ? "is-leader" : "") + '">' +
                    '<td class="num pos">' + (index + 1) + "</td>" +
                    '<th scope="row"><span class="standings__team">' + Cup.badge(team) +
                      '<span class="standings__name"><span>' + esc(row.teamName) + "</span>" +
                      (team.zone ? '<span class="standings__zone">' + esc(team.zone) + "</span>" : "") +
                      form(row.form) +
                      "</span></span></th>" +
                    '<td class="num">' + esc(row.match) + "</td>" +
                    '<td class="num">' + esc(row.won) + "</td>" +
                    '<td class="num">' + esc(row.lost) + "</td>" +
                    '<td class="num pts">' + esc(row.pts) + "</td>" +
                    '<td class="num nrr">' + esc(row.nrr) + "</td>" +
                  "</tr>"
                );
              })
              .join("") +
          "</tbody>" +
        "</table>" +
      "</div>"
    );
  }

  var OUT_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 16 16 8M9.5 8H16v6.5"></path></svg>';

  /* The points table on CricHeroes, as a small card under the tables. */
  function cricheroesCard() {
    var base = Cup.link((Cup.data.tournament || {}).cricheroes);
    if (!base) return "";
    return (
      '<a class="ch-link" href="' + esc(base.replace(/\/+$/, "") + "/point-table") + '" target="_blank" rel="noopener noreferrer">' +
        '<span class="ch-link__text">' +
          '<span class="ch-link__label">Points table on CricHeroes</span>' +
          '<span class="ch-link__sub">The scorers\u2019 own table, with every match</span>' +
        "</span>" +
        '<span class="ch-link__icon">' + OUT_ICON + "</span>" +
        '<span class="visually-hidden"> (opens CricHeroes in a new tab)</span>' +
      "</a>"
    );
  }

  /* Each group's leader, by the same order as the tables: { A: "Team", B: "Team" }.
     Only groups where a match has been played. Used to fill in the final. */
  function leaders() {
    var byGroup = {};
    rows().forEach(function (row) {
      var g = Cup.team(row.teamName).group || "";
      if (g) (byGroup[g] = byGroup[g] || []).push(row);
    });
    var out = {};
    Object.keys(byGroup).forEach(function (g) {
      var list = sorted(byGroup[g]);
      if (list.some(function (row) { return Number(row.match) > 0; })) out[g] = list[0].teamName;
    });
    return out;
  }

  Cup.standings = { rows: rows, parseScore: parseScore, leaders: leaders };

  Cup.pages.standings = {
    render: function (root) {
      var all = rows();
      var order = [];
      var byGroup = {};
      all.forEach(function (row) {
        var g = Cup.team(row.teamName).group || "";
        if (!byGroup[g]) {
          byGroup[g] = [];
          order.push(g);
        }
        byGroup[g].push(row);
      });
      order.sort(function (a, b) { return a === "" ? 1 : b === "" ? -1 : a < b ? -1 : a > b ? 1 : 0; });

      var tables = all.length
        ? '<div class="standings-list">' +
            order
              .map(function (g) {
                var groupRows = sorted(byGroup[g]);
                var started = groupRows.some(function (row) { return Number(row.match) > 0; });
                var title = g ? "Group " + g : "Teams";
                return (
                  '<section class="group-card standings-group">' +
                    '<h2 class="group-card__title">' + esc(title) + "</h2>" +
                    table(groupRows, started, title) +
                  "</section>"
                );
              })
              .join("") +
          "</div>" +
          cricheroesCard()
        : '<p class="panel empty">Standings will appear once teams are announced.</p>';

      root.innerHTML = '<div class="page-head"><h1>Standings</h1></div>' + tables;
    },
  };
})();
