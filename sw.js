/* Caches the app shell and photos so a home-screen install works offline. */
var CACHE = "james-learning-v3";
var FILES = ["./", "./index.html", "./manifest.json", "./sw.js", "./css/app.css", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/apple-touch-icon.png", "./js/app.js", "./js/audio.js", "./js/db.js", "./js/engine.js", "./js/images.js", "./js/module1.js", "./js/module2.js", "./js/parent.js", "./js/prompt-rules.js", "./js/prompt-ui.js", "./js/questions-m1.js", "./js/questions-m2.js", "./js/registry.js", "./images/apple.jpg", "./images/ball.jpg", "./images/banana.jpg", "./images/bicycle.jpg", "./images/big-ball.jpg", "./images/big-cup.jpg", "./images/big-dog.jpg", "./images/bird.jpg", "./images/blue-ball.jpg", "./images/blue-car.jpg", "./images/blue-cup.jpg", "./images/blue-hat.jpg", "./images/blue-shoe.jpg", "./images/book.jpg", "./images/bread.jpg", "./images/bus.jpg", "./images/cake.jpg", "./images/car.jpg", "./images/cat.jpg", "./images/chair.jpg", "./images/clock.jpg", "./images/cookie.jpg", "./images/cow.jpg", "./images/credits.json", "./images/cup.jpg", "./images/dog.jpg", "./images/drinking.jpg", "./images/duck.jpg", "./images/eating.jpg", "./images/egg.jpg", "./images/fish.jpg", "./images/flower.jpg", "./images/frog.jpg", "./images/grapes.jpg", "./images/green-apple.jpg", "./images/green-ball.jpg", "./images/hat.jpg", "./images/horse.jpg", "./images/house.jpg", "./images/jumping.jpg", "./images/milk.jpg", "./images/orange.jpg", "./images/pencil.jpg", "./images/plate.jpg", "./images/rabbit.jpg", "./images/reading.jpg", "./images/red-apple.jpg", "./images/red-ball.jpg", "./images/red-bus.jpg", "./images/red-car.jpg", "./images/red-cup.jpg", "./images/red-hat.jpg", "./images/red-shoe.jpg", "./images/running.jpg", "./images/sheep.jpg", "./images/shirt.jpg", "./images/shoe.jpg", "./images/sitting.jpg", "./images/sleeping.jpg", "./images/small-ball.jpg", "./images/small-cup.jpg", "./images/small-dog.jpg", "./images/spoon.jpg", "./images/swimming.jpg", "./images/tree.jpg", "./images/walking.jpg", "./images/washing.jpg", "./images/yellow-ball.jpg"];

self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(CACHE).then(function (cache) {
    return cache.addAll(FILES);
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (key) { return key !== CACHE; }).map(function (key) {
      return caches.delete(key);
    }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (event) {
  var url = new URL(event.request.url);
  if (url.origin !== self.location.origin || event.request.method !== "GET") return;
  event.respondWith(caches.match(event.request).then(function (cached) {
    var fresh = fetch(event.request).then(function (response) {
      if (response && response.ok) {
        var copy = response.clone();
        caches.open(CACHE).then(function (cache) { cache.put(event.request, copy); });
      }
      return response;
    }).catch(function () { return cached; });
    return cached || fresh;
  }));
});
