/* ==========================================================================
   live.js - match day updates (owner's request, Dec 2026), laid over
   data/tournament.js for every visitor.

   Where it is kept: the artifact's own database on claude.ai ("db"), which
   every signed-in visitor reads live. Two collections:
     matches/<key>   one document per schedule entry the organiser changed:
                     { status, score1, score2, result, cricheroes,
                       team1, team2, at }. <key> comes from the entry's
                     series or title: "Match 3" -> "match-3", "Final" ->
                     "final", "Opening ceremony" -> "opening-ceremony".
     heroes/orange   { rows: [ { player, team, runs, balls, matches } ], at }
     heroes/purple   { rows: [ { player, team, wickets, overs, runs, matches } ], at }
   A field saved there wins over the same field in data/tournament.js; a
   match with nothing saved shows exactly what the file says. "Reset"
   deletes the saved document, so the file shows again.

   Who can save: the database's rules (declared with the page, not in this
   file) let only the artifact's owner and its Editors write. Everyone else,
   and anyone who opens the site signed out or away from claude.ai, sees the
   file's data plus whatever was saved (signed out: the file only).

   Who saves: the organisers' admin page, a separate private artifact (see
   README.md). It shows this site inside itself and passes it requests (see
   "The organisers' page" below); this file does the saving.

   Pages read Cup.data.schedule and Cup.data.caps as before. When saved data
   arrives or changes, app.js draws the open page again (Cup.refresh).
   ========================================================================== */
