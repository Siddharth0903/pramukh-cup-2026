/* Pramukh Cup: the only Firebase calls the sites need, bundled from the
   official Firebase JS SDK (Apache License 2.0). Built with:
     npm install && npm run build   (see package.json)
   window.CupFirebase.listen(config, "collection/doc", next, fail) calls
   next(data or null, { fromCache }) for the document now and after every
   change, and returns a function that stops listening. */
import { initializeApp } from "firebase/app";
import { initializeFirestore, doc, onSnapshot } from "firebase/firestore";

var stores = {};

function store(config) {
  var name = "cup-" + config.projectId;
  if (!stores[name]) {
    var app = initializeApp({ apiKey: config.apiKey, projectId: config.projectId, appId: config.appId }, name);
    stores[name] = initializeFirestore(app, {});
  }
  return stores[name];
}

window.CupFirebase = {
  sdk: "13.5.1",
  listen: function (config, path, next, fail) {
    var parts = String(path).split("/");
    return onSnapshot(
      doc(store(config), parts[0], parts[1]),
      { includeMetadataChanges: true },
      function (snap) { next(snap.exists() ? snap.data() : null, { fromCache: snap.metadata.fromCache }); },
      function (error) { if (fail) fail(error); }
    );
  },
};
