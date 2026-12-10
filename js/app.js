/* Start screen and opening the practice. The start screen is always the same. */
(function () {
  function requestFullScreen() {
    var root = document.documentElement;
    var ask = root.requestFullscreen || root.webkitRequestFullscreen;
    if (!ask) return;
    var pending = ask.call(root);
    if (pending && pending.catch) pending.catch(function () {});
  }

  function showStorageError() {
    var app = document.getElementById("app");
    app.innerHTML = "";
    var screen = document.createElement("main");
    screen.className = "screen narrow";
    var title = document.createElement("h1");
    title.textContent = "Please open the start program";
    var note = document.createElement("p");
    note.className = "sub";
    note.textContent = "This browser cannot save practice on this page. On Windows, double-click start-windows. On a Mac, double-click start-mac. Then leave that window open.";
    screen.appendChild(title);
    screen.appendChild(note);
    app.appendChild(screen);
  }

  function showStart() {
    var app = document.getElementById("app");
    app.innerHTML = "";
    var screen = document.createElement("main");
    screen.className = "screen";
    var title = document.createElement("h1");
    title.textContent = "Hello, James";
    var sub = document.createElement("p");
    sub.className = "sub";
    sub.textContent = "Let's practice.";
    var actions = document.createElement("div");
    actions.className = "start-actions";
    var starting = false;
    JamesRegistry.all().forEach(function (mod) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "start-btn";
      button.textContent = mod.buttonLabel;
      button.addEventListener("click", function () {
        if (starting) return;
        starting = true;
        JamesAudio.unlock();
        requestFullScreen();
        JamesEngine.start(mod.id).catch(function () {
          starting = false;
          showStorageError();
        });
      });
      actions.appendChild(button);
    });
    var parent = document.createElement("button");
    parent.type = "button";
    parent.className = "parent-link";
    parent.textContent = "Parent";
    parent.addEventListener("click", function () {
      JamesParent.showLogin();
    });
    screen.appendChild(title);
    screen.appendChild(sub);
    screen.appendChild(actions);
    screen.appendChild(parent);
    app.appendChild(screen);
    JamesDB.listProfiles().then(function (profiles) {
      if (!profiles || profiles.length < 2 || !document.body.contains(screen)) return;
      var current = null;
      profiles.forEach(function (profile) { if (profile.active) current = profile; });
      if (!current) return;
      var name = document.createElement("p");
      name.className = "progress-name";
      name.id = "progress-name";
      name.textContent = current.name;
      screen.insertBefore(name, parent);
    }).catch(function () {});
  }

  function start() {
    if (!window.indexedDB) {
      showStorageError();
      return;
    }
    JamesDB.open().then(function () {
      return JamesImages.load();
    }).then(function () {
      showStart();
    }).catch(function () {
      showStorageError();
    });
    if ("serviceWorker" in navigator && location.protocol !== "file:") {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    }
  }

  window.JamesApp = {
    start: start,
    showStart: showStart
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
