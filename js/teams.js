/* ==========================================================================
   teams.js - the Teams page (#teams) and each team's own page (#team-1 ...).
   Content comes from "teams" in data/tournament.js.

   Teams page: one card per team, and nothing else on the card (owner's
   request): the banner (the team's wallpaper, or until there is one, the
   team name in the cinematic title lettering), and under it the team name
   with the zone in smaller letters. The whole card opens the team's page.
   Group buttons and a search narrow the list. Like every page, the title
   stands alone (no count under it).
   Team page: big banner, facts (captain, zone, group; no squad count,
   owner's request, Dec 2026), the player cards (cartoon avatar in the team
   colour with the name under it, captain first), the team's matches. No
   notes under the players or the matches, and no previous / next team
   links at the foot (owner's request, Dec 2026).
   ========================================================================== */
(function () {
  "use strict";

  var Cup = window.Cup;
  if (!Cup || !Cup.data) return;
  var esc = Cup.esc;

  var SQUAD_SIZE = 11; // placeholder cards for a team whose squad is not in yet

  var ARROW_RIGHT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6l6 6-6 6"></path></svg>';

  /* One player card: avatar (or photo) with the name under it. */
  function playerCard(team, player) {
    return (
      '<li class="player' + (player.captain ? " player--captain" : "") + '">' +
        '<span class="player__pic">' +
          Cup.playerPicture(team, player) +
          (player.captain ? '<span class="player__c" aria-hidden="true">C</span>' : "") +
        "</span>" +
        '<span class="player__name">' + esc(player.name) + "</span>" +
        (player.captain ? '<span class="player__role">Captain</span>' : "") +
      "</li>"
    );
  }

  /* Everything a search can match for one team, in lower case. The card
     shows only the name and zone, but a captain's or player's name still
     finds their team. */
  function searchText(team) {
    var words = [team.teamName, team.zone, team.captainName, team.group ? "group " + team.group : ""];
    Cup.players(team).forEach(function (p) { words.push(p.name); });
    return words.join(" ").toLowerCase();
  }

  /* The squad to show: the real list, or, while a team's players list is
     empty, 11 placeholder cards (the captain, if known, then "Player 2" ...)
     so the team page is never empty. */
  function shownSquad(team) {
    if ((team.players || []).length) return Cup.players(team);
    var captain = String(team.captainName || "").trim();
    var seeds = Cup.avatarSeeds(team, SQUAD_SIZE);
    var list = [];
    for (var i = 0; i < SQUAD_SIZE; i++) {
      list.push({ name: "Player " + (i + 1), photo: "", captain: false, seed: seeds[i] });
    }
    if (captain) list[0] = { name: captain, photo: "", captain: true, seed: seeds[0] };
    return list;
  }

  /* The team card: banner, then the team name and, smaller, the zone.
     The banner spells the name out again, so screen readers skip it. */
  function teamCard(team, index) {
    return (
      '<li class="team" data-group="' + esc(team.group || "") + '" data-search="' + esc(searchText(team)) + '">' +
        '<a class="team__card" href="#team-' + (index + 1) + '">' +
          '<div class="team__banner" aria-hidden="true">' + Cup.banner(team) + "</div>" +
          '<div class="team__foot">' +
            '<div class="team__who">' +
              '<h2 class="team__name">' + esc(team.teamName) + "</h2>" +
              (team.zone ? '<span class="team__zone">' + esc(team.zone) + "</span>" : "") +
            "</div>" +
            '<span class="team__go">' + ARROW_RIGHT + "</span>" +
          "</div>" +
        "</a>" +
      "</li>"
    );
  }

  function teamList(root) {
    var teams = Cup.data.teams || [];
    var groups = [];
    teams.forEach(function (team) {
      if (team.group && groups.indexOf(team.group) === -1) groups.push(team.group);
    });

    var chips = groups.length > 1
      ? '<div class="chips" role="group" aria-label="Show one group">' +
          '<button type="button" class="chip" data-group="" aria-pressed="true">All teams</button>' +
          groups.map(function (g) {
            return '<button type="button" class="chip" data-group="' + esc(g) + '" aria-pressed="false">Group ' + esc(g) + "</button>";
          }).join("") +
        "</div>"
      : "";

    root.innerHTML =
      '<div class="page-head">' +
        "<h1>Teams</h1>" +
      "</div>" +
      (teams.length
        ? '<div class="controls">' +
            '<div class="field field--search">' +
              '<label class="visually-hidden" for="team-search">Search teams by team, zone or player</label>' +
              '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"></circle><path d="m16 16 4.5 4.5"></path></svg>' +
              '<input type="search" id="team-search" placeholder="Team, zone or player" autocomplete="off">' +
            "</div>" +
            chips +
          "</div>" +
          '<ul class="teams">' + teams.map(teamCard).join("") + "</ul>" +
          '<p class="panel empty" id="team-none" hidden>No team matches that search.</p>' +
          '<p class="visually-hidden" role="status" id="team-status"></p>'
        : '<p class="panel empty">Teams will be announced soon.</p>');

    var search = root.querySelector("#team-search");
    var none = root.querySelector("#team-none");
    var group = "";

    function filter() {
      var query = search ? search.value.trim().toLowerCase() : "";
      var shown = 0;
      root.querySelectorAll(".team").forEach(function (card) {
        var hit = (!group || card.getAttribute("data-group") === group) &&
          (!query || card.getAttribute("data-search").indexOf(query) !== -1);
        card.hidden = !hit;
        if (hit) shown++;
      });
      if (none) none.hidden = shown > 0;
      var status = root.querySelector("#team-status");
      if (status) status.textContent = shown ? Cup.plural(shown, "team") + " shown" : "No team matches that search";
    }

    // Listen on elements drawn just now, never on "root": <main> is reused by
    // every page, so listeners added to it would pile up on each visit.
    var chipRow = root.querySelector(".chips");
    if (chipRow) {
      chipRow.addEventListener("click", function (event) {
        var chip = event.target.closest(".chip");
        if (!chip) return;
        group = chip.getAttribute("data-group");
        chipRow.querySelectorAll(".chip").forEach(function (c) {
          c.setAttribute("aria-pressed", String(c === chip));
        });
        filter();
      });
    }
    if (search) search.addEventListener("input", filter);
  }

  function teamPage(root, team) {
    var squad = shownSquad(team);
    var matches = (Cup.data.schedule || [])
      .map(function (match, i) { return { match: match, index: i }; })
      .filter(function (item) {
        return item.match.type !== "event" &&
          (item.match.team1 === team.teamName || item.match.team2 === team.teamName);
      });

    root.innerHTML =
      '<a class="back-link" href="#teams">' +
        '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M7.5 2.5 4 6l3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path></svg>' +
        "All teams" +
      "</a>" +
      // Until the team has a wallpaper, the banner spells out the name, so the
      // plain heading under it is kept for screen readers only.
      '<div class="team-hero"' + (team.wallpaper ? "" : ' aria-hidden="true"') + ">" +
        Cup.banner(team, "large") +
      "</div>" +
      '<div class="page-head' + (team.wallpaper ? "" : " visually-hidden") + '">' +
        "<h1>" + esc(team.teamName) + "</h1>" +
        '<p class="page-head__meta">' + esc(team.zone || "") + "</p>" +
      "</div>" +
      '<dl class="facts team-facts">' +
        "<div><dt>Captain</dt><dd>" + esc(team.captainName || "To be announced") + "</dd></div>" +
        "<div><dt>Zone</dt><dd>" + esc(team.zone || "To be announced") + "</dd></div>" +
        "<div><dt>Group</dt><dd>" + esc(team.group ? "Group " + team.group : "To be announced") + "</dd></div>" +
      "</dl>" +
      '<section class="block team-players">' +
        '<div class="block__head"><h2>Players</h2><span class="quiet">Captain first</span></div>' +
        '<ul class="squad-grid">' + squad.map(function (p) { return playerCard(team, p); }).join("") + "</ul>" +
      "</section>" +
      '<section class="block" id="team-matches">' +
        '<div class="block__head"><h2>Matches</h2><a href="#schedule">Full schedule</a></div>' +
        (matches.length
          ? Cup.fixtures.list(matches, { level: 3 })
          : '<p class="panel empty">Matches to be announced.</p>') +
      "</section>";

    var fixtures = root.querySelector("#team-matches");
    if (fixtures && Cup.fixtures) Cup.fixtures.wire(fixtures);
  }

  Cup.pages.teams = {
    /* "number" is set for #team-3 and empty for #teams. */
    render: function (root, number) {
      var teams = Cup.data.teams || [];
      var team = number ? teams[number - 1] : null;
      if (team) teamPage(root, team);
      else teamList(root);
    },
  };
})();
