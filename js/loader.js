/* ==========================================================================
   loader.js - the loading screen: the 3D cricket ball (js/ball.js) bounces
   and spins while the crest and fonts load, a thin red line fills, then the
   ball flies at the viewer and the screen clears.

   The screen itself is in index.html (#loader) so it shows at once.
   Cup.ready resolves the moment it starts to clear; Home waits for it
   before starting its own entrance.
   - First visit in a browser session: shown for at least 1.4 seconds.
   - Later loads in the same session: only as long as loading takes.
   - Reduced motion: no loading screen at all.
   - Never longer than 5 seconds. If this script never runs, a CSS timer in
     site.css clears the screen after 6 seconds anyway.
   ========================================================================== */
(function () {
  "use strict";

  var Cup = window.Cup;
  if (!Cup) return;

  var screen = document.getElementById("loader");
  var resolveReady;
  Cup.ready = new Promise(function (resolve) { resolveReady = resolve; });
  if (!screen) {
    resolveReady();
    return;
  }

  var calm = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  var seen = false;
  try {
    seen = sessionStorage.getItem("cup-loaded") === "1";
    sessionStorage.setItem("cup-loaded", "1");
  } catch (error) {
    seen = false;
  }

  if (calm) return finish(true);

  var canvas = screen.querySelector("canvas");
  var ball = Cup.ball && canvas ? Cup.ball.mount(canvas, { idle: [-7, 0.8, 0.35] }) : null;
  if (!ball) screen.classList.add("loader--plain"); // a flat red ball in CSS instead

  var bar = screen.querySelector(".loader__bar span");

  function imageReady(src) {
    return new Promise(function (resolve) {
      var image = new Image();
      image.onload = image.onerror = function () { resolve(); };
      image.src = src;
    });
  }

  var tasks = [
    imageReady("img/logo.png"),
    document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(),
    new Promise(function (resolve) {
      if (document.readyState === "complete") resolve();
      else window.addEventListener("load", resolve, { once: true });
    }),
  ];
  var done = 0;
  tasks.forEach(function (task) {
    task.then(step, step);
  });
  function step() {
    done += 1;
    if (bar) bar.style.transform = "scaleX(" + done / tasks.length + ")";
  }

  var started = performance.now();
  var minimum = seen ? 0 : 1400;
  var allLoaded = Promise.all(tasks.map(function (task) { return task.catch(function () {}); }));
  var tooLong = new Promise(function (resolve) { setTimeout(resolve, 5000); });

  Promise.race([allLoaded, tooLong]).then(function () {
    if (bar) bar.style.transform = "scaleX(1)";
    var wait = Math.max(0, minimum - (performance.now() - started));
    setTimeout(function () { finish(false); }, wait + 200);
  });

  function finish(instant) {
    resolveReady();
    if (instant) {
      screen.remove();
      return;
    }
    if (ball) ball.spin(-9, 1.5);
    screen.classList.add("is-leaving");
    setTimeout(function () {
      if (ball) ball.destroy();
      screen.remove();
    }, 900);
  }
})();
