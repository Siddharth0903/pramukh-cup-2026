/* ==========================================================================
   core.js - small helpers every page uses.
   Each page file (home.js, schedule.js, ...) adds itself to Cup.pages.
   app.js picks the page from the address (#schedule, #teams, ...).
   ========================================================================== */
(function () {
  "use strict";

  var data = window.CUP_DATA || null;
  var Cup = (window.Cup = { data: data, pages: {} });
  if (!data) return; // app.js explains what went wrong

  var ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

  /* Always pass text from data/ through esc() before putting it in HTML. */
  Cup.esc = function (value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return ESCAPES[ch];
    });
  };

  /* "TBA", "TBD" or empty all mean "not decided yet". */
  Cup.isTBA = function (value) {
    return !value || /^tb[ad]$/i.test(String(value).trim());
  };

  Cup.plural = function (count, word) {
    return count + " " + word + (count === 1 ? "" : word === "match" ? "es" : "s");
  };

  /* The team with this exact name, or null (for example "Group A winner"). */
  Cup.findTeam = function (teamName) {
    var teams = data.teams || [];
    for (var i = 0; i < teams.length; i++) {
      if (teams[i].teamName === teamName) return teams[i];
    }
    return null;
  };

  /* Like findTeam, but always returns something drawable. */
  Cup.team = function (teamName) {
    return Cup.findTeam(teamName) || { teamName: teamName, players: [] };
  };

  /* Position in the teams list, counted from 0 (-1 if not a listed team). */
  Cup.teamIndex = function (team) {
    return (data.teams || []).indexOf(team);
  };

  /* "Team 12" -> "12", "Group A winner" -> "A", "Pragji Veers" -> "PV" */
  Cup.shortLabel = function (teamName) {
    var name = String(teamName || "");
    var group = name.match(/^group\s+([a-z])\b/i);
    if (group) return group[1].toUpperCase();
    var number = name.match(/\d+/);
    if (number) return number[0];
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(function (word) { return word[0]; })
      .join("")
      .toUpperCase();
  };

  function colorStyle(team) {
    return team && team.jerseyColor ? ' style="--team:' + Cup.esc(team.jerseyColor) + '"' : "";
  }

  /* Small round team badge: the team's profileImage (the captain's
     headshot), or its initials. With plain set it is always the initials,
     for places where a face would be read as someone else's (beside another
     player's name). A name that is not a listed team (the final's
     "Group A winner") gets an outlined badge. */
  Cup.badge = function (team, plain) {
    var label = Cup.esc(Cup.shortLabel(team.teamName));
    if (team.profileImage && !plain) {
      return (
        '<img class="badge" src="' + Cup.esc(team.profileImage) + '" alt="" ' +
        'data-fallback="badge" data-label="' + label + '"' + colorStyle(team) + ">"
      );
    }
    var open = Cup.findTeam(team.teamName) ? "" : " badge--open";
    return '<span class="badge' + open + '" aria-hidden="true"' + colorStyle(team) + ">" + label + "</span>";
  };

  /* Wide team banner. With a wallpaper set it shows that image. Until then it
     is a cinematic title card: the group and the team name in the title
     lettering (plus the zone on the big banner), in the team's colour. */
  Cup.banner = function (team, size) {
    var large = size === "large";
    var cls = "banner" + (large ? " banner--large" : "") + (team.wallpaper ? " banner--image" : "");
    var kicker = team.group ? "Group " + team.group : "";
    return (
      '<div class="' + cls + '"' + colorStyle(team) + ">" +
        '<span class="banner__bar" aria-hidden="true"></span>' +
        '<span class="banner__title">' +
          (kicker ? '<span class="banner__kicker">' + Cup.esc(kicker) + "</span>" : "") +
          '<span class="banner__name">' + Cup.esc(team.teamName) + "</span>" +
          // On a team card the zone sits under the banner; the team page's
          // big banner shows it inside.
          (large && team.zone ? '<span class="banner__zone">' + Cup.esc(team.zone) + "</span>" : "") +
        "</span>" +
        '<span class="banner__bar" aria-hidden="true"></span>' +
        (team.wallpaper
          ? '<img src="' + Cup.esc(team.wallpaper) + '" alt="" loading="lazy" data-fallback="banner">'
          : "") +
      "</div>"
    );
  };

  /* A link from data/ is used only if it is a full https:// address; anything else gives "". */
  Cup.link = function (value) {
    var url = String(value == null ? "" : value).trim();
    return /^https:\/\/[^\s"'<>]+$/i.test(url) ? url : "";
  };

  /* CricHeroes' short share links (chshare.link/..., what the app's Share
     gives) open the CricHeroes app on an iPhone by themselves. Android
     doesn't tie that address to the app (checked Dec 2026: cricheroes.com
     and cricheroes.in are tied to it, chshare.link isn't), so a tap opened
     the browser. On Android, a tap on one now asks for the CricHeroes app
     and, if the app can't take it, opens the link in the browser as before
     (owner's request, Dec 2026). Not inside other apps' built-in browsers. */
  var CH_APP = "com.cricheroes.cricheroes.alpha"; // CricHeroes on Google Play

  Cup.appLink = function (url) {
    var ua = navigator.userAgent || "";
    if (!/Android/i.test(ua) || /; wv\)/.test(ua)) return "";
    var m = /^https:\/\/(chshare\.link\/[^\s#"'<>]+)$/i.exec(String(url || ""));
    if (!m) return "";
    return "intent://" + m[1] + "#Intent;scheme=https;package=" + CH_APP +
      ";S.browser_fallback_url=" + encodeURIComponent(url) + ";end";
  };

  document.addEventListener("click", function (event) {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var a = event.target.closest ? event.target.closest('a[href^="https://chshare.link/"]') : null;
    var app = a && Cup.appLink(a.href);
    if (!app) return;
    event.preventDefault();
    window.location.href = app;
  });

  /* ---------------------------- CricHeroes embeds ----------------------------
     tournament.cricheroesEmbed in data/tournament.js holds CricHeroes' embed
     pages (past, live, standings). They show in a frame on a normal web host.
     Claude's artifact preview does not allow frames from other sites: when the
     browser blocks one, the frame turns into a link and any content marked
     data-embed-fallback (for example the site's own standings table) shows. */
  var OPEN_PATHS = { past: "/matches/past-matches", live: "/matches/live-matches", standings: "/point-table" };
  Cup.framesBlocked = false;

  function embedSrc(key) {
    return Cup.link(((data.tournament || {}).cricheroesEmbed || {})[key]);
  }

  Cup.hasEmbed = function (key) {
    return !!embedSrc(key);
  };

  /* The matching page on the CricHeroes site itself, for "Open on CricHeroes". */
  Cup.cricheroesLink = function (key) {
    var base = Cup.link((data.tournament || {}).cricheroes);
    if (!base) return "";
    return OPEN_PATHS[key] ? base.replace(/\/+$/, "") + OPEN_PATHS[key] : base;
  };

  // Takes a blocked frame's place; "Open on CricHeroes" stays in the heading above.
  var BLOCKED_NOTE =
    '<p class="embed__blocked">CricHeroes scores cannot be shown inside this preview. ' +
    "They appear here when the site is on its own web address.</p>";

  Cup.embed = function (key, title) {
    var src = embedSrc(key);
    if (!src) return "";
    var open = Cup.cricheroesLink(key) || src;
    return (
      '<section class="embed embed--' + key + (Cup.framesBlocked ? " is-blocked" : "") + '" data-embed="' + key + '">' +
        '<div class="embed__head">' +
          '<h2 class="embed__title">' + Cup.esc(title) + "</h2>" +
          '<a href="' + Cup.esc(open) + '" target="_blank" rel="noopener noreferrer">Open on CricHeroes</a>' +
        "</div>" +
        (Cup.framesBlocked
          ? BLOCKED_NOTE
          : '<iframe class="embed__frame" src="' + Cup.esc(src) + '" title="' + Cup.esc(title) + '" loading="lazy" ' +
              'referrerpolicy="strict-origin-when-cross-origin" ' +
              'sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"></iframe>') +
      "</section>"
    );
  };

  function blockEmbeds() {
    Cup.framesBlocked = true;
    document.querySelectorAll("[data-embed]").forEach(function (section) {
      if (section.classList.contains("is-blocked")) return;
      section.classList.add("is-blocked");
      var frame = section.querySelector("iframe");
      if (frame) frame.outerHTML = BLOCKED_NOTE;
    });
    document.querySelectorAll("[data-embed-fallback]").forEach(function (element) {
      element.hidden = false;
    });
  }

  document.addEventListener("securitypolicyviolation", function (event) {
    var directive = String(event.effectiveDirective || event.violatedDirective || "");
    if (/^(frame|child)-src/.test(directive) || (/^default-src/.test(directive) && /cricheroes/i.test(String(event.blockedURI || "")))) {
      blockEmbeds();
    }
  });

  /* A player is written in data/ as a name ("Player 2") or as
     { name, photo }. Older entries may use firstName / lastName. */
  Cup.playerName = function (player) {
    if (typeof player === "string") return player.trim() || "Player";
    player = player || {};
    var full = ((player.firstName || "") + " " + (player.lastName || "")).trim();
    return full || String(player.name || "").trim() || "Player";
  };

  /* The squad as { name, photo, captain, seed }, captain always first.
     A captain missing from the list is added at the top. seed picks the
     cartoon avatar (see Cup.avatarSeeds below): every team uses the same set,
     each in its own jersey colour and scrambled order, and a player's avatar
     stays the same everywhere. */
  Cup.players = function (team) {
    var list = (team && team.players) || [];
    var captain = team && team.captainName ? String(team.captainName).trim() : "";
    // Spaces and capitals don't stop the captain being recognised.
    var same = function (a, b) {
      return a.toLowerCase().replace(/\s+/g, " ") === b.toLowerCase().replace(/\s+/g, " ");
    };
    var squad = list.map(function (player, i) {
      var name = Cup.playerName(player);
      return {
        name: name,
        photo: (player && typeof player === "object" && (player.photo || player.profilePhoto)) || "",
        captain: !!captain && same(name, captain),
        seed: i,
      };
    });
    var at = -1;
    for (var i = 0; i < squad.length; i++) {
      if (squad[i].captain && at === -1) at = i;
      else squad[i].captain = false;
    }
    if (at > 0) squad.unshift(squad.splice(at, 1)[0]);
    else if (at === -1 && captain) squad.unshift({ name: captain, photo: "", captain: true, seed: 0 });
    var seeds = Cup.avatarSeeds(team, squad.length);
    squad.forEach(function (player, n) { player.seed = seeds[n]; });
    return squad;
  };

  /* Which cartoon avatar each squad position gets (owner's request, Dec 2026):
     every team draws from the same set, but in its own scrambled order, and
     every captain gets a different avatar, never the wicket-keeper one. The
     order comes from the team's name and place in the list, so it is the
     same on every visit and on every page. */
  function nameHash(text) {
    var h = 2166136261;
    for (var i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    return h >>> 0;
  }

  function shuffled(count, seed) {
    var order = [];
    for (var i = 0; i < count; i++) order.push(i);
    var a = seed >>> 0;
    for (var j = count - 1; j > 0; j--) {
      a = (a + 0x6d2b79f5) >>> 0; // mulberry32 step
      var t = Math.imul(a ^ (a >>> 15), a | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      var k = Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * (j + 1));
      var swap = order[j]; order[j] = order[k]; order[k] = swap;
    }
    return order;
  }

  /* The captains' avatars: the first non-keeper avatars, one per team, shared
     out in a fixed scrambled order, so no two captains look the same. */
  function captainSeeds(teams) {
    var pool = [];
    for (var seed = 0; pool.length < teams && seed < 1000; seed++) {
      if (!(Cup.avatarIsKeeper && Cup.avatarIsKeeper(seed))) pool.push(seed);
    }
    return shuffled(pool.length, 2026).map(function (i) { return pool[i]; });
  }

  /* Each team's order: its captain's avatar first, then its own scramble,
     picked so that the three cards after the captain differ from every
     other team's at the same places (the first cards a visitor sees). */
  var AVOID = 3;
  var orderMemo = {};

  function squadLength(team) {
    var list = (team && team.players) || [];
    var key = function (text) { return String(text || "").trim().toLowerCase().replace(/\s+/g, " "); };
    var captain = key(team && team.captainName);
    var found = list.some(function (p) { return key(Cup.playerName(p)) === captain; });
    return list.length + (captain && !found ? 1 : 0);
  }

  function teamOrder(index, count) {
    var memo = index + ":" + count;
    if (orderMemo[memo]) return orderMemo[memo];
    var teams = data.teams || [];
    var first = captainSeeds(teams.length)[index];
    if (first == null || first >= count) first = null; // a squad too small keeps its own first
    var earlier = [];
    for (var j = 0; j < index; j++) earlier.push(teamOrder(j, squadLength(teams[j])));
    var name = String((teams[index] && teams[index].teamName) || "");
    var best = null;
    for (var salt = 0; salt < 3000; salt++) {
      var order = shuffled(count, nameHash(name + "#" + index + "#" + salt));
      var cap = first == null ? order[0] : first;
      order = [cap].concat(order.filter(function (seed) { return seed !== cap; }));
      if (!best) best = order;
      var clash = earlier.some(function (other) {
        for (var p = 1; p <= AVOID; p++) if (other[p] != null && other[p] === order[p]) return true;
        return false;
      });
      if (!clash) { best = order; break; }
    }
    return (orderMemo[memo] = best);
  }

  Cup.avatarSeeds = function (team, count) {
    var index = Cup.teamIndex(team);
    if (index < 0 || !count) return shuffled(count, nameHash(String((team && team.teamName) || "")));
    return teamOrder(index, count).slice();
  };


  /* Mix a "#rrggbb" colour towards white by "amount" (0 to 1). */
  function tint(hex, amount) {
    var ok = /^#[0-9a-f]{6}$/i.test(hex || "") ? hex : "#04346c";
    var out = "#";
    for (var i = 1; i < 7; i += 2) {
      var c = parseInt(ok.substr(i, 2), 16);
      var v = Math.round(c + (255 - c) * amount);
      out += (v < 16 ? "0" : "") + v.toString(16);
    }
    return out;
  }

  /* Plain head-and-shoulders placeholder in a light tint of the team colour,
     for a team with cartoonAvatars: false, or if avatars.js is missing. */
  Cup.placeholderPicture = function (color) {
    return (
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
        '<rect width="120" height="120" fill="' + tint(color, 0.86) + '"/>' +
        '<g fill="' + tint(color, 0.6) + '">' +
          '<circle cx="60" cy="50" r="20"/>' +
          '<path d="M22 120c0-24 17-40 38-40s38 16 38 40z"/>' +
        "</g>" +
      "</svg>"
    );
  };

  /* A player's picture: their photo if they have one (the drawing under it
     shows if the photo fails to load). Without a photo: the cartoon
     cricketer from avatars.js in the team's jersey colour (the colour of its
     banner), or the plain placeholder for a team with cartoonAvatars: false. */
  Cup.playerPicture = function (team, player) {
    var color = team && team.jerseyColor;
    var art = !(team && team.cartoonAvatars === false) && Cup.avatar
      ? Cup.avatar(player.seed, color)
      : Cup.placeholderPicture(color);
    return (
      '<span class="pic">' + art +
        (player.photo
          ? '<img src="' + Cup.esc(player.photo) + '" alt="" loading="lazy" data-fallback="remove">'
          : "") +
      "</span>"
    );
  };

  /* Images that fail to load step aside quietly instead of showing a broken icon.
     data-fallback="hide" | "remove" | "avatar" | "badge" | "banner" | "text" (with data-label) */
  document.addEventListener(
    "error",
    function (event) {
      var img = event.target;
      if (!img || img.tagName !== "IMG") return;
      var mode = img.getAttribute("data-fallback");
      if (!mode) return;
      img.removeAttribute("data-fallback");

      if (mode === "avatar") {
        img.src = "img/avatar.jpg";
      } else if (mode === "badge" || mode === "text") {
        var span = document.createElement("span");
        span.className = mode === "badge" ? "badge" : "image-missing";
        span.textContent = img.getAttribute("data-label") || "Image unavailable";
        if (mode === "badge" && img.getAttribute("style")) span.setAttribute("style", img.getAttribute("style"));
        img.replaceWith(span);
      } else if (mode === "remove") {
        img.remove();
      } else if (mode === "banner") {
        var banner = img.closest(".banner");
        if (banner) banner.classList.remove("banner--image");
        img.remove();
      } else {
        var holder = img.closest("[data-fallback-holder]") || img;
        holder.hidden = true;
      }
    },
    true
  );

  /* Pop-ups: close on the X button, on a click outside the box, and on Escape (built in). */
  Cup.wireDialog = function (dialog) {
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog || event.target.closest("[data-close]")) dialog.close();
    });
  };

  Cup.openDialog = function (dialog) {
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", ""); // very old browsers
    }
  };
})();
