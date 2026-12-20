/* ==========================================================================
   live.js - match day updates (owner's request, Dec 2026), laid over
   data/tournament.js for every visitor, live.

   Where it is kept: one document, live/state, in the organisers' Firebase
   project (Cloud Firestore; FIREBASE below says which project). Everyone can
   read it; only the organisers' admin page can write it, signed in with the
   admin PIN (the database's rules, set in the Firebase console, decide;
   see README.md, "Match day updates"). The document holds:
     matches   { <key>: { status, score1, score2, result, cricheroes,
                          team1, team2, at } } - one entry per schedule entry
               the organisers changed. <key> comes from the entry's series or
               title: "Match 3" -> "match-3", "Final" -> "final",
               "Opening ceremony" -> "opening-ceremony".
     heroes    { orange: { rows: [ { player, team, runs, balls, matches } ], at },
                 purple: { rows: [ { player, team, wickets, overs, runs, matches } ], at } }
   A field saved there wins over the same field in data/tournament.js; a
   match with nothing saved shows exactly what the file says. "Reset" on the
   admin page removes the saved entry, so the file shows again.

   This page only reads. It loads the Firestore listener (js/vendor/
   firestore.js, about 100 KB, after the page has drawn) and keeps one
   connection open while the page is in view; a page left in the background
   for a minute lets go of it and picks up again when it comes back, which
   keeps the free plan's daily read allowance well clear.

   Pages read Cup.data.schedule and Cup.data.caps as before. When saved data
   arrives or changes, app.js draws the open page again (Cup.refresh).

   The admin page loads this same file (and data/tournament.js) from this
   site, so both always agree on the keys and on how saved data is laid
   over the file. It uses Cup.live.keys, base, saved, put and config.
   ========================================================================== */