(function () {
  "use strict";

  var Cup = window.Cup;
  if (!Cup || !Cup.data) return;

  var STATUSES = ["Upcoming", "Live", "Past"];
  var LIMITS = { score1: 40, score2: 40, result: 140, cricheroes: 400 };

  function clone(value) {
    return JSON.parse(JSON.stringify(value == null ? null : value));
  }

  var base = {
    schedule: clone(Cup.data.schedule || []),
    caps: clone(Cup.data.caps || { orange: [], purple: [] }),
  };

  var saved = { matches: {}, heroes: {} };
  var info = { state: "off", canSave: null, at: 0 }; // state: off | connecting | on | slow | error
  var watchers = [];
  var db = null;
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
    if (!entry || !change || typeof change !== "object") return entry;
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
    if (!doc || !Array.isArray(doc.rows)) return null;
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
    tell();
  }

  function tell() {
    watchers.slice().forEach(function (fn) {
      try { fn(info); } catch (error) { if (window.console) console.error(error); }
    });
  }

  /* ------------------------------ the database ------------------------------ */

  function connect() {
    if (!window.claude || typeof window.claude.use !== "function") {
      info.state = "off";
      return;
    }
    info.state = "connecting";
    var slow = setTimeout(function () {
      if (info.state === "connecting") {
        info.state = "slow";
        tell();
      }
    }, 10000);

    window.claude.use("db").then(function (store) {
      if (!store) {
        clearTimeout(slow);
        info.state = "off";
        tell();
        return;
      }
      db = store;
      var answered = { matches: false, heroes: false };

      function done(which, snap) {
        if (snap && snap.metadata && !snap.metadata.fromCache) answered[which] = true;
        if (answered.matches && answered.heroes) {
          clearTimeout(slow);
          info.state = "on";
        }
      }

      function failed() {
        clearTimeout(slow);
        info.state = "error";
        tell();
      }

      store.collection("matches").onSnapshot(function (snap) {
        var next = {};
        snap.docs.forEach(function (doc) { next[doc.id] = doc.data(); });
        saved.matches = next;
        done("matches", snap);
        apply();
        tell();
      }, failed);

      store.collection("heroes").onSnapshot(function (snap) {
        var next = {};
        snap.docs.forEach(function (doc) { next[doc.id] = doc.data(); });
        saved.heroes = next;
        done("heroes", snap);
        apply();
        tell();
      }, failed);
    }, function () {
      clearTimeout(slow);
      info.state = "off";
      tell();
    });

    // Whether this visitor may save: shown on the admin page before they try.
    window.claude.use("user").then(function (user) {
      if (!user || typeof user.can !== "function") return;
      return Promise.resolve(user.can("data.write")).then(function (can) {
        if (can === true || can === false) {
          info.canSave = can;
          return;
        }
        return Promise.resolve(user.canEdit()).then(function (edit) {
          info.canSave = edit ? true : null; // null: not told; a refused save decides
        });
      }).then(tell);
    }).then(null, function () {});
  }

  /* One save at a time per document: each waits for the one before it. */
  var queues = {};
  function queued(path, work) {
    var before = queues[path] || Promise.resolve();
    var next = before.catch(function () {}).then(work);
    queues[path] = next;
    return next;
  }

  function friendly(error) {
    var code = error && error.code;
    if (code === "invalid_argument") {
      info.canSave = false;
      tell();
      return "This account can\u2019t save here. Open the site signed in as its owner or an Editor.";
    }
    if (code === "quota_exceeded") return "The site's storage is full, so nothing more can be saved.";
    if (code === "resource_exhausted") return "Too many saves at once. Wait a moment and try again.";
    return "Couldn\u2019t save just now. Check the connection and try again.";
  }

  function write(path, work) {
    if (!db) return Promise.reject(new Error("Saving needs the site open on claude.ai, signed in."));
    return queued(path, function () {
      return work(db.doc(path)).then(null, function (error) {
        if (error && error.code === "unavailable") {
          return new Promise(function (resolve) { setTimeout(resolve, 600 + Math.random() * 900); })
            .then(function () { return work(db.doc(path)); });
        }
        throw error;
      });
    }).then(null, function (error) {
      throw new Error(friendly(error));
    });
  }

  /* ------------------------------ saving ------------------------------ */

  /* Save one entry's fields: everything the admin card holds, as a whole. */
  function saveMatch(index, fields) {
    var key = keys[index];
    var entry = base.schedule[index];
    if (!key || !entry) return Promise.reject(new Error("That match is not in the schedule."));
    fields = fields && typeof fields === "object" ? fields : {};
    var body = { at: Date.now() };
    if (STATUSES.indexOf(fields.status) !== -1) body.status = fields.status;
    if (entry.type !== "event") {
      Object.keys(LIMITS).forEach(function (field) {
        if (fields[field] != null) body[field] = String(fields[field]).trim().slice(0, LIMITS[field]);
      });
      ["team1", "team2"].forEach(function (field) {
        if (fields[field] != null && !Cup.findTeam(entry[field])) body[field] = String(fields[field]).slice(0, 80);
      });
    }
    return write("matches/" + key, function (ref) { return ref.set(body); }).then(function () {
      saved.matches[key] = body; // shown at once; the database confirms it
      apply();
    });
  }

  function resetMatch(index) {
    var key = keys[index];
    if (!key) return Promise.reject(new Error("That match is not in the schedule."));
    return write("matches/" + key, function (ref) { return ref.delete(); }).then(function () {
      delete saved.matches[key];
      apply();
    });
  }

  function saveHeroes(kind, rows) {
    if (!CAP_FIELDS[kind]) return Promise.reject(new Error("Unknown cap."));
    var body = { rows: (Array.isArray(rows) ? rows : []).slice(0, 10), at: Date.now() };
    return write("heroes/" + kind, function (ref) { return ref.set(body); }).then(function () {
      saved.heroes[kind] = body;
      apply();
    });
  }

  function resetHeroes(kind) {
    if (!CAP_FIELDS[kind]) return Promise.reject(new Error("Unknown cap."));
    return write("heroes/" + kind, function (ref) { return ref.delete(); }).then(function () {
      delete saved.heroes[kind];
      apply();
    });
  }

  /* fn(info) runs whenever the connection or the saved data changes. Returns a stop function. */
  function watch(fn) {
    watchers.push(fn);
    return function () {
      var at = watchers.indexOf(fn);
      if (at !== -1) watchers.splice(at, 1);
    };
  }

  Cup.live = {
    info: function () { return info; },
    watch: watch,
  };

  /* ------------------------------ the organisers' page ------------------------------
     The admin page is a separate, private artifact. It shows this site inside
     itself (an embed) and passes it requests as the embed's input:
       { app: "pramukh-admin", v: 1, page: "schedule",
         ask: { id, sent, pin, op, key, fields } }      (op: saveMatch, resetMatch)
         ask: { id, sent, pin, op, kind, rows }         (op: saveHeroes, resetHeroes)
     This page checks the PIN against PIN_HASH, saves with the viewer's own
     access (the database rules still decide: only the owner and Editors can
     write) and answers with embed.emit(): the connection, the keys, the
     file's schedule and caps (base), what is saved, the merged data, and for
     a request { done: { id, ok, error } }. Nothing here runs unless that
     page embeds this site with that input.
     PIN_HASH is the SHA-256 of "pramukh-cup-admin:" + the PIN; the admin
     page holds the same hash (change both together). */
  var PIN_HASH = "3a80a2babc1331cdc3d8b176bf635b7b83ce75b9328201dfd5ff35905cee5d6f";
  var PIN_SALT = "pramukh-cup-admin:";
  var ASK_MAX_AGE = 2 * 60 * 1000;

  function sha256(value) {
    if (!window.crypto || !crypto.subtle || !window.TextEncoder) return Promise.resolve("");
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
    }, function () { return ""; });
  }

  function link() {
    if (!window.claude || typeof window.claude.use !== "function") return;
    window.claude.use("embed").then(function (embed) {
      if (!embed || typeof embed.input !== "function" || typeof embed.emit !== "function") return;

      var linked = false;
      var handled = {};
      var timer = 0;

      function message(done) {
        var out = {
          app: "pramukh-cup",
          v: 1,
          info: { state: info.state, canSave: info.canSave, ready: !!db },
          keys: keys,
          base: base,
          saved: saved,
          data: {
            tournament: Cup.data.tournament,
            teams: Cup.data.teams,
            standings: Cup.data.standings,
            schedule: Cup.data.schedule,
            caps: Cup.data.caps,
          },
        };
        if (done) out.done = done;
        return JSON.parse(JSON.stringify(out));
      }

      function report(done) {
        clearTimeout(timer);
        try { embed.emit(message(done)); } catch (error) { if (window.console) console.error(error); }
      }

      function soon() {
        clearTimeout(timer);
        timer = setTimeout(function () { report(); }, 60);
      }

      function run(ask) {
        var index = keys.indexOf(ask.key);
        if (ask.op === "saveMatch") return index === -1 ? Promise.reject(new Error("That match is not in the schedule.")) : saveMatch(index, ask.fields);
        if (ask.op === "resetMatch") return index === -1 ? Promise.reject(new Error("That match is not in the schedule.")) : resetMatch(index);
        if (ask.op === "saveHeroes") return saveHeroes(ask.kind, ask.rows);
        if (ask.op === "resetHeroes") return resetHeroes(ask.kind);
        return Promise.reject(new Error("Unknown request."));
      }

      function heard(value) {
        // The input as sent; some hosts wrap it once more.
        if (value && typeof value === "object" && value.app !== "pramukh-admin" && value.input && typeof value.input === "object") value = value.input;
        if (!value || typeof value !== "object" || value.app !== "pramukh-admin") return;

        if (!linked) {
          linked = true;
          watch(soon);
          if (typeof value.page === "string" && /^[a-z]+$/.test(value.page) && location.hash.replace(/^#/, "") !== value.page) {
            location.hash = value.page;
          }
        }

        var ask = value.ask;
        if (!ask || typeof ask !== "object" || typeof ask.id !== "string" || handled[ask.id]) {
          soon();
          return;
        }
        handled[ask.id] = true;
        // A request left in the input from before a reload is not run again.
        if (!(Number(ask.sent) > Date.now() - ASK_MAX_AGE)) {
          soon();
          return;
        }
        sha256(PIN_SALT + String(ask.pin || "")).then(function (hash) {
          if (hash !== PIN_HASH) throw new Error("The site did not accept the PIN. Lock the admin page and open it again.");
          return run(ask);
        }).then(function () {
          report({ id: ask.id, ok: true });
        }, function (error) {
          report({ id: ask.id, ok: false, error: (error && error.message) || "Couldn\u2019t save just now." });
        });
      }

      Promise.resolve(embed.input()).then(heard, function () {});
      if (typeof embed.onInput === "function") embed.onInput(heard);
    }, function () {});
  }

  apply();
  connect();
  link();
})();
