/* ==========================================================================
   home.js - the Home page: one full-screen stage built around the crest.

     - Background: soft light in the crest's colours, a fine grid, a cricket
       ground drawn in thin lines, and the motto drifting past in outline.
     - The crest floats inside a stitched ball seam and a turning ring of
       text. It tosses in like a coin once the loading screen (js/loader.js)
       clears; tap it to toss it again, drag it to tilt it.
     - Under it: a countdown to the first ball (from the date and hours in
       data/tournament.js), then the date and start time, and the venue as a
       link (with a navigation arrow) that opens directions in Google Maps.
       During the day it
       says "Live now"; once the day is over the box is hidden (owner's
       request, Dec 2026).
     - Tapping the background leaves a pitch mark that ripples out.
     - Scroll down (or tap the bouncing ball under the stage) for About the
       tournament, with the motto, and BAPS Charities. Each card rises in as
       it comes into view; the stage eases back as it scrolls away.

   No fixtures and no buttons to other pages: the tab bar and top bar do that
   (owner's request, Dec 2026). Motion is left off for visitors who ask for
   reduced motion; the page then shows still.
   ========================================================================== */
(function () {
  "use strict";

  var Cup = window.Cup;
  if (!Cup || !Cup.data) return;
  var esc = Cup.esc;

  var RING_TEXT = "SAMP \u2022 SUHRADBHAV \u2022 EKTA \u2022 PRAMUKH CUP \u2022 TORONTO 2026 \u2022 ";
  var MONTHS = ["january", "february", "march", "april", "may", "june", "july",
    "august", "september", "october", "november", "december"];

  var stopPrevious = null; // tears down the last Home page's timers and listeners

  /* The navigation arrow beside the venue (it opens directions). */
  var NAV_ICON = '<svg viewBox="0 0 24 24"><path d="M12 2.5 4.75 20.2l.6.6L12 17.9l6.65 2.9.6-.6z"></path></svg>';

  /* The cards under the stage. The wording was on Home before the redesign. */
  var ABOUT =
    "This tournament strives to engage youth in a spirit of equity, diversity, and inclusion while " +
    "promoting an active lifestyle. It also brings volunteers together for their selfless service to the community.";
  var BAPS_LOGO =
    "https://firebasestorage.googleapis.com/v0/b/subscription-82909.appspot.com/o/images%2FBAPSch?alt=media&token=303c296c-996f-49ca-b1c1-a4ebe0c5f2c7";
  var BAPS = [
    "BAPS Charities is a non-profit international charity organization committed to sincerely serving the world " +
      "by caring for individuals, families, and communities. BAPS Charities engages volunteers in the service of " +
      "local communities across five areas: health, education, humanitarian aid, community empowerment, and " +
      "environmental initiatives.",
    "Throughout the year, BAPS Charities in Canada hosts health fairs, walkathons, health education seminars, " +
      "disaster relief operations, blood donation drives, and much more. For additional information on BAPS " +
      "Charities, please visit " +
      '<a href="https://www.bapscharities.org/canada/" target="_blank" rel="noopener noreferrer">www.bapscharities.org/canada/</a>.',
  ];

  /* ---------- when the day starts and ends, in Toronto time ---------- */
  function torontoTime(year, month, day, hour, minute) {
    var guess = Date.UTC(year, month, day, hour, minute);
    try {
      var parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Toronto", hourCycle: "h23",
        year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric",
      }).formatToParts(new Date(guess));
      var get = function (type) {
        for (var i = 0; i < parts.length; i++) if (parts[i].type === type) return Number(parts[i].value);
        return 0;
      };
      var wall = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour") % 24, get("minute"));
      return guess - (wall - guess);
    } catch (error) {
      return guess + 5 * 3600 * 1000; // Toronto in winter
    }
  }

  function clock(text, fallback) {
    var m = String(text || "").match(/(\d{1,2})(?::(\d\d))?\s*([AP])\.?M/i);
    if (!m) return fallback;
    return [(Number(m[1]) % 12) + (m[3].toUpperCase() === "P" ? 12 : 0), Number(m[2] || 0)];
  }

  function tournamentDay(t) {
    var m = String(t.date || "").match(new RegExp("(" + MONTHS.join("|") + ")\\s+(\\d{1,2})", "i"));
    if (!m) return null;
    var year = Number((String(t.title || "").match(/\b(20\d\d)\b/) || [])[1]) || new Date().getFullYear();
    var month = MONTHS.indexOf(m[1].toLowerCase());
    var day = Number(m[2]);
    var times = String(t.hours || "").match(/\d{1,2}(?::\d\d)?\s*[AP]\.?M/gi) || [];
    var start = clock(times[0], [0, 0]);
    var end = clock(times[1], [23, 59]);
    return {
      start: torontoTime(year, month, day, start[0], start[1]),
      end: torontoTime(year, month, day, end[0], end[1]),
    };
  }

  function pad(n) {
    return (n < 10 ? "0" : "") + n;
  }

  /* ---------- the page ---------- */
  Cup.pages.home = {
    render: function (root) {
      if (stopPrevious) stopPrevious();

      var t = Cup.data.tournament || {};
      var calm = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
      var start = String(t.hours || "").split(/\s+to\s+/i)[0]; // "8 AM to 11 PM" -> "8 AM"
      var when = [t.date, start].filter(Boolean).map(function (part) {
        return "<span>" + esc(part) + "</span>";
      }).join(" \u00b7 ");
      var place = [t.venue, t.address].filter(Boolean).join(", ");
      var mapLink = Cup.link(t.mapLink) ||
        (place ? "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(place) : "");
      var words = esc(t.motto || "Samp, Suhradbhav, Ekta").replace(/,\s*/g, " \u00b7 ") + " \u00b7 ";
      var words2 = esc(t.title || "Pramukh Cup") + " \u00b7 Toronto \u00b7 ";
      var motto = String(t.motto || "Samp, Suhradbhav, Ekta").split(/\s*,\s*/).filter(Boolean);

      root.innerHTML =
        '<div class="home' + (calm ? "" : " home--motion") + '">' +
          '<div class="home-bg" aria-hidden="true">' +
            '<span class="home-bg__glow home-bg__glow--navy"></span>' +
            '<span class="home-bg__glow home-bg__glow--sky"></span>' +
            '<span class="home-bg__glow home-bg__glow--red"></span>' +
            '<span class="home-bg__grid"></span>' +
            '<svg class="home-bg__ground" viewBox="0 0 1000 1000">' +
              '<ellipse class="ground__boundary" cx="500" cy="500" rx="480" ry="440" pathLength="1"></ellipse>' +
              '<g class="ground__ring"><ellipse cx="500" cy="500" rx="300" ry="300"></ellipse></g>' +
            "</svg>" +
            '<div class="home-bg__words home-bg__words--top"><div><span>' + words + "</span><span>" + words + "</span></div></div>" +
            '<div class="home-bg__words home-bg__words--bottom"><div><span>' + words2 + "</span><span>" + words2 + "</span></div></div>" +
          "</div>" +

          '<section class="stage" aria-labelledby="home-title">' +
            '<h1 class="visually-hidden" id="home-title">' + esc([t.title, t.subtitle].filter(Boolean).join(", ")) + "</h1>" +
            '<div class="emblem">' +
              '<span class="emblem__halo" aria-hidden="true"></span>' +
              '<span class="emblem__seam" aria-hidden="true">' +
                '<svg viewBox="0 0 200 200">' +
                  '<circle class="seam__groove" cx="100" cy="100" r="93"></circle>' +
                  '<circle class="seam__stitch" cx="100" cy="100" r="95.4"></circle>' +
                  '<circle class="seam__stitch" cx="100" cy="100" r="90.6"></circle>' +
                "</svg>" +
              "</span>" +
              '<span class="emblem__text" aria-hidden="true">' +
                '<svg viewBox="0 0 200 200">' +
                  '<defs><path id="home-ring-path" d="M100,100 m-81,0 a81,81 0 1,1 162,0 a81,81 0 1,1 -162,0"></path></defs>' +
                  '<text><textPath href="#home-ring-path" textLength="507" lengthAdjust="spacing">' + esc(RING_TEXT) + "</textPath></text>" +
                "</svg>" +
              "</span>" +
              '<span class="emblem__shadow" aria-hidden="true"></span>' +
              '<button type="button" class="crest" aria-label="Toss the crest">' +
                '<span class="crest__tilt">' +
                  '<span class="crest__toss is-entering">' +
                    '<img src="img/logo.png" width="819" height="779" alt="" draggable="false">' +
                    '<span class="crest__shine" aria-hidden="true"></span>' +
                  "</span>" +
                "</span>" +
              "</button>" +
            "</div>" +

            '<div class="stage__info">' +
              '<div class="countdown rise" style="--i:0" role="timer"></div>' +
              (when ? '<p class="stage__when rise" style="--i:1">' + when + "</p>" : "") +
              (place
                ? '<a class="stage__where rise" style="--i:2" href="' + esc(mapLink) + '" target="_blank" rel="noopener noreferrer">' +
                    '<span class="stage__place">' +
                      (t.venue ? '<span class="stage__venue">' + esc(t.venue) + "</span>" : "") +
                      (t.address ? '<span class="stage__address">' + esc(t.address) + "</span>" : "") +
                    "</span>" +
                    '<span class="stage__go" aria-hidden="true">' + NAV_ICON + "</span>" +
                    '<span class="visually-hidden"> (directions in Google Maps, opens in a new tab)</span>' +
                  "</a>"
                : "") +
            "</div>" +
            '<button type="button" class="scroll-cue rise" style="--i:3" aria-label="Read about the tournament">' +
              '<span class="scroll-cue__ball" aria-hidden="true"></span>' +
            "</button>" +
          "</section>" +

          '<div class="home-more" id="home-more">' +
            '<section class="info-card" data-reveal aria-labelledby="about-title">' +
              '<h2 class="info-card__title" id="about-title">About the tournament</h2>' +
              "<p>" + esc(ABOUT) + "</p>" +
              '<p class="motto"><span class="visually-hidden">Motto: </span>' +
                motto.map(function (word) { return '<span class="motto__word">' + esc(word) + "</span>"; }).join("") +
              "</p>" +
            "</section>" +
            '<section class="info-card" data-reveal aria-labelledby="baps-title">' +
              '<img class="info-card__logo" src="' + esc(BAPS_LOGO) + '" alt="BAPS Charities" loading="lazy">' +
              '<h2 class="info-card__title" id="baps-title">BAPS Charities</h2>' +
              BAPS.map(function (text) { return "<p>" + text + "</p>"; }).join("") +
            "</section>" +
          "</div>" +
        "</div>";

      stopPrevious = wire(root.querySelector(".home"), t, calm);
    },
  };

  /* --------------------------------------------------------------------------
     Everything that moves. Returns a function that undoes it all.
     -------------------------------------------------------------------------- */
  function wire(home, t, calm) {
    var cleanups = [];
    var stopped = false;
    function on(target, type, fn, opts) {
      target.addEventListener(type, fn, opts);
      cleanups.push(function () { target.removeEventListener(type, fn, opts); });
    }
    function stop() {
      if (stopped) return;
      stopped = true;
      cleanups.forEach(function (fn) { fn(); });
      document.documentElement.classList.remove("is-home");
      if (stopPrevious === stop) stopPrevious = null;
    }
    // The router swaps the page out on hashchange; let go of everything then.
    on(window, "hashchange", function () { if (!home.isConnected) stop(); });

    // Lets the top bar and tab bar turn to glass over the stage.
    document.documentElement.classList.add("is-home");

    // Start the entrance once the loading screen begins to clear.
    (Cup.ready || Promise.resolve()).then(function () {
      if (!stopped) home.classList.add("is-on");
    });

    var bg = home.querySelector(".home-bg");
    var stage = home.querySelector(".stage");
    var more = home.querySelector(".home-more");
    var cue = home.querySelector(".scroll-cue");

    /* ---------- the cards under the stage ---------- */
    var logo = home.querySelector(".info-card__logo");
    if (logo) on(logo, "error", function () { logo.remove(); });

    on(cue, "click", function () {
      more.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    });
    var crest = home.querySelector(".crest");
    var tilt = home.querySelector(".crest__tilt");
    var toss = home.querySelector(".crest__toss");

    /* ---------- countdown ---------- */
    var box = home.querySelector(".countdown");
    var day = tournamentDay(t);
    var mode = "";
    var cells = null;

    function showCountdown(now) {
      var left = Math.max(0, Math.floor((day.start - now) / 1000));
      var values = [Math.floor(left / 86400), Math.floor((left % 86400) / 3600), Math.floor((left % 3600) / 60), left % 60];
      if (mode !== "before") {
        mode = "before";
        box.innerHTML =
          '<p class="countdown__label">First ball in</p>' +
          '<div class="countdown__tiles">' +
            ["days", "hrs", "min", "sec"].map(function (unit) {
              return '<span class="tile"><b>00</b><small>' + unit + "</small></span>";
            }).join("") +
          "</div>";
        cells = box.querySelectorAll(".tile b");
      }
      values.forEach(function (value, i) {
        var text = pad(value);
        if (cells[i].textContent === text) return;
        cells[i].textContent = text;
        if (!calm) {
          cells[i].classList.remove("is-tick");
          void cells[i].offsetWidth;
          cells[i].classList.add("is-tick");
        }
      });
      box.setAttribute("aria-label",
        "First ball in " + values[0] + " days, " + values[1] + " hours and " + values[2] + " minutes");
    }

    function update() {
      if (!day) {
        box.hidden = true;
        return;
      }
      var now = Date.now();
      if (now < day.start) return showCountdown(now);
      var next = now < day.end ? "live" : "after";
      if (mode === next) return;
      mode = next;
      box.removeAttribute("aria-label");
      // After the day: show nothing here (owner's request, Dec 2026).
      box.hidden = next === "after";
      box.innerHTML = next === "live" ? '<p class="live-pill">Live now</p>' : "";
    }

    update();
    var timer = setInterval(update, 1000);
    cleanups.push(function () { clearInterval(timer); });

    /* ---------- the crest: tap to toss, drag to tilt ---------- */
    var press = null;
    function setTilt(rx, ry) {
      tilt.style.setProperty("--rx", rx.toFixed(2) + "deg");
      tilt.style.setProperty("--ry", ry.toFixed(2) + "deg");
    }
    function tossAgain() {
      if (calm) return;
      toss.classList.remove("is-tossed", "is-entering");
      void toss.offsetWidth; // restart the animation
      toss.classList.add("is-tossed");
    }
    on(crest, "pointerdown", function (event) {
      press = { x: event.clientX, y: event.clientY, time: Date.now(), moved: false, id: event.pointerId };
      tilt.classList.add("is-held");
    });
    on(crest, "pointermove", function (event) {
      if (calm) return;
      if (press && press.id === event.pointerId) {
        var dx = event.clientX - press.x;
        var dy = event.clientY - press.y;
        if (Math.abs(dx) > 6 || Math.abs(dy) > 6) press.moved = true;
        setTilt(Math.max(-16, Math.min(16, -dy * 0.25)), Math.max(-28, Math.min(28, dx * 0.3)));
      } else if (event.pointerType === "mouse") {
        var rect = crest.getBoundingClientRect();
        setTilt(-((event.clientY - rect.top) / rect.height - 0.5) * 14, ((event.clientX - rect.left) / rect.width - 0.5) * 18);
      }
    });
    function release(event) {
      var wasTap = press && press.id === event.pointerId && !press.moved && Date.now() - press.time < 450;
      press = null;
      tilt.classList.remove("is-held");
      setTilt(0, 0);
      return wasTap;
    }
    on(crest, "pointerup", function (event) { if (release(event)) tossAgain(); });
    on(crest, "pointercancel", release);
    on(crest, "pointerleave", function (event) { if (event.pointerType === "mouse") release(event); });
    on(crest, "keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        tossAgain();
      }
    });

    if (calm) return stop;

    /* ---------- scroll: cards rise in, the stage eases back ---------- */
    var cards = home.querySelectorAll("[data-reveal]");
    if ("IntersectionObserver" in window) {
      var seen = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          seen.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
      cards.forEach(function (card) { seen.observe(card); });
      cleanups.push(function () { seen.disconnect(); });
    } else {
      cards.forEach(function (card) { card.classList.add("is-in"); });
    }

    var scrollQueued = false;
    function onScroll() {
      if (scrollQueued) return;
      scrollQueued = true;
      requestAnimationFrame(function () {
        scrollQueued = false;
        if (!home.isConnected) return stop();
        var y = window.scrollY || window.pageYOffset || 0;
        var p = Math.max(0, Math.min(1, y / Math.max(1, stage.offsetHeight)));
        home.style.setProperty("--p", p.toFixed(3));
        cue.classList.toggle("is-gone", y > 40);
      });
    }
    on(window, "scroll", onScroll, { passive: true });
    onScroll();

    /* ---------- tap the background: a pitch mark ripples out ---------- */
    on(home, "pointerdown", function (event) {
      if (event.target.closest(".crest, a, button, .home-more")) return;
      if (bg.querySelectorAll(".pitch-mark").length > 6) return;
      var mark = document.createElement("span");
      mark.className = "pitch-mark";
      mark.style.left = event.clientX + "px";
      mark.style.top = event.clientY + "px";
      bg.appendChild(mark);
      setTimeout(function () { mark.remove(); }, 1000);
    });

    /* ---------- mouse: the layers shift a little, for depth ---------- */
    var queued = false;
    var mx = 0;
    var my = 0;
    on(window, "pointermove", function (event) {
      if (event.pointerType !== "mouse") return;
      mx = (event.clientX / window.innerWidth - 0.5) * 2;
      my = (event.clientY / window.innerHeight - 0.5) * 2;
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () {
        queued = false;
        if (!home.isConnected) return stop();
        home.style.setProperty("--mx", mx.toFixed(3));
        home.style.setProperty("--my", my.toFixed(3));
      });
    }, { passive: true });

    return stop;
  }
})();
