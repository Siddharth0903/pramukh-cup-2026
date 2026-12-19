/* ==========================================================================
   standings.js - the Standings page: one points table per group.
   Numbers come from "standings" in data/tournament.js; each team's group
   comes from "teams". Teams without a group share one table.

   Only the tables (owner's request, Dec 2026): no notice before the first
   match, no CricHeroes table, link or wording. Sorting (points, then net
   run rate) and the leader mark start once a team in that group has played.
   ========================================================================== */
(function () {
  "use strict";

  var Cup = window.Cup;
  if (!Cup || !Cup.data) return;
  var esc = Cup.esc;

  function column(short, long) {
    return '<th scope="col" class="num"><abbr title="' + long + '">' + short + '</abbr><span class="th-long">' + long + "</span></th>";
  }

  // Points first, then net run rate. Ties keep the order they were written in.
  function sorted(rows) {
    return rows.slice().sort(function (a, b) {
      var points = (Number(b.pts) || 0) - (Number(a.pts) || 0);
      return points !== 0 ? points : (Number(b.nrr) || 0) - (Number(a.nrr) || 0);
    });
  }

  function table(rows, started, caption) {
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
            rows
              .map(function (row, index) {
                var team = Cup.team(row.teamName);
                return (
                  '<tr class="' + (started && index === 0 ? "is-leader" : "") + '">' +
                    '<td class="num pos">' + (index + 1) + "</td>" +
                    '<th scope="row"><span class="standings__team">' + Cup.badge(team) +
                      '<span class="standings__name"><span>' + esc(row.teamName) + "</span>" +
                      (team.zone ? '<span class="standings__zone">' + esc(team.zone) + "</span>" : "") +
                      "</span></span></th>" +
                    '<td class="num">' + esc(row.match) + "</td>" +
                    '<td class="num">' + esc(row.won) + "</td>" +
                    '<td class="num">' + esc(row.lost) + "</td>" +
                    '<td class="num pts">' + esc(row.pts) + "</td>" +
                    '<td class="num">' + esc(row.nrr) + "</td>" +
                  "</tr>"
                );
              })
              .join("") +
          "</tbody>" +
        "</table>" +
      "</div>"
    );
  }

  Cup.pages.standings = {
    render: function (root) {
      var rows = Cup.data.standings || [];
      var order = [];
      var byGroup = {};
      rows.forEach(function (row) {
        var g = Cup.team(row.teamName).group || "";
        if (!byGroup[g]) {
          byGroup[g] = [];
          order.push(g);
        }
        byGroup[g].push(row);
      });
      order.sort(function (a, b) { return a === "" ? 1 : b === "" ? -1 : a < b ? -1 : a > b ? 1 : 0; });

      root.innerHTML =
        '<div class="page-head"><h1>Standings</h1></div>' +
        (rows.length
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
            "</div>"
          : '<p class="panel empty">Standings will appear once teams are announced.</p>');
    },
  };
})();
