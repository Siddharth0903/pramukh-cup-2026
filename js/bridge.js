/* ==========================================================================
   bridge.js - Cup.live for the admin page: the same calls the page used when
   it was part of the public site, answered by the public site itself.

   The public site (SITE below) is shown in this page as an embed ("What
   visitors see"). The embed runs the site with the viewer's own access, so
   the site can save to its own database for its owner and its Editors, and
   for no one else. This file:
   - passes each save to the site as the embed's input:
       { app: "pramukh-admin", v: 1, page: "schedule",
         ask: { id, sent, pin, op, key, fields | kind, rows } }
   - listens for the site's answers (embed.emit in the site's js/live.js),
     which carry the connection, the keys, the file's schedule and caps,
     what is saved and the merged data, and copies that data into Cup.data,
     so this page always shows exactly what the site shows.
   One request at a time: each waits for the site's answer to the one before.
   ========================================================================== */
(function () {
  "use strict";

  var Cup = window.Cup;
  if (!Cup || !Cup.data) return;

  /* The public site: its claude.ai link (or its slug). */
  var SITE = "https://claude.ai/artifact/XzcMhhhRN6vD6k54WXMzLx";
  var PAGE = "schedule"; // the site page "What visitors see" opens on
  var STATUSES = ["Upcoming", "Live", "Past"];
  var ANSWER_WAIT = 20000;
  var SLOW_AFTER = 15000;

  var info = { state: "connecting", canSave: null, reason: "" };
  var last = null; // the site's latest answer
  var watchers = [];
  var element = null; // where the site is shown
  var handle = null; // what embed.render resolved
  var started = false;
  var pin = "";
  var queue = [];
  var busy = null;
  var count = 0;
  var slowTimer = 0;

  /* The schedule's states, as the site's js/schedule.js reads them. */
  if (!Cup.fixtures) {
    Cup.fixtures = {
      status: function (match) {
        var value = String((match && match.status) || "").trim().toLowerCase();
        if (/^(past|completed?|finished|result|done)/.test(value)) return "past";
        if (/^live/.test(value)) return "live";
        return "upcoming";
      },
    };
  }

  function tell() {
    watchers.slice().forEach(function (fn) {
      try { fn(info); } catch (error) { if (window.console) console.error(error); }
    });
  }

  function off(reason) {
    clearTimeout(slowTimer);
    info.state = "off";
    info.reason = reason;
    tell();
  }

  function call(input) {
    return {
      server: "Artifacts",
      tool: "render_artifact",
      input: { slug: SITE, input: input },
      theme: "light",
    };
  }

  function input(ask) {
    var out = { app: "pramukh-admin", v: 1, page: PAGE };
    if (ask) out.ask = ask;
    return out;
  }

  /* ------------------------------ the site's answers ------------------------------ */

  function isList(value) { return Array.isArray(value); }
  function isObject(value) { return !!value && typeof value === "object" && !Array.isArray(value); }

  function valid(msg) {
    return isObject(msg) && msg.app === "pramukh-cup" &&
      isObject(msg.info) && isList(msg.keys) &&
      isObject(msg.base) && isList(msg.base.schedule) &&
      isObject(msg.saved) && isObject(msg.data) &&
      isList(msg.data.schedule) && isList(msg.data.teams);
  }

  function heard(msg) {
    // The message as emitted; some hosts wrap it once more.
    if (isObject(msg) && msg.app !== "pramukh-cup") {
      if (isObject(msg.data) && msg.data.app === "pramukh-cup") msg = msg.data;
      else if (isObject(msg.message) && msg.message.app === "pramukh-cup") msg = msg.message;
    }
    if (!valid(msg)) return;
    clearTimeout(slowTimer);
    last = msg;
    // Same object, new contents: js/core.js keeps a reference to Cup.data.
    ["tournament", "teams", "standings", "schedule", "caps"].forEach(function (name) {
      if (msg.data[name] != null) Cup.data[name] = msg.data[name];
    });
    info.state = typeof msg.info.state === "string" ? msg.info.state : "on";
    info.canSave = msg.info.canSave === true || msg.info.canSave === false ? msg.info.canSave : null;
    info.reason = "";
    tell();
    if (isObject(msg.done) && typeof msg.done.id === "string") {
      finish(msg.done.id, msg.done.ok === true, String(msg.done.error || "Couldn\u2019t save just now."));
    }
  }

  function onStatus(status) {
    if (status === "blocked") off("The site can\u2019t open here. Sign in to claude.ai as the site\u2019s owner, then reload.");
    else if (status === "fallback") off("This browser shows the site as a link only. Open this page on claude.ai in a desktop or phone browser.");
  }

  /* ------------------------------ showing the site ------------------------------ */

  function start() {
    if (started || !element) return;
    started = true;
    info.state = "connecting";
    info.reason = "";
    slowTimer = setTimeout(function () {
      if (!last && info.state === "connecting") {
        info.state = "slow";
        tell();
      }
    }, SLOW_AFTER);

    if (!window.claude || typeof window.claude.use !== "function") {
      off("Not connected. Open this page on claude.ai, signed in.");
      return;
    }
    window.claude.use("embed").then(function (embed) {
      if (!embed || typeof embed.render !== "function") {
        off("The site can\u2019t be shown here. Open this page on claude.ai, signed in.");
        return;
      }
      return Promise.resolve(embed.render(element, call(input(null)))).then(function (h) {
        handle = h || null;
        if (!handle) return off("The site can\u2019t be shown here. Reload to try again.");
        if (typeof handle.onMessage === "function") handle.onMessage(heard);
        if (typeof handle.onStatus === "function") {
          handle.onStatus(function (event) { onStatus(event && (event.status || event)); });
        }
        onStatus(handle.status);
        tell();
      });
    }).then(null, function () {
      off("The site can\u2019t be shown here. Reload to try again.");
    });
  }

  /* ------------------------------ requests ------------------------------ */

  function ask(body) {
    return new Promise(function (resolve, reject) {
      if (!pin) return reject(new Error("Lock the page and enter the PIN again."));
      if (!handle || typeof handle.update !== "function" || !last) {
        return reject(new Error("The site isn\u2019t connected yet. Wait for the green dot, then try again."));
      }
      queue.push({ body: body, resolve: resolve, reject: reject });
      next();
    });
  }

  function next() {
    if (busy || !queue.length) return;
    var job = queue.shift();
    busy = job;
    job.id = "a" + Date.now().toString(36) + "-" + (++count);
    job.timer = setTimeout(function () {
      finish(job.id, false, "The site didn\u2019t answer. Check the card: it may not have saved. Try again.");
    }, ANSWER_WAIT);
    var request = { id: job.id, sent: Date.now(), pin: pin };
    for (var name in job.body) request[name] = job.body[name];
    try {
      handle.update(call(input(request)));
    } catch (error) {
      finish(job.id, false, "Couldn\u2019t reach the site. Reload the page and try again.");
    }
  }

  function finish(id, ok, error) {
    if (!busy || busy.id !== id) return;
    var job = busy;
    busy = null;
    clearTimeout(job.timer);
    if (ok) job.resolve();
    else job.reject(new Error(error));
    next();
  }

  function keyOf(index) { return last && last.keys[index]; }

  function savedDoc(index) {
    var key = keyOf(index);
    var doc = key && last.saved.matches && last.saved.matches[key];
    return isObject(doc) ? doc : null;
  }

  Cup.live = {
    STATUSES: STATUSES,
    info: function () { return info; },
    ready: function () { return !!(last && last.info.ready && handle); },
    key: keyOf,
    base: function (index) { return last ? last.base.schedule[index] : (Cup.data.schedule || [])[index]; },
    saved: savedDoc,
    savedHeroes: function (kind) {
      var doc = last && last.saved.heroes && last.saved.heroes[kind];
      if (!isObject(doc) || !isList(doc.rows)) return null;
      return (Cup.data.caps && Cup.data.caps[kind]) || doc.rows;
    },
    baseCaps: function (kind) { return (last && last.base.caps && last.base.caps[kind]) || []; },

    saveMatch: function (index, fields) {
      var key = keyOf(index);
      if (!key) return Promise.reject(new Error("That match is not in the site\u2019s schedule."));
      return ask({ op: "saveMatch", key: key, fields: fields });
    },
    resetMatch: function (index) {
      var key = keyOf(index);
      if (!key) return Promise.reject(new Error("That match is not in the site\u2019s schedule."));
      return ask({ op: "resetMatch", key: key });
    },
    saveHeroes: function (kind, rows) { return ask({ op: "saveHeroes", kind: kind, rows: rows }); },
    resetHeroes: function (kind) { return ask({ op: "resetHeroes", kind: kind }); },

    /* fn(info) runs whenever the connection or the site's data changes. Returns a stop function. */
    watch: function (fn) {
      watchers.push(fn);
      return function () {
        var at = watchers.indexOf(fn);
        if (at !== -1) watchers.splice(at, 1);
      };
    },

    /* Where to show the site (js/main.js). */
    attach: function (el) {
      element = el;
      if (pin) start();
    },

    /* The admin page calls this with the PIN once it is open, and with ""
       when it locks. The site is shown (and connected) once it is open. */
    unlock: function (value) {
      pin = /^\d{6}$/.test(value || "") ? value : "";
      document.documentElement.classList.toggle("is-unlocked", !!pin);
      if (pin) start();
    },
  };
})();