(function () {
  "use strict";

  var Cup = window.Cup;
  if (!Cup || !Cup.data) return;

  /* The organisers' Firebase project, from the Firebase console's Project
     settings > General: "Web API Key" and "Project ID". They are not
     secret: they only say which project to talk to; the database's rules
     decide who may do what. Empty: no live updates, the file's data only. */
  var FIREBASE = {
    apiKey: "AIzaSyBKm1jpCOxhvf2_SmYebWuTgicaQEWt1Fs",
    projectId: "pramukhcup26",
  };

  var DOC = "live/state";
  var STATUSES = ["Upcoming", "Live", "Past"];
  var LIMITS = { score1: 40, score2: 40, result: 140, cricheroes: 400 };
  var SLOW_AFTER = 10000; // no answer by then: "slow"
  var LET_GO_AFTER = 60000; // in the background this long: stop listening

  /* js/vendor/firestore.js, next to this file wherever it is loaded from. */
  var SDK = (function () {
    var src = (document.currentScript && document.currentScript.src) || "";
    return src ? src.replace(/[^\/?#]*([?#].*)?$/, "") + "vendor/firestore.js" : "js/vendor/firestore.js";
  })();

  function clone(value) {
    return JSON.parse(JSON.stringify(value == null ? null : value));
  }

  function isObject(value) {
    return !!value && typeof value === "object" && !Array.isArray(value);
  }

  var base = {
    schedule: clone(Cup.data.schedule || []),
    caps: clone(Cup.data.caps || { orange: [], purple: [] }),
  };

  var saved = { matches: {}, heroes: {} };
  // state: off (no project set, or not reachable from here) | connecting | on | slow | error
  var info = { state: "off", error: "", at: 0 };
  var watchers = [];
  var lastApplied = "";

  /* ------------------------------ keys ------------------------------ */

  function slug(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60);
  }

  /* One key per schedule entry, from its series (matches) or title (events). */
  var keys = (function () {
    var seen = {};
    return base.schedule.map(function (entry, index) {
      var key = slug(entry && (entry.type === "event" ? entry.title : entry.series)) || "entry";
      if (seen[key]) key += "-" + index;
      seen[key] = true;
      return key;
    });
  })();

  /* ------------------------------ merging ------------------------------ */

  function text(value, limit) {
    return typeof value === "string" ? value.trim().slice(0, limit) : null;
  }

  function merge(entry, index) {
    var change = saved.matches[keys[index]];
    if (!entry || !isObject(change)) return entry;
    var out = {};
    for (var name in entry) out[name] = entry[name];

    if (STATUSES.indexOf(change.status) !== -1) out.status = change.status;
    if (entry.type === "event") return out;

    Object.keys(LIMITS).forEach(function (field) {
      var value = text(change[field], LIMITS[field]);
      if (value !== null) out[field] = value;
    });
    // A team can be set only where the file leaves it open (the final's
    // "Group A winner"), and only to a listed team.
    ["team1", "team2"].forEach(function (field) {
      var value = text(change[field], 80);
      if (value && !Cup.findTeam(entry[field]) && (Cup.findTeam(value) || value === entry[field])) out[field] = value;
    });
    return out;
  }

  var CAP_FIELDS = {
    orange: ["runs", "balls", "matches"],
    purple: ["wickets", "overs", "runs", "matches"],
  };

  function heroRows(kind) {
    var doc = saved.heroes[kind];
    if (!isObject(doc) || !Array.isArray(doc.rows)) return null;
    return doc.rows.slice(0, 10).map(function (row) {
      row = row || {};
      var out = { player: text(row.player, 80) || "", team: text(row.team, 80) || "" };
      CAP_FIELDS[kind].forEach(function (field) {
        var value = row[field];
        if (field === "overs") out.overs = text(String(value == null ? "" : value), 8) || "";
        else out[field] = isFinite(Number(value)) && value !== "" && value != null ? Number(value) : "";
      });
      return out;
    });
  }

  function apply() {
    var schedule = base.schedule.map(merge);
    var caps = {
      orange: heroRows("orange") || base.caps.orange || [],
      purple: heroRows("purple") || base.caps.purple || [],
    };
    var snapshot = JSON.stringify([schedule, caps]);
    if (snapshot === lastApplied) return;
    var first = lastApplied === "";
    lastApplied = snapshot;
    Cup.data.schedule = schedule;
    Cup.data.caps = caps;
    if (!first && typeof Cup.refresh === "function") Cup.refresh();
  }

  function tell() {
    watchers.slice().forEach(function (fn) {
      try { fn(info); } catch (error) { if (window.console) console.error(error); }
    });
  }

  function setState(state, error) {
    info.state = state;
    info.error = error || "";
    tell();
  }

  /* ------------------------------ the database ------------------------------ */

  var stop = null; // stops the listener
  var slowTimer = 0;
  var letGoTimer = 0;
  var loading = null;

  function configured() {
    return !!(FIREBASE.apiKey && FIREBASE.projectId);
  }

  /* claude.ai artifacts cannot reach outside services, so a copy of this
     site there shows the file's data only. */
  function reachable() {
    return !(window.claude && typeof window.claude.use === "function");
  }

  function loadSdk() {
    if (window.CupFirebase) return Promise.resolve();
    if (loading) return loading;
    loading = new Promise(function (resolve, reject) {
      var script = document.createElement("script");
      script.src = SDK;
      script.async = true;
      script.onload = function () { window.CupFirebase ? resolve() : reject(new Error("no listener")); };
      script.onerror = function () { reject(new Error("not loaded")); };
      document.head.appendChild(script);
    });
    loading.then(null, function () { loading = null; });
    return loading;
  }

  function received(data, meta) {
    data = isObject(data) ? data : {};
    saved.matches = isObject(data.matches) ? data.matches : {};
    saved.heroes = isObject(data.heroes) ? data.heroes : {};
    if (!(meta && meta.fromCache)) {
      clearTimeout(slowTimer);
      info.state = "on";
      info.error = "";
      info.at = Date.now();
    }
    apply();
    tell();
  }

  function failed(error) {
    clearTimeout(slowTimer);
    stop = null; // a failed listener is finished; listen() starts a new one
    setState("error", (error && error.code) || "unknown");
  }

  function listen() {
    if (stop || !configured() || !reachable()) return;
    if (info.state !== "on") setState("connecting");
    clearTimeout(slowTimer);
    slowTimer = setTimeout(function () {
      if (info.state === "connecting") setState("slow");
    }, SLOW_AFTER);
    loadSdk().then(function () {
      if (stop || document.hidden) return;
      try {
        stop = window.CupFirebase.listen(FIREBASE, DOC, received, failed);
      } catch (error) {
        failed(error);
      }
    }, function () {
      clearTimeout(slowTimer);
      setState("error", "sdk");
    });
  }

  function letGo() {
    if (!stop) return;
    try { stop(); } catch (error) {}
    stop = null;
  }

  document.addEventListener("visibilitychange", function () {
    clearTimeout(letGoTimer);
    if (document.hidden) letGoTimer = setTimeout(letGo, LET_GO_AFTER);
    else listen();
  });

  /* fn(info) runs whenever the connection or the saved data changes. Returns a stop function. */
  function watch(fn) {
    watchers.push(fn);
    return function () {
      var at = watchers.indexOf(fn);
      if (at !== -1) watchers.splice(at, 1);
    };
  }

  Cup.live = {
    STATUSES: STATUSES,
    LIMITS: LIMITS,
    CAP_FIELDS: CAP_FIELDS,
    info: function () { return info; },
    watch: watch,
    /* For the admin page. */
    config: function () { return configured() ? { apiKey: FIREBASE.apiKey, projectId: FIREBASE.projectId, doc: DOC } : null; },
    keys: function () { return keys.slice(); },
    base: function () { return base; },
    saved: function () { return saved; },
    /* Shows a save at once, before the database's own update arrives
       (value null: the entry was reset). part: "matches" or "heroes". */
    put: function (part, key, value) {
      if (!saved[part]) return;
      if (value == null) delete saved[part][key];
      else saved[part][key] = value;
      apply();
      tell();
    },
  };

  apply();
  if (!configured()) info.state = "off";
  else if (!reachable()) setState("off", "unreachable");
  else if (document.readyState === "complete") setTimeout(listen, 0);
  else window.addEventListener("load", function () { setTimeout(listen, 0); });
})();
