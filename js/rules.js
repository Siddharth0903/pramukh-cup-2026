/* ==========================================================================
   rules.js - the Rules page. The wording lives in data/rules.js.
   ========================================================================== */
(function () {
  "use strict";

  var Cup = window.Cup;
  if (!Cup || !Cup.data) return;

  Cup.pages.rules = {
    render: function (root) {
      var sections = window.CUP_RULES || [];
      root.innerHTML =
        '<div class="page-head">' +
          "<h1>Rules</h1>" +
        "</div>" +
        (sections.length
          ? '<div class="panel rules">' +
              sections
                .map(function (section) {
                  return (
                    "<details>" +
                      "<summary>" + Cup.esc(section.title) + "</summary>" +
                      '<div class="rules__body">' + section.html + "</div>" +
                    "</details>"
                  );
                })
                .join("") +
            "</div>"
          : '<p class="panel empty">The rules will be published soon.</p>');
    },
  };
})();
