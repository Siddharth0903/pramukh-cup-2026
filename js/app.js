/* ==========================================================================
   app.js - picks the page from the address and keeps the menus in step.

   Addresses:  (none) or #home   #schedule   #teams   #team-3   #standings
               #heroes   #rules
   Heroes and Rules sit under "More" (owner's request, Dec 2026): a
   small menu on desktop, a sheet from the bottom on phones. Any other
   address leaves the page as it is (Home on first load).
   To add a page: create js/<name>.js that sets Cup.pages.<name>, add its
   <script> line to index.html before app.js, add the name to PAGES below
   and add a link with data-nav="<name>" in index.html.

   When match day updates arrive (js/live.js), the open page is drawn again
   in place (Cup.refresh), keeping the scroll position. A page with its own
   onData() handles that itself; Home and Rules do not show results and are
   left alone.
   ========================================================================== */
(function () {
  "use strict";

  var Cup = window.Cup;
  var main = document.getElementById("main");

  if (!Cup || !Cup.data) {
    main.innerHTML =
      '<p class="notice notice--error">The tournament data could not be loaded. ' +
      "Check data/tournament.js for a missing comma, quote or bracket.</p>";
    return;
  }

  var PAGES = ["home", "schedule", "teams", "standings", "heroes", "rules"];
  var STATIC = ["home", "rules"]; // pages that show no results
  var current = null;

  function route() {
    var name = "";
    try {
      name = decodeURIComponent(location.hash.replace(/^#/, "")).toLowerCase();
    } catch (error) {
      name = "";
    }
    if (!name) return { page: "home" };
    var team = name.match(/^team-(\d+)$/);
    if (team) return { page: "teams", param: Number(team[1]) };
    if (PAGES.indexOf(name) !== -1) return { page: name };
    return null; // not a page (for example the "skip to content" link)
  }

  function markNav(page) {
    document.querySelectorAll("[data-nav]").forEach(function (link) {
      if (link.getAttribute("data-nav") === page) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    document.querySelectorAll("[data-nav-group]").forEach(function (button) {
      var inGroup = button.getAttribute("data-nav-group").split(" ").indexOf(page) !== -1;
      button.classList.toggle("is-active", inGroup);
    });
  }

  function draw(next) {
    var page = Cup.pages[next.page] || Cup.pages.home;
    main.setAttribute("data-page", next.page);
    try {
      page.render(main, next.param);
    } catch (error) {
      main.innerHTML = '<p class="notice notice--error">This page could not be shown. Reload to try again.</p>';
      if (window.console) console.error(error);
    }
  }

  function show() {
    var next = route();
    if (!next) {
      if (current) return;
      next = { page: "home" };
    }
    var firstLoad = current === null;

    closeMenu();
    document.querySelectorAll("dialog[open]").forEach(function (dialog) { dialog.close(); });

    draw(next);
    markNav(next.page);
    current = next;

    if (!firstLoad) {
      window.scrollTo(0, 0);
      main.focus({ preventScroll: true });
    }
  }

  /* ----------------------- saved results arrived ----------------------- */
  var waiting = false;

  Cup.refresh = function () {
    if (!current || STATIC.indexOf(current.page) !== -1) return;
    var page = Cup.pages[current.page];
    if (page && typeof page.onData === "function") {
      page.onData();
      return;
    }
    // Someone typing in a search box: wait until they leave it.
    var active = document.activeElement;
    if (active && main.contains(active) && /^(INPUT|SELECT|TEXTAREA)$/.test(active.tagName)) {
      if (!waiting) {
        waiting = true;
        active.addEventListener("blur", function () {
          waiting = false;
          Cup.refresh();
        }, { once: true });
      }
      return;
    }
    var y = window.scrollY;
    Cup.quietDraw = true; // pages skip their entrance motion for this redraw
    draw(current);
    Cup.quietDraw = false;
    window.scrollTo(0, y);
    // An open match pop-up shows the new score too.
    var dialog = document.getElementById("match-dialog");
    if (dialog && dialog.open && dialog.getAttribute("data-match") && Cup.fixtures) {
      Cup.fixtures.open(Number(dialog.getAttribute("data-match")));
    }
  };

  /* ----------------------- "More" on desktop: a small menu ----------------------- */
  var moreButton = document.getElementById("more-button");
  var moreMenu = document.getElementById("more-menu");

  function closeMenu() {
    if (!moreMenu || moreMenu.hidden) return;
    moreMenu.hidden = true;
    moreButton.setAttribute("aria-expanded", "false");
  }

  if (moreButton && moreMenu) {
    moreButton.addEventListener("click", function () {
      var open = moreMenu.hidden;
      moreMenu.hidden = !open;
      moreButton.setAttribute("aria-expanded", String(open));
      if (open) {
        var first = moreMenu.querySelector("a");
        if (first) first.focus();
      }
    });
    document.addEventListener("click", function (event) {
      if (!event.target.closest(".nav__more")) closeMenu();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !moreMenu.hidden) {
        closeMenu();
        moreButton.focus();
      }
    });
    moreMenu.addEventListener("keydown", function (event) {
      var step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
      if (!step) return;
      event.preventDefault();
      var links = Array.prototype.slice.call(moreMenu.querySelectorAll("a"));
      var at = links.indexOf(document.activeElement);
      links[(at + step + links.length) % links.length].focus();
    });
    moreMenu.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMenu();
    });
  }

  /* ----------------------- "More" on phones: a bottom sheet ----------------------- */
  var moreTab = document.getElementById("more-tab");
  var moreSheet = document.getElementById("more-sheet");

  if (moreTab && moreSheet) {
    Cup.wireDialog(moreSheet);
    moreTab.addEventListener("click", function () { Cup.openDialog(moreSheet); });
    moreSheet.addEventListener("click", function (event) {
      if (event.target.closest("a")) moreSheet.close();
    });
  }

  var matchDialog = document.getElementById("match-dialog");
  if (matchDialog) Cup.wireDialog(matchDialog);

  window.addEventListener("hashchange", show);
  show();
})();
