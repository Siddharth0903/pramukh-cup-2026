/* ==========================================================================
   rules.js - the Rules page, under More. The wording lives in data/rules.js.

   Back on the site, restyled (owner's request, Dec 2026): a search box that
   narrows every section to the rules containing the words typed (and marks
   them), a row of links to each section, then one card per section that
   opens and closes, numbered, with an icon and its number of rules.
   "Open all" opens every card. A small key explains the three coloured
   marks used in the wording (runs given, runs taken away, in the batting
   side's favour).
   ========================================================================== */
(function () {
  "use strict";

  var Cup = window.Cup;
  if (!Cup || !Cup.data) return;
  var esc = Cup.esc;

  var ICONS = {
    conduct: '<path d="M12 3.5 5 6v5.5c0 4.2 3 7.6 7 9 4-1.4 7-4.8 7-9V6z"></path><path d="m9 12 2.2 2.2L15.5 10"></path>',
    match: '<path d="M8 6.5V20M12 6.5V20M16 6.5V20M7 5h4.5M12.5 5H17"></path>',
    scoring: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"></rect><path d="M8 10v4M6 12h4M14 10.5h4M14 13.5h4"></path>',
    bowling: '<circle cx="12" cy="12" r="8"></circle><path d="M8.6 5c2 4.4 2 9.6 0 14M15.4 5c-2 4.4-2 9.6 0 14"></path>',
    batting: '<path d="m13.4 7.4 3.2 3.2-8.4 8.4a2.26 2.26 0 0 1-3.2-3.2z"></path><path d="m15 9 4.5-4.5"></path><circle cx="18" cy="17.5" r="1.8"></circle>',
    fielding: '<circle cx="12" cy="12" r="8"></circle><circle cx="12" cy="12" r="4.2"></circle><circle cx="12" cy="12" r="0.9"></circle>',
    special: '<path d="m12 4 2.4 5 5.4.6-4 3.7 1.1 5.3L12 16l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z"></path>',
  };

  function iconFor(title) {
    var t = String(title).toLowerCase();
    var key = /conduct/.test(t) ? "conduct"
      : /scor/.test(t) ? "scoring"
      : /bowl/.test(t) ? "bowling"
      : /bat/.test(t) ? "batting"
      : /field/.test(t) ? "fielding"
      : /match/.test(t) ? "match"
      : "special";
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[key] + "</svg>";
  }

  function slug(text, index) {
    return "rule-" + (String(text).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || index);
  }

  /* Mark every match of "query" inside "root" (text only, never markup). */
  function mark(root, query) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      var text = node.nodeValue;
      var lower = text.toLowerCase();
      var at = lower.indexOf(query);
      if (at === -1) return;
      var frag = document.createDocumentFragment();
      var from = 0;
      while (at !== -1) {
        frag.appendChild(document.createTextNode(text.slice(from, at)));
        var m = document.createElement("mark");
        m.textContent = text.slice(at, at + query.length);
        frag.appendChild(m);
        from = at + query.length;
        at = lower.indexOf(query, from);
      }
      frag.appendChild(document.createTextNode(text.slice(from)));
      node.parentNode.replaceChild(frag, node);
    });
  }

  Cup.pages.rules = {
    render: function (root) {
      var sections = window.CUP_RULES || [];
      if (!sections.length) {
        root.innerHTML = '<div class="page-head"><h1>Rules</h1></div><p class="panel empty">The rules will be published soon.</p>';
        return;
      }

      var ids = sections.map(function (section, i) { return slug(section.title, i); });

      root.innerHTML =
        '<div class="page-head"><h1>Rules</h1></div>' +
        '<div class="rules-tools">' +
          '<div class="field field--search">' +
            '<label class="visually-hidden" for="rules-search">Search the rules</label>' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"></circle><path d="m16 16 4.5 4.5"></path></svg>' +
            '<input type="search" id="rules-search" placeholder="Search the rules" autocomplete="off">' +
          "</div>" +
          '<button type="button" class="button rules-all" id="rules-all" aria-pressed="false">Open all</button>' +
        "</div>" +
        '<nav class="rules-jump" aria-label="Sections">' +
          sections.map(function (section, i) {
            return '<a href="#rules" data-jump="' + ids[i] + '">' + esc(section.title.replace(/\s*rules?$/i, "").replace(/\s*guidelines?$/i, "")) + "</a>";
          }).join("") +
        "</nav>" +
        '<p class="rules-key" aria-label="Key">' +
          '<span><span class="score">+2</span> runs given</span>' +
          '<span><span class="penalty">-5</span> runs taken away</span>' +
          '<span><span class="go">Free hit</span> batting side\u2019s favour</span>' +
        "</p>" +
        '<p class="visually-hidden" role="status" id="rules-status"></p>' +
        '<div class="rules-list">' +
          sections.map(function (section, i) {
            return (
              '<details class="rule-card" id="' + ids[i] + '">' +
                "<summary>" +
                  '<span class="rule-card__icon">' + iconFor(section.title) + "</span>" +
                  '<span class="rule-card__title"><span class="rule-card__num">' + (i < 9 ? "0" : "") + (i + 1) + "</span>" + esc(section.title) + "</span>" +
                  '<span class="rule-card__count"></span>' +
                  '<span class="rule-card__chev" aria-hidden="true"></span>' +
                "</summary>" +
                '<div class="rules__body"></div>' +
              "</details>"
            );
          }).join("") +
        "</div>" +
        '<p class="panel empty rules-none" id="rules-none" hidden>No rule mentions that. Try another word, such as \u201cno ball\u201d or \u201cwicket\u201d.</p>';

      var cards = Array.prototype.slice.call(root.querySelectorAll(".rule-card"));
      var search = root.querySelector("#rules-search");
      var allButton = root.querySelector("#rules-all");
      var none = root.querySelector("#rules-none");
      var statusLine = root.querySelector("#rules-status");
      var jump = root.querySelector(".rules-jump");

      function count(body) {
        return body.querySelectorAll(":scope > ol > li").length;
      }

      function fill(card, i) {
        var body = card.querySelector(".rules__body");
        body.innerHTML = sections[i].html; // the site's own wording (data/rules.js)
        return body;
      }

      cards.forEach(function (card, i) {
        var n = count(fill(card, i));
        card.querySelector(".rule-card__count").textContent = n ? Cup.plural(n, "rule") : "";
      });

      function syncAll() {
        var open = cards.filter(function (c) { return !c.hidden; }).every(function (c) { return c.open; });
        allButton.textContent = open ? "Close all" : "Open all";
        allButton.setAttribute("aria-pressed", String(open));
      }

      function filter() {
        var query = search.value.trim().toLowerCase();
        var hits = 0;
        cards.forEach(function (card, i) {
          var body = fill(card, i);
          var countBox = card.querySelector(".rule-card__count");
          if (!query) {
            card.hidden = false;
            card.classList.remove("is-hit");
            var n = count(body);
            countBox.textContent = n ? Cup.plural(n, "rule") : "";
            return;
          }
          var found = 0;
          body.querySelectorAll(":scope > ol > li").forEach(function (li) {
            var hit = li.textContent.toLowerCase().indexOf(query) !== -1;
            li.hidden = !hit;
            if (hit) found++;
          });
          var titleHit = sections[i].title.toLowerCase().indexOf(query) !== -1;
          if (titleHit && !found) {
            body.querySelectorAll(":scope > ol > li").forEach(function (li) { li.hidden = false; found++; });
          }
          card.hidden = !found;
          card.open = !!found;
          card.classList.toggle("is-hit", !!found);
          countBox.textContent = found ? Cup.plural(found, "rule") : "";
          if (found) mark(body, query);
          hits += found;
        });
        none.hidden = !query || hits > 0;
        jump.hidden = !!query;
        statusLine.textContent = query ? (hits ? Cup.plural(hits, "rule") + " found" : "No rules found") : "";
        syncAll();
      }

      search.addEventListener("input", filter);

      allButton.addEventListener("click", function () {
        var open = allButton.getAttribute("aria-pressed") !== "true";
        cards.forEach(function (card) { if (!card.hidden) card.open = open; });
        syncAll();
      });

      cards.forEach(function (card) { card.addEventListener("toggle", syncAll); });

      jump.addEventListener("click", function (event) {
        var link = event.target.closest("[data-jump]");
        if (!link) return;
        event.preventDefault(); // stay on #rules
        var card = root.querySelector("#" + link.getAttribute("data-jump"));
        if (!card) return;
        card.open = true;
        var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
        card.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
        card.querySelector("summary").focus({ preventScroll: true });
      });
    },
  };
})();
