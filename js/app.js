/* ==========================================================================
   app.js - picks the page from the address and keeps the links in step.

   Addresses:  (none) or #home   #schedule   #teams   #team-3   #standings
   Rules and Sponsors are off the site for now (owner's request, Dec 2026),
   and with them the "More" menu. Any other address leaves the page as it
   is (Home on first load), so an old #rules link opens Home.
   To add a page: create js/<name>.js that sets Cup.pages.<name>, add its
   <script> line to index.html before app.js, add the name to PAGES below
   and add a link with data-nav="<name>" in index.html.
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

  var PAGES = ["home", "schedule", "teams", "standings"];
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
  }

  function show() {
    var next = route();
    if (!next) {
      if (current) return;
      next = { page: "home" };
    }
    var page = Cup.pages[next.page] || Cup.pages.home;
    var firstLoad = current === null;

    document.querySelectorAll("dialog[open]").forEach(function (dialog) { dialog.close(); });

    main.setAttribute("data-page", next.page);
    try {
      page.render(main, next.param);
    } catch (error) {
      main.innerHTML = '<p class="notice notice--error">This page could not be shown. Reload to try again.</p>';
      if (window.console) console.error(error);
    }
    markNav(next.page);
    current = next;

    if (!firstLoad) {
      window.scrollTo(0, 0);
      main.focus({ preventScroll: true });
    }
  }

  var matchDialog = document.getElementById("match-dialog");
  if (matchDialog) Cup.wireDialog(matchDialog);

  window.addEventListener("hashchange", show);
  show();
})();
