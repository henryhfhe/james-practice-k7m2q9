/* Records stay on this device. The parent can save a progress file and load it on another device.
   Each progress is one bundle. Version 1 data is copied into the first progress. */
(function () {
  var DB_NAME = "james-learning";
  var DB_VERSION = 2;
  var LEGACY = ["settings", "modules", "trials", "images", "questions", "flags", "rewards"];
  var dbPromise = null;
  var active = null;
  var chain = Promise.resolve();

  function openDb() {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) {
        reject(new Error("no-indexeddb"));
        return;
      }
      var req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains("settings")) db.createObjectStore("settings");
        if (!db.objectStoreNames.contains("modules")) db.createObjectStore("modules", { keyPath: "id" });
        if (!db.objectStoreNames.contains("trials")) {
          var trials = db.createObjectStore("trials", { keyPath: "id", autoIncrement: true });
          trials.createIndex("moduleId", "moduleId", { unique: false });
        }
        if (!db.objectStoreNames.contains("images")) db.createObjectStore("images", { keyPath: "key" });
        if (!db.objectStoreNames.contains("questions")) db.createObjectStore("questions", { keyPath: "id" });
        if (!db.objectStoreNames.contains("flags")) db.createObjectStore("flags", { keyPath: "id" });
        if (!db.objectStoreNames.contains("rewards")) db.createObjectStore("rewards", { keyPath: "id", autoIncrement: true });
        if (!db.objectStoreNames.contains("profiles")) db.createObjectStore("profiles", { keyPath: "id" });
        if (!db.objectStoreNames.contains("bundles")) db.createObjectStore("bundles", { keyPath: "id" });
        if (!db.objectStoreNames.contains("meta")) db.createObjectStore("meta");
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error("idb")); };
    });
  }

  function withDb(fn) {
    if (!dbPromise) {
      dbPromise = openDb().then(function (db) {
        return ensureProfiles(db).then(function () { return db; });
      }).catch(function (err) {
        dbPromise = null;
        active = null;
        throw err;
      });
    }
    return dbPromise.then(fn);
  }

  function txDone(tx) {
    return new Promise(function (resolve, reject) {
      tx.oncomplete = function () { resolve(); };
      tx.onerror = function () { reject(tx.error || new Error("idb")); };
      tx.onabort = function () { reject(tx.error || new Error("aborted")); };
    });
  }

  function requestResult(req) {
    return new Promise(function (resolve, reject) {
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }

  function defaultPracticeSettings() {
    return { cue: false, tts: false, ttsRate: 0.7, sessionLength: 10, rewardCursor: 0 };
  }

  function clampSettings(settings) {
    var next = defaultPracticeSettings();
    if (settings) {
      next.cue = !!settings.cue;
      next.tts = !!settings.tts;
      if (typeof settings.ttsRate === "number") next.ttsRate = settings.ttsRate;
      if (typeof settings.sessionLength === "number") next.sessionLength = settings.sessionLength;
      if (typeof settings.rewardCursor === "number") next.rewardCursor = settings.rewardCursor;
    }
    if ([5, 10, 15, 20].indexOf(next.sessionLength) === -1) next.sessionLength = 10;
    if (next.ttsRate < 0.5) next.ttsRate = 0.5;
    if (next.ttsRate > 1) next.ttsRate = 1;
    return next;
  }

  function emptyProfile(id, name) {
    return {
      id: id,
      name: name,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      syncedUpdatedAt: null,
      settings: defaultPracticeSettings(),
      modules: {},
      trials: [],
      images: [],
      questions: [],
      flags: [],
      rewards: [],
      difficultyLifted: false
    };
  }

  function newId() {
    return "p-" + Date.now().toString(36) + "-" + Math.floor(Math.random() * 100000).toString(36);
  }

  function indexOf(profile) {
    return {
      id: profile.id,
      name: profile.name,
      updatedAt: profile.updatedAt,
      syncedUpdatedAt: profile.syncedUpdatedAt || null
    };
  }

  function readLegacy(db) {
    if (!db.objectStoreNames.contains("settings")) {
      return Promise.resolve(null);
    }
    var tx = db.transaction(LEGACY.filter(function (name) {
      return db.objectStoreNames.contains(name);
    }), "readonly");
    var out = {};
    var pending = [];
    function take(name, req) {
      pending.push(requestResult(req).then(function (value) { out[name] = value; }));
    }
    if (db.objectStoreNames.contains("settings")) take("settings", tx.objectStore("settings").get("main"));
    if (db.objectStoreNames.contains("modules")) take("modules", tx.objectStore("modules").getAll());
    if (db.objectStoreNames.contains("trials")) take("trials", tx.objectStore("trials").getAll());
    if (db.objectStoreNames.contains("images")) take("images", tx.objectStore("images").getAll());
    if (db.objectStoreNames.contains("questions")) take("questions", tx.objectStore("questions").getAll());
    if (db.objectStoreNames.contains("flags")) take("flags", tx.objectStore("flags").getAll());
    if (db.objectStoreNames.contains("rewards")) take("rewards", tx.objectStore("rewards").getAll());
    return Promise.all(pending).then(function () { return out; });
  }

  function legacyHasData(legacy) {
    if (!legacy) return false;
    if (legacy.settings && (legacy.settings.password || legacy.settings.cue || legacy.settings.tts || legacy.settings.rewardCursor)) return true;
    if (legacy.settings && legacy.settings.sessionLength && legacy.settings.sessionLength !== 10) return true;
    return ["modules", "trials", "images", "questions", "flags", "rewards"].some(function (name) {
      return legacy[name] && legacy[name].length;
    });
  }

  function profileFromLegacy(legacy) {
    var profile = emptyProfile("p-default", "James");
    var saved = legacy.settings || {};
    profile.settings = clampSettings(saved);
    (legacy.modules || []).forEach(function (row) {
      if (row && row.id) profile.modules[row.id] = row;
    });
    profile.trials = (legacy.trials || []).slice().sort(function (a, b) { return a.id - b.id; });
    profile.images = (legacy.images || []).slice();
    profile.questions = (legacy.questions || []).slice();
    profile.flags = (legacy.flags || []).slice();
    profile.rewards = (legacy.rewards || []).slice().sort(function (a, b) { return a.id - b.id; });
    profile.updatedAt = Date.now();
    return { profile: profile, password: saved.password || "" };
  }

  function putProfile(db, profile) {
    var tx = db.transaction(["profiles", "bundles"], "readwrite");
    tx.objectStore("bundles").put(profile);
    tx.objectStore("profiles").put(indexOf(profile));
    return txDone(tx);
  }

  function clearLegacy(db) {
    var names = LEGACY.filter(function (name) { return db.objectStoreNames.contains(name); });
    if (!names.length) return Promise.resolve();
    var tx = db.transaction(names, "readwrite");
    names.forEach(function (name) { tx.objectStore(name).clear(); });
    return txDone(tx);
  }

  function metaGet(db, key) {
    return requestResult(db.transaction("meta", "readonly").objectStore("meta").get(key));
  }

  function metaSet(db, key, value) {
    var tx = db.transaction("meta", "readwrite");
    tx.objectStore("meta").put(value, key);
    return txDone(tx);
  }

  function ensureProfiles(db) {
    return metaGet(db, "v1Migrated").then(function (migrated) {
      return requestResult(db.transaction("profiles", "readonly").objectStore("profiles").getAll()).then(function (rows) {
        rows = rows || [];
        if (rows.length) {
          return metaGet(db, "activeProfileId").then(function (activeId) {
            var id = activeId;
            var found = false;
            rows.forEach(function (row) { if (row.id === id) found = true; });
            if (!found) id = rows[0].id;
            return loadBundle(db, id);
          });
        }
        if (migrated) {
          var fresh = emptyProfile(newId(), "James");
          fresh.difficultyLifted = true;
          return putProfile(db, fresh).then(function () {
            return metaSet(db, "activeProfileId", fresh.id);
          }).then(function () {
            active = fresh;
          });
        }
        return readLegacy(db).then(function (legacy) {
          var made = legacyHasData(legacy) ? profileFromLegacy(legacy) : { profile: emptyProfile(newId(), "James"), password: "" };
          if (!legacyHasData(legacy)) made.profile.difficultyLifted = true;
          return putProfile(db, made.profile).then(function () {
            var jobs = [
              metaSet(db, "activeProfileId", made.profile.id),
              metaSet(db, "v1Migrated", true)
            ];
            if (made.password) jobs.push(metaSet(db, "password", made.password));
            return Promise.all(jobs);
          }).then(function () {
            return clearLegacy(db);
          }).then(function () {
            active = made.profile;
          });
        });
      });
    }).then(function () {
      return migrateStoredDifficulty(db);
    });
  }

  function loadBundle(db, id) {
    return requestResult(db.transaction("bundles", "readonly").objectStore("bundles").get(id)).then(function (bundle) {
      if (!bundle) return Promise.reject(new Error("missing-progress"));
      active = bundle;
      if (!active.modules) active.modules = {};
      if (!active.trials) active.trials = [];
      if (!active.images) active.images = [];
      if (!active.questions) active.questions = [];
      if (!active.flags) active.flags = [];
      if (!active.rewards) active.rewards = [];
      active.settings = clampSettings(active.settings);
      return metaSet(db, "activeProfileId", id);
    });
  }

  function enqueue(fn) {
    var job = chain.then(fn);
    chain = job.then(function () { return null; }, function () { return null; });
    return job;
  }

  function useDb(fn) {
    return enqueue(function () {
      return withDb(fn);
    });
  }

  function writeActive(db, touch) {
    if (touch) active.updatedAt = Date.now();
    return putProfile(db, active);
  }

  function defaultModule(id) {
    return { id: id, level: 3, locked: false, levelChosen: false, cursorByLevel: {}, prompts: {} };
  }

  function copyModule(row) {
    var base = defaultModule(row && row.id);
    if (!row) return base;
    base.id = row.id;
    base.level = row.level >= 1 && row.level <= 5 ? row.level : 3;
    base.locked = !!row.locked;
    base.levelChosen = !!row.levelChosen;
    base.cursorByLevel = JSON.parse(JSON.stringify(row.cursorByLevel || {}));
    base.prompts = JSON.parse(JSON.stringify(row.prompts || {}));
    return base;
  }

  /* Old progresses began at level 1. Lift that untouched default to level 3
     once. A locked level, a level the parent picked, or any level other than
     1 stays as it is. Practice records are not touched. */
  function liftDifficulty(profile) {
    if (!profile || profile.difficultyLifted) return false;
    var modules = profile.modules || {};
    Object.keys(modules).forEach(function (id) {
      var mod = modules[id];
      if (!mod || mod.locked || mod.levelChosen) return;
      if (Number(mod.level) === 1) mod.level = 3;
    });
    profile.difficultyLifted = true;
    return true;
  }

  function migrateStoredDifficulty(db) {
    return requestResult(db.transaction("bundles", "readonly").objectStore("bundles").getAll()).then(function (bundles) {
      var jobs = [];
      (bundles || []).forEach(function (bundle) {
        if (!liftDifficulty(bundle)) return;
        if (active && active.id === bundle.id) active = bundle;
        jobs.push(putProfile(db, bundle));
      });
      return Promise.all(jobs);
    });
  }

  function passwordValue(db) {
    return metaGet(db, "password").then(function (value) {
      return typeof value === "string" && value.length ? value : "parent123";
    });
  }

  function publicSettings(db) {
    return passwordValue(db).then(function (password) {
      var settings = clampSettings(active.settings);
      settings.password = password;
      return settings;
    });
  }

  function profileHasWork(profile) {
    if (!profile) return false;
    if (profile.trials && profile.trials.length) return true;
    if (profile.images && profile.images.length) return true;
    if (profile.questions && profile.questions.length) return true;
    if (profile.flags && profile.flags.some(function (flag) { return flag.hidden; })) return true;
    var settings = profile.settings || {};
    if (settings.cue || settings.tts || settings.rewardCursor) return true;
    if (settings.sessionLength && settings.sessionLength !== 10) return true;
    var ids = Object.keys(profile.modules || {});
    for (var i = 0; i < ids.length; i++) {
      var mod = profile.modules[ids[i]];
      if (!mod) continue;
      if (mod.level && mod.level !== 1) return true;
      if (mod.locked) return true;
      if (mod.prompts && Object.keys(mod.prompts).length) return true;
      if (mod.cursorByLevel && Object.keys(mod.cursorByLevel).length) return true;
    }
    return false;
  }

  function blobToData(blob) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        var text = String(reader.result || "");
        var comma = text.indexOf(",");
        resolve({ type: blob.type || "image/jpeg", data: comma >= 0 ? text.slice(comma + 1) : text });
      };
      reader.onerror = function () { reject(reader.error); };
      reader.readAsDataURL(blob);
    });
  }

  function dataToBlob(part) {
    var binary = atob(part.data || "");
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new Blob([bytes], { type: part.type || "image/jpeg" });
  }

  function serializeProfile(profile) {
    var images = (profile.images || []).map(function (image) {
      return blobToData(image.blob).then(function (part) {
        return { key: image.key, name: image.name || "", kind: image.kind || "", type: part.type, data: part.data };
      });
    });
    var rewards = (profile.rewards || []).map(function (reward) {
      return blobToData(reward.blob).then(function (part) {
        return { id: reward.id, name: reward.name || "", type: part.type, data: part.data };
      });
    });
    return Promise.all([Promise.all(images), Promise.all(rewards)]).then(function (parts) {
      return {
        format: "james-learning-progress",
        version: 2,
        id: profile.id,
        name: profile.name,
        updatedAt: profile.updatedAt,
        settings: clampSettings(profile.settings),
        modules: JSON.parse(JSON.stringify(profile.modules || {})),
        trials: JSON.parse(JSON.stringify(profile.trials || [])),
        questions: JSON.parse(JSON.stringify(profile.questions || [])),
        flags: JSON.parse(JSON.stringify(profile.flags || [])),
        images: parts[0],
        rewards: parts[1],
        difficultyLifted: !!profile.difficultyLifted
      };
    });
  }

  function profileFromFile(file) {
    var profile = emptyProfile(file.id || newId(), file.name || "James");
    profile.updatedAt = typeof file.updatedAt === "number" ? file.updatedAt : Date.now();
    profile.syncedUpdatedAt = profile.updatedAt;
    profile.settings = clampSettings(file.settings);
    profile.modules = file.modules || {};
    profile.trials = file.trials || [];
    profile.questions = file.questions || [];
    profile.flags = file.flags || [];
    profile.difficultyLifted = !!file.difficultyLifted;
    profile.images = (file.images || []).map(function (image) {
      return { key: image.key, name: image.name || "", kind: image.kind || "", blob: dataToBlob(image) };
    });
    profile.rewards = (file.rewards || []).map(function (reward) {
      return { id: reward.id, name: reward.name || "", blob: dataToBlob(reward) };
    });
    if (!profile.difficultyLifted) liftDifficulty(profile);
    return profile;
  }

  function getSettings() {
    return useDb(function (db) { return publicSettings(db); });
  }

  function saveSettings(partial) {
    return useDb(function (db) {
      partial = partial || {};
      var jobs = [];
      if (partial.password) jobs.push(metaSet(db, "password", String(partial.password).trim()));
      var practice = false;
      var next = clampSettings(active.settings);
      if (typeof partial.cue === "boolean") { next.cue = partial.cue; practice = true; }
      if (typeof partial.tts === "boolean") { next.tts = partial.tts; practice = true; }
      if (typeof partial.ttsRate === "number") { next.ttsRate = partial.ttsRate; practice = true; }
      if (typeof partial.sessionLength === "number") { next.sessionLength = partial.sessionLength; practice = true; }
      if (typeof partial.rewardCursor === "number") { next.rewardCursor = partial.rewardCursor; practice = true; }
      next = clampSettings(next);
      if (practice) {
        active.settings = next;
        jobs.push(writeActive(db, true));
      }
      return Promise.all(jobs).then(function () { return publicSettings(db); });
    });
  }

  function getModuleState(id) {
    return useDb(function () {
      return copyModule(active.modules[id] || { id: id });
    });
  }

  function saveModuleState(state) {
    return useDb(function (db) {
      active.modules[state.id] = copyModule(state);
      return writeActive(db, true);
    });
  }

  function addTrial(trial) {
    return useDb(function (db) {
      var max = 0;
      active.trials.forEach(function (row) { if (row.id > max) max = row.id; });
      var copy = JSON.parse(JSON.stringify(trial));
      copy.id = max + 1;
      active.trials.push(copy);
      return writeActive(db, true).then(function () { return copy.id; });
    });
  }

  function getTrials() {
    return useDb(function () {
      return active.trials.slice().sort(function (a, b) { return a.id - b.id; });
    });
  }

  function putImage(record) {
    return useDb(function (db) {
      var next = { key: record.key, blob: record.blob, name: record.name || "", kind: record.kind || "" };
      var replaced = false;
      active.images = active.images.map(function (image) {
        if (image.key === next.key) { replaced = true; return next; }
        return image;
      });
      if (!replaced) active.images.push(next);
      return writeActive(db, true);
    });
  }

  function getAllImages() {
    return useDb(function () { return active.images.slice(); });
  }

  function deleteImage(key) {
    return useDb(function (db) {
      active.images = active.images.filter(function (image) { return image.key !== key; });
      return writeActive(db, true);
    });
  }

  function addQuestion(question) {
    return useDb(function (db) {
      var copy = JSON.parse(JSON.stringify(question));
      var replaced = false;
      active.questions = active.questions.map(function (row) {
        if (row.id === copy.id) { replaced = true; return copy; }
        return row;
      });
      if (!replaced) active.questions.push(copy);
      return writeActive(db, true);
    });
  }

  function getQuestions() {
    return useDb(function () { return JSON.parse(JSON.stringify(active.questions)); });
  }

  function deleteQuestion(id) {
    return useDb(function (db) {
      active.questions = active.questions.filter(function (row) { return row.id !== id; });
      return writeActive(db, true);
    });
  }

  function setFlag(flag) {
    return useDb(function (db) {
      var copy = { id: flag.id, hidden: !!flag.hidden };
      var replaced = false;
      active.flags = active.flags.map(function (row) {
        if (row.id === copy.id) { replaced = true; return copy; }
        return row;
      });
      if (!replaced) active.flags.push(copy);
      return writeActive(db, true);
    });
  }

  function getFlags() {
    return useDb(function () { return JSON.parse(JSON.stringify(active.flags)); });
  }

  function addReward(record) {
    return useDb(function (db) {
      var max = 0;
      active.rewards.forEach(function (row) { if (row.id > max) max = row.id; });
      active.rewards.push({ id: max + 1, blob: record.blob, name: record.name || "" });
      return writeActive(db, true).then(function () { return max + 1; });
    });
  }

  function getRewards() {
    return useDb(function () {
      return active.rewards.slice().sort(function (a, b) { return a.id - b.id; });
    });
  }

  function deleteReward(id) {
    return useDb(function (db) {
      active.rewards = active.rewards.filter(function (row) { return row.id !== id; });
      return writeActive(db, true);
    });
  }

  function listProfiles() {
    return useDb(function (db) {
      return requestResult(db.transaction("profiles", "readonly").objectStore("profiles").getAll()).then(function (rows) {
        rows = rows || [];
        rows.sort(function (a, b) { return String(a.name).localeCompare(String(b.name)); });
        return rows.map(function (row) {
          return {
            id: row.id,
            name: row.name,
            updatedAt: row.updatedAt,
            active: row.id === active.id
          };
        });
      });
    });
  }

  function createProfile(name) {
    var clean = String(name || "").trim().slice(0, 40);
    if (!clean) return Promise.reject(new Error("name"));
    return useDb(function (db) {
      var profile = emptyProfile(newId(), clean);
      profile.difficultyLifted = true;
      return putProfile(db, profile).then(function () {
        active = profile;
        return metaSet(db, "activeProfileId", profile.id);
      }).then(function () { return { id: profile.id, name: profile.name }; });
    });
  }

  function renameProfile(id, name) {
    var clean = String(name || "").trim().slice(0, 40);
    if (!clean) return Promise.reject(new Error("name"));
    return useDb(function (db) {
      if (active.id === id) {
        active.name = clean;
        return writeActive(db, true);
      }
      return requestResult(db.transaction("bundles", "readonly").objectStore("bundles").get(id)).then(function (bundle) {
        if (!bundle) return null;
        bundle.name = clean;
        bundle.updatedAt = Date.now();
        return putProfile(db, bundle);
      });
    });
  }

  function deleteProfile(id) {
    return useDb(function (db) {
      return requestResult(db.transaction("profiles", "readonly").objectStore("profiles").getAll()).then(function (rows) {
        rows = rows || [];
        if (rows.length < 2) return Promise.reject(new Error("last-progress"));
        var tx = db.transaction(["profiles", "bundles"], "readwrite");
        tx.objectStore("profiles").delete(id);
        tx.objectStore("bundles").delete(id);
        return txDone(tx).then(function () {
          if (active.id !== id) return null;
          var next = rows.filter(function (row) { return row.id !== id; })[0];
          return loadBundle(db, next.id);
        });
      });
    });
  }

  function switchProfile(id) {
    return useDb(function (db) {
      if (active.id === id) return active.id;
      return loadBundle(db, id).then(function () { return id; });
    });
  }

  function exportActive() {
    return useDb(function () { return serializeProfile(active); });
  }

  function nameList(db) {
    return requestResult(db.transaction("profiles", "readonly").objectStore("profiles").getAll()).then(function (rows) {
      return (rows || []).map(function (row) { return row.name; });
    });
  }

  function unusedName(base, names) {
    var clean = String(base || "Progress").trim().slice(0, 40) || "Progress";
    if (names.indexOf(clean) === -1) return clean;
    var n = 2;
    var candidate = clean;
    while (names.indexOf(candidate) !== -1) {
      var suffix = " " + n;
      candidate = clean.slice(0, Math.max(1, 40 - suffix.length)) + suffix;
      n += 1;
    }
    return candidate;
  }

  function dayStamp() {
    var date = new Date();
    function pad(n) { return (n < 10 ? "0" : "") + n; }
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
  }

  function cloneStored(profile) {
    var copy = emptyProfile(profile.id, profile.name);
    copy.createdAt = profile.createdAt || copy.createdAt;
    copy.updatedAt = profile.updatedAt || copy.updatedAt;
    copy.settings = clampSettings(profile.settings);
    copy.modules = JSON.parse(JSON.stringify(profile.modules || {}));
    copy.trials = JSON.parse(JSON.stringify(profile.trials || []));
    copy.questions = JSON.parse(JSON.stringify(profile.questions || []));
    copy.flags = JSON.parse(JSON.stringify(profile.flags || []));
    copy.difficultyLifted = !!profile.difficultyLifted;
    copy.images = (profile.images || []).map(function (image) {
      return { key: image.key, name: image.name || "", kind: image.kind || "", blob: image.blob };
    });
    copy.rewards = (profile.rewards || []).map(function (reward) {
      return { id: reward.id, name: reward.name || "", blob: reward.blob };
    });
    return copy;
  }

  function storeIncoming(file, id, name) {
    var profile = profileFromFile(file);
    profile.id = id;
    profile.name = name;
    profile.updatedAt = Date.now();
    return profile;
  }

  function importNew(file, activate) {
    if (!file || file.format !== "james-learning-progress") return Promise.reject(new Error("file"));
    return useDb(function (db) {
      return requestResult(db.transaction("bundles", "readonly").objectStore("bundles").get(file.id)).then(function (existing) {
        if (existing) return Promise.reject(new Error("exists"));
        var profile = storeIncoming(file, file.id || newId(), file.name || "James");
        return putProfile(db, profile).then(function () {
          if (activate !== false) {
            active = profile;
            return metaSet(db, "activeProfileId", profile.id);
          }
          return null;
        }).then(function () { return { id: profile.id, name: profile.name, action: "added" }; });
      });
    });
  }

  function replaceWithBackup(file) {
    if (!file || file.format !== "james-learning-progress") return Promise.reject(new Error("file"));
    return useDb(function (db) {
      return requestResult(db.transaction("bundles", "readonly").objectStore("bundles").get(file.id)).then(function (existing) {
        if (!existing) return Promise.reject(new Error("missing"));
        return nameList(db).then(function (names) {
          var backup = cloneStored(existing);
          backup.id = newId();
          backup.name = unusedName(existing.name + " backup " + dayStamp(), names);
          backup.updatedAt = Date.now();
          var incoming = storeIncoming(file, existing.id, file.name || existing.name);
          return putProfile(db, backup).then(function () {
            return putProfile(db, incoming);
          }).then(function () {
            if (active.id === existing.id) active = incoming;
            return { id: incoming.id, name: incoming.name, backupName: backup.name, action: "replaced" };
          });
        });
      });
    });
  }

  function importCopy(file, activate) {
    if (!file || file.format !== "james-learning-progress") return Promise.reject(new Error("file"));
    return useDb(function (db) {
      return nameList(db).then(function (names) {
        var profile = storeIncoming(file, newId(), unusedName((file.name || "Progress") + " copy", names));
        return putProfile(db, profile).then(function () {
          if (activate !== false) {
            active = profile;
            return metaSet(db, "activeProfileId", profile.id);
          }
          return null;
        }).then(function () { return { id: profile.id, name: profile.name, action: "copy" }; });
      });
    });
  }

  function exportAll() {
    return useDb(function (db) {
      return requestResult(db.transaction("bundles", "readonly").objectStore("bundles").getAll()).then(function (rows) {
        rows = rows || [];
        rows.sort(function (a, b) { return String(a.name).localeCompare(String(b.name)); });
        return Promise.all(rows.map(serializeProfile)).then(function (progresses) {
          return { format: "james-learning-all", version: 2, savedAt: Date.now(), progresses: progresses };
        });
      });
    });
  }

  function exportById(id) {
    return useDb(function (db) {
      if (active.id === id) return serializeProfile(active);
      return requestResult(db.transaction("bundles", "readonly").objectStore("bundles").get(id)).then(function (bundle) {
        if (!bundle) return null;
        return serializeProfile(bundle);
      });
    });
  }

  function close() {
    if (!dbPromise) return Promise.resolve();
    return dbPromise.then(function (db) {
      db.close();
      dbPromise = null;
      active = null;
      chain = Promise.resolve();
    }).catch(function () {
      dbPromise = null;
      active = null;
    });
  }

  window.JamesDB = {
    open: function () { return withDb(function () { return true; }); },
    close: close,
    getSettings: getSettings,
    saveSettings: saveSettings,
    getModuleState: getModuleState,
    saveModuleState: saveModuleState,
    addTrial: addTrial,
    getTrials: getTrials,
    putImage: putImage,
    getAllImages: getAllImages,
    deleteImage: deleteImage,
    addQuestion: addQuestion,
    getQuestions: getQuestions,
    deleteQuestion: deleteQuestion,
    setFlag: setFlag,
    getFlags: getFlags,
    addReward: addReward,
    getRewards: getRewards,
    deleteReward: deleteReward,
    listProfiles: listProfiles,
    createProfile: createProfile,
    renameProfile: renameProfile,
    deleteProfile: deleteProfile,
    switchProfile: switchProfile,
    exportActive: exportActive,
    exportById: exportById,
    exportAll: exportAll,
    importNew: importNew,
    replaceWithBackup: replaceWithBackup,
    importCopy: importCopy
  };
})();
