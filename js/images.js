/* Built-in photo keys. Files live in images/<key>.jpg. Parents can override them. */
(function () {
  var KEYS = [
    "dog", "cat", "horse", "bird", "fish", "cow", "duck", "rabbit", "sheep", "frog",
    "big-dog", "small-dog",
    "apple", "banana", "orange", "bread", "cake", "cookie", "egg", "milk", "grapes",
    "red-apple", "green-apple",
    "car", "bus", "bicycle", "red-car", "blue-car", "red-bus",
    "cup", "spoon", "plate", "chair", "clock", "book", "pencil",
    "hat", "shoe", "shirt", "red-cup", "blue-cup", "big-cup", "small-cup",
    "red-hat", "blue-hat", "red-shoe", "blue-shoe",
    "flower", "tree", "house",
    "ball", "red-ball", "blue-ball", "green-ball", "yellow-ball", "big-ball", "small-ball",
    "running", "eating", "sleeping", "jumping", "sitting", "walking",
    "drinking", "reading", "swimming", "washing",
    "waving", "clapping", "cooking", "brushing", "kicking", "climbing", "writing", "hugging",
    "hot-cup", "cold-cup",
    "open-door", "closed-door", "open-book", "closed-book",
    "white-cat", "black-cat", "white-dog", "black-dog"
  ];

  var urls = {};
  var extraNames = {};

  function pretty(key) {
    if (extraNames[key]) return extraNames[key];
    return String(key).replace(/-/g, " ");
  }

  function src(key) {
    if (urls[key]) return urls[key];
    return "images/" + key + ".jpg";
  }

  function remember(record) {
    if (urls[record.key]) URL.revokeObjectURL(urls[record.key]);
    urls[record.key] = URL.createObjectURL(record.blob);
    if (record.name) extraNames[record.key] = record.name;
  }

  function forget(key) {
    if (urls[key]) URL.revokeObjectURL(urls[key]);
    delete urls[key];
    delete extraNames[key];
  }

  function resetUrls() {
    Object.keys(urls).forEach(function (key) {
      URL.revokeObjectURL(urls[key]);
      delete urls[key];
    });
    extraNames = {};
  }

  function load() {
    resetUrls();
    return JamesDB.getAllImages().then(function (rows) {
      rows.forEach(remember);
      return rows;
    });
  }

  function list() {
    var items = KEYS.map(function (key) {
      return {
        key: key,
        name: pretty(key),
        src: src(key),
        builtin: true,
        replaced: !!urls[key]
      };
    });
    Object.keys(urls).forEach(function (key) {
      if (KEYS.indexOf(key) === -1) {
        items.push({
          key: key,
          name: pretty(key),
          src: src(key),
          builtin: false,
          replaced: false
        });
      }
    });
    return items;
  }

  window.JAMES_IMAGE_KEYS = KEYS;
  window.JamesImages = {
    keys: KEYS,
    src: src,
    name: pretty,
    load: load,
    remember: remember,
    forget: forget,
    list: list,
    isBuiltin: function (key) { return KEYS.indexOf(key) !== -1; }
  };
})();
