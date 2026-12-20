/* Stand-in for re2js, which the Firestore SDK uses only to run regex and
   LIKE filters of query pipelines in the browser. These sites never do, so
   the 150 KB library is left out; a pipeline regex would report an error. */
export var RE2JS = { compile: function () { throw new Error("Regex filters are not included in this build."); } };
