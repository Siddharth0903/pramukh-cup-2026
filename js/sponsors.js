/* ==========================================================================
   sponsors.js - the Sponsors page.
   Content comes from "sponsors" in data/tournament.js.
   ========================================================================== */
(function () {
  "use strict";

  var Cup = window.Cup;
  if (!Cup || !Cup.data) return;
  var esc = Cup.esc;

  Cup.pages.sponsors = {
    render: function (root) {
      var sponsors = Cup.data.sponsors || [];
      root.innerHTML =
        '<div class="page-head">' +
          "<h1>Sponsors</h1>" +
        "</div>" +
        (sponsors.length
          ? '<ul class="sponsor-grid">' +
              sponsors
                .map(function (sponsor, index) {
                  var name = sponsor.name || "Sponsor " + (index + 1);
                  return (
                    '<li class="sponsor">' +
                      '<img src="' + esc(sponsor.image) + '" alt="' + esc(name) + '" loading="lazy" ' +
                        'data-fallback="text" data-label="' + esc(name) + ' banner could not be loaded">' +
                    "</li>"
                  );
                })
                .join("") +
            "</ul>"
          : '<p class="panel empty">Sponsors will be announced soon.</p>');
    },
  };
})();
