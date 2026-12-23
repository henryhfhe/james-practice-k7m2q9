/* James Quest v4 — topic wall, implied-meaning + logic quests, sticker vault, parent panel. */
(function () {
  "use strict";

  var C = window.CONTENT, A = window.Art;
  var KEY = "jamesQuestV4";
  var FAST_MS = 2500;
  var app = document.getElementById("app");

  /* ---------------- state ---------------- */
  function fresh() {
    return {
      app: "james-quest", version: 4,
      settings: { voice: true, autoRead: false },
      stickers: {},          // id -> timestamp
      quests: {},            // questId -> { completions, bestFirstTry, lastAt }
      trials: [],            // one per solved scenario
      events: []             // locks, incl. wrong ones
    };
  }
  var S = load();
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) return normalize(JSON.parse(raw));
    } catch (e) {}
    return fresh();
  }
  function normalize(d) {
    var f = fresh();
    if (!d || typeof d !== "object") return f;
    d.settings = Object.assign(f.settings, d.settings || {});
    d.stickers = d.stickers || {};
    d.quests = d.quests || {};
    d.trials = Array.isArray(d.trials) ? d.trials : [];
    d.events = Array.isArray(d.events) ? d.events : [];
    d.app = "james-quest"; d.version = 4;
    return d;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function theme(id) { return byId(C.THEMES, id); }
  function esc(s) { return A.esc(s); }

  /* ---------------- voice ---------------- */
  var voiceObj = null;
  function pickVoice() {
    if (!window.speechSynthesis) return;
    var vs = speechSynthesis.getVoices() || [];
    var en = vs.filter(function (v) { return /^en/i.test(v.lang); });
    voiceObj = en.filter(function (v) { return /Samantha|Google US|Aria|Jenny|Natural/i.test(v.name); })[0] || en.filter(function (v) { return /en-US/i.test(v.lang); })[0] || en[0] || null;
  }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function speak(text, force) {
    if (!window.speechSynthesis) return;
    if (!S.settings.voice && !force) return;
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text).replace(/[\u201c\u201d]/g, ""));
      u.lang = "en-US"; u.rate = 0.92; u.pitch = 1;
      if (voiceObj) u.voice = voiceObj;
      speechSynthesis.speak(u);
    } catch (e) {}
  }
  function stopSpeak() { try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} }

  /* ---------------- sounds ---------------- */
  var actx = null;
  function tone(freq, start, dur, type, vol) {
    if (!actx) return;
    var o = actx.createOscillator(), g = actx.createGain();
    o.type = type || "sine"; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, actx.currentTime + start);
    g.gain.exponentialRampToValueAtTime(vol || 0.18, actx.currentTime + start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + start + dur);
    o.connect(g); g.connect(actx.destination);
    o.start(actx.currentTime + start); o.stop(actx.currentTime + start + dur + 0.05);
  }
  function sound(kind) {
    if (!S.settings.voice && kind !== "pop") return;
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === "suspended") actx.resume();
      if (kind === "good") { tone(660, 0, .15, "triangle"); tone(880, .12, .15, "triangle"); tone(1320, .24, .3, "triangle"); }
      else if (kind === "hint") { tone(440, 0, .18, "sine", .12); tone(392, .16, .25, "sine", .12); }
      else if (kind === "win") { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * .13, .25, "triangle"); }); }
      else if (kind === "pop") { tone(900, 0, .08, "square", .08); }
      else if (kind === "pick") { tone(520, 0, .07, "sine", .08); }
    } catch (e) {}
  }

  /* ---------------- helpers ---------------- */
  function toast(msg) {
    var t = document.createElement("div"); t.className = "toast"; t.textContent = msg;
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2200);
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function confetti() {
    var box = document.createElement("div"); box.className = "confetti";
    var cols = ["#ff5fa2", "#6c4cf1", "#1fb6d6", "#ffca28", "#43a047", "#ff7043"];
    for (var i = 0; i < 70; i++) {
      var p = document.createElement("i");
      p.style.left = Math.random() * 100 + "vw";
      p.style.background = cols[i % cols.length];
      p.style.animationDuration = 2 + Math.random() * 2 + "s";
      p.style.animationDelay = Math.random() * .6 + "s";
      box.appendChild(p);
    }
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 4800);
  }
  function unlockedCount() { return C.STICKERS.filter(function (s) { return S.stickers[s.id]; }).length; }

  /* ---------------- top bar ---------------- */
  function topbar() {
    return '<header class="topbar">' +
      '<button class="brand" data-act="home" aria-label="Home">' + A.sticker("master").replace("<svg", '<svg class="logo"') + ' James Quest</button>' +
      '<button class="topbtn" data-act="vault" aria-label="Sticker vault"><span class="ico">🏅</span> <span>' + unlockedCount() + " / " + C.STICKERS.length + "</span></button>" +
      '<button class="topbtn ' + (S.settings.voice ? "on" : "off") + '" data-act="voice" aria-pressed="' + S.settings.voice + '"><span class="ico">' + (S.settings.voice ? "🔊" : "🔇") + '</span> <span>Voice ' + (S.settings.voice ? "On" : "Off") + "</span></button>" +
      '<button class="topbtn parent-btn" id="parentBtn" aria-label="Parent panel, press and hold">Parent<span class="hold"></span></button>' +
      "</header>";
  }

  function bindTop() {
    app.querySelectorAll("[data-act]").forEach(function (b) {
      b.addEventListener("click", function () {
        var a = b.getAttribute("data-act");
        stopSpeak();
        if (a === "home") showHome();
        else if (a === "vault") showVault();
        else if (a === "voice") { S.settings.voice = !S.settings.voice; save(); if (!S.settings.voice) stopSpeak(); refreshTop(); }
      });
    });
    var pb = document.getElementById("parentBtn");
    if (pb) bindParentButton(pb);
  }
  function refreshTop() {
    var old = app.querySelector(".topbar");
    if (!old) return;
    var tmp = document.createElement("div"); tmp.innerHTML = topbar();
    old.replaceWith(tmp.firstChild);
    bindTop();
  }

  function bindParentButton(pb) {
    var timer = null, lastTap = 0, held = false;
    function start(e) {
      held = false;
      pb.classList.add("holding");
      timer = setTimeout(function () { held = true; pb.classList.remove("holding"); openParentGate(); }, 1500);
    }
    function cancel() { clearTimeout(timer); pb.classList.remove("holding"); }
    pb.addEventListener("pointerdown", start);
    pb.addEventListener("pointerup", cancel);
    pb.addEventListener("pointerleave", cancel);
    pb.addEventListener("pointercancel", cancel);
    pb.addEventListener("click", function (e) {
      e.preventDefault();
      if (held) return;
      var now = Date.now();
      if (now - lastTap < 450) { lastTap = 0; openParentGate(); }
      else { lastTap = now; toast("Hold the Parent button for grown-ups"); }
    });
    pb.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  }

  function render(html) {
    document.querySelectorAll(".confetti").forEach(function (c) { c.remove(); });
    app.innerHTML = topbar() + '<main id="main">' + html + "</main>";
    bindTop();
    window.scrollTo(0, 0);
  }

  /* ---------------- home ---------------- */
  function questDone(qid) { return !!(S.quests[qid] && S.quests[qid].completions > 0); }
  function themeQuestsDone(tid) {
    var n = 0;
    C.SCENARIOS.forEach(function (s) { if (s.theme === tid && solvedOnce(s.id)) n++; });
    return n;
  }
  function solvedOnce(sid) { return S.trials.some(function (t) { return t.scenario === sid; }); }

  function showHome() {
    var cards = C.THEMES.map(function (t) {
      var done = themeQuestsDone(t.id);
      var qs = C.QUESTS.filter(function (q) { return q.theme === t.id; });
      var btns = qs.map(function (q) {
        var d = questDone(q.id);
        return '<button class="quest-btn' + (d ? " done" : "") + '" data-quest="' + q.id + '">Quest ' + q.part + "<small>" + (d ? "Play again" : "3 questions") + "</small></button>";
      }).join("");
      return '<section class="theme-card" style="--c1:' + t.c1 + ";--c2:" + t.c2 + '">' +
        '<div class="theme-art">' + A.theme(t.id) + "</div>" +
        '<div class="theme-body"><div class="theme-head"><h2>' + esc(t.name) + "</h2></div>" +
        '<div class="theme-tag">' + esc(t.tag) + "</div>" +
        '<div class="progress-row"><div class="bar"><i style="width:' + (done / 6 * 100) + '%"></i></div><b>' + done + "/6 Quests</b></div>" +
        '<div class="quest-btns">' + btns + "</div></div></section>";
    }).join("");
    render('<div class="hero"><h1>Pick a <span>topic</span> to explore</h1><p>Solve 3 quick questions. Win stickers for your vault!</p></div>' +
      '<div class="wall">' + cards + "</div>");
    app.querySelectorAll("[data-quest]").forEach(function (b) {
      b.addEventListener("click", function () { sound("pop"); startQuest(b.getAttribute("data-quest")); });
    });
  }

  /* ---------------- quest play ---------------- */
  var Q = null; // { quest, idx, results: [] }

  function startQuest(qid) {
    var quest = byId(C.QUESTS, qid);
    Q = { quest: quest, idx: 0, results: [] };
    showQuestion();
  }

  var cur = null; // per-question state

  function showQuestion() {
    var quest = Q.quest;
    var sc = byId(C.SCENARIOS, quest.items[Q.idx]);
    var t = theme(quest.theme);
    cur = { sc: sc, order: shuffle(sc.choices.map(function (_, i) { return i; })), selected: null, wrong: [], firstLockAt: null, shownAt: Date.now(), solved: false, hinted: false };

    var steps = quest.items.map(function (_, i) { return '<i class="' + (i < Q.idx ? "done" : i === Q.idx ? "now" : "") + '"></i>'; }).join("");
    var pill = sc.skill === "implied" ? '<span class="skill-pill implied">💬 What Do They Mean?</span>' : '<span class="skill-pill logic">🔎 Clue Detective</span>';

    var body;
    if (sc.skill === "implied") {
      body = '<div class="scene" id="scene">' + A.scene(sc.scene) + "</div>" +
        '<div class="lines" id="lines">' + sc.lines.map(function (l) { return "<div>" + highlightCue(l, null) + "</div>"; }).join("") + "</div>";
    } else {
      body = '<h2 class="question" style="margin-top:4px">' + esc(sc.title) + "</h2>" +
        '<div class="clues" id="clues">' + sc.clues.map(function (c, i) {
          return '<button class="clue" data-clue="' + i + '" aria-label="Clue ' + (i + 1) + ": " + esc(c.label) + '"><span class="clue-no">Clue ' + (i + 1) + ' · tap to hear</span><span class="clue-label">' + esc(c.label) + '</span><span class="pic">' + cluePic(c) + '</span>' + (c.text && c.pic !== "note" ? '<span class="clue-text">' + esc(c.text) + "</span>" : "") + "</button>";
        }).join("") + "</div>";
    }

    render('<div class="qtop"><button class="btn secondary back" data-act="home">← Topics</button>' + pill + '<div class="steps" aria-label="Question ' + (Q.idx + 1) + ' of 3">' + steps + "</div></div>" +
      '<section class="qcard" style="--c1:' + t.c1 + '">' + body +
      '<div class="question" id="question">' + esc(sc.question) + "</div>" +
      '<div class="listen-row"><button class="listen" id="listenBtn"><span class="spk">🔊</span> Listen</button>' +
      '<button class="topbtn ' + (S.settings.autoRead ? "on" : "") + '" id="autoBtn" aria-pressed="' + S.settings.autoRead + '">Auto-Read: ' + (S.settings.autoRead ? "On" : "Off") + "</button></div>" +
      '<div class="choices" id="choices">' + cur.order.map(function (ci, pos) {
        var ch = sc.choices[ci];
        return '<button class="choice" data-ci="' + ci + '" data-pos="' + pos + '"><span class="tick">✓</span><span class="cicon">' + A.icon(ch.icon) + "</span><span>" + esc(ch.t) + "</span></button>";
      }).join("") + "</div>" +
      '<div class="lockbar"><button class="btn big" id="lockBtn" disabled>🔒 Lock In Answer</button></div>' +
      '<div class="hint-text" style="text-align:center;margin-top:8px">Tap a card to pick it, then tap <b>Lock In Answer</b>.</div>' +
      '<div id="fb"></div></section>');

    // rebind home in qtop (data-act home handled by top binder)
    document.getElementById("listenBtn").addEventListener("click", function () { speak(readText(), true); });
    document.getElementById("autoBtn").addEventListener("click", function () {
      S.settings.autoRead = !S.settings.autoRead; save();
      var b = document.getElementById("autoBtn");
      b.textContent = "Auto-Read: " + (S.settings.autoRead ? "On" : "Off");
      b.classList.toggle("on", S.settings.autoRead);
      b.setAttribute("aria-pressed", S.settings.autoRead);
      if (S.settings.autoRead) speak(readText());
    });
    app.querySelectorAll(".choice").forEach(function (b) {
      b.addEventListener("click", function () { selectChoice(b); });
    });
    app.querySelectorAll(".clue").forEach(function (b) {
      b.addEventListener("click", function () { speak(clueText(sc.clues[+b.getAttribute("data-clue")], +b.getAttribute("data-clue")), true); });
    });
    document.getElementById("lockBtn").addEventListener("click", lockIn);

    if (S.settings.autoRead && S.settings.voice) setTimeout(function () { speak(readText()); }, 350);
  }

  function highlightCue(line, cue) {
    var h = esc(line);
    if (!cue) return h;
    var c = esc(cue).replace(/[\u201c\u201d]/g, "");
    var idx = h.toLowerCase().indexOf(c.toLowerCase());
    if (idx < 0) return h;
    return h.slice(0, idx) + '<span class="cue-hl">' + h.slice(idx, idx + c.length) + "</span>" + h.slice(idx + c.length);
  }

  function clueText(c, i) {
    var parts = ["Clue " + (i + 1) + ". " + c.label + "."];
    if (c.rows) c.rows.forEach(function (r) { parts.push(r[0] + ": " + r[1] + "."); });
    if (c.amount) parts.push("You have " + c.amount + ".");
    if (c.items) c.items.forEach(function (r) { parts.push(r[0] + "."); });
    if (c.doors) c.doors.forEach(function (d) { parts.push(d[0] + " needs " + d[1] + "."); });
    if (c.pic === "stars") parts.push("You have " + c.count + " stars.");
    if (c.paths) c.paths.forEach(function (p) { parts.push(p[0] + ": " + p[1] + "."); });
    if (c.text) parts.push(c.text);
    return parts.join(" ");
  }

  function readText() {
    var sc = cur.sc, parts = [];
    if (sc.skill === "implied") parts = parts.concat(sc.lines);
    else { parts.push(sc.title + "."); sc.clues.forEach(function (c, i) { parts.push(clueText(c, i)); }); }
    parts.push(sc.question);
    parts.push("Choices: " + cur.order.map(function (ci) { return sc.choices[ci].t; }).join(". ") + ".");
    return parts.join(" ");
  }

  function selectChoice(b) {
    if (cur.solved || b.classList.contains("out")) return;
    app.querySelectorAll(".choice").forEach(function (x) { x.classList.remove("selected"); });
    b.classList.add("selected");
    cur.selected = +b.getAttribute("data-ci");
    document.getElementById("lockBtn").disabled = false;
    sound("pick");
    speak(cur.sc.choices[cur.selected].t);
  }

  function lockIn() {
    if (cur.selected === null || cur.solved) return;
    var sc = cur.sc;
    var now = Date.now();
    if (cur.firstLockAt === null) cur.firstLockAt = now;
    var ms = now - cur.shownAt;
    var ch = sc.choices[cur.selected];
    var attempt = cur.wrong.length + 1;
    S.events.push({ ts: now, scenario: sc.id, theme: sc.theme, skill: sc.skill, quest: Q.quest.id, attempt: attempt, choice: ch.t, correct: !!ch.ok, msSinceShown: ms, fast: ms < FAST_MS });
    save();

    if (ch.ok) {
      cur.solved = true;
      var firstTry = cur.wrong.length === 0;
      var firstMs = cur.firstLockAt - cur.shownAt;
      var trial = { ts: now, scenario: sc.id, theme: sc.theme, skill: sc.skill, quest: Q.quest.id, firstTry: firstTry, wrongAttempts: cur.wrong.length, firstLockMs: firstMs, fast: firstMs < FAST_MS };
      S.trials.push(trial); save();
      Q.results.push(trial);
      app.querySelectorAll(".choice").forEach(function (x) {
        x.classList.remove("selected");
        if (+x.getAttribute("data-ci") === cur.selected) x.classList.add("right");
      });
      document.getElementById("lockBtn").disabled = true;
      document.querySelector(".lockbar").classList.add("hidden");
      sound("good");
      var last = Q.idx === Q.quest.items.length - 1;
      document.getElementById("fb").innerHTML = '<div class="feedback good"><span class="face">🎉</span><div class="fb-body"><div>' + (firstTry ? "You got it!" : "You worked it out!") + " " + esc(sc.why) + '</div><div class="fb-actions"><button class="btn good big" id="nextBtn">' + (last ? "See my sticker →" : "Next →") + "</button></div></div></div>";
      speak((firstTry ? "You got it! " : "You worked it out! ") + sc.why);
      document.getElementById("nextBtn").addEventListener("click", function () {
        stopSpeak();
        if (last) finishQuest(); else { Q.idx++; showQuestion(); }
      });
      document.getElementById("nextBtn").focus({ preventScroll: true });
    } else {
      cur.hinted = true;
      if (cur.wrong.indexOf(cur.selected) < 0) cur.wrong.push(cur.selected);
      var sel = cur.selected;
      app.querySelectorAll(".choice").forEach(function (x) {
        x.classList.remove("selected");
        if (+x.getAttribute("data-ci") === sel) { x.classList.add("out"); x.disabled = true; }
      });
      cur.selected = null;
      document.getElementById("lockBtn").disabled = true;
      sound("hint");
      // highlight key clue / cue
      app.querySelectorAll(".clue").forEach(function (c) { c.classList.remove("key"); });
      if (sc.skill === "logic") {
        (sc.key || []).forEach(function (k) { var el = app.querySelector('.clue[data-clue="' + k + '"]'); if (el) el.classList.add("key"); });
      } else {
        var lines = document.getElementById("lines");
        lines.innerHTML = sc.lines.map(function (l) { return "<div>" + highlightCue(l, sc.cue) + "</div>"; }).join("");
        document.getElementById("scene").classList.add("key");
      }
      document.getElementById("fb").innerHTML = '<div class="feedback hint"><span class="face">💡</span><div class="fb-body"><div>Good try! ' + esc(sc.hint) + '</div><div class="fb-actions"><button class="listen" id="hintListen"><span class="spk">🔊</span> Hear hint</button></div></div></div>';
      speak("Good try! " + sc.hint);
      document.getElementById("hintListen").addEventListener("click", function () { speak(sc.hint, true); });
    }
  }

  /* ---------------- quest finish + stickers ---------------- */
  function unlockStickers(quest) {
    var got = [];
    function give(id) { if (!S.stickers[id]) { S.stickers[id] = Date.now(); got.push(id); } }
    give(quest.sticker);
    var tq = C.QUESTS.filter(function (q) { return q.theme === quest.theme; });
    if (tq.every(function (q) { return questDone(q.id); })) give(quest.theme + "-3");
    if (C.QUESTS.every(function (q) { return questDone(q.id); })) give("master");
    return got;
  }

  function finishQuest() {
    var quest = Q.quest;
    var prev = S.quests[quest.id] || { completions: 0, bestFirstTry: 0 };
    var firsts = Q.results.filter(function (r) { return r.firstTry; }).length;
    prev.completions = (prev.completions || 0) + 1;
    prev.bestFirstTry = Math.max(prev.bestFirstTry || 0, firsts);
    prev.lastAt = Date.now();
    S.quests[quest.id] = prev;
    var got = unlockStickers(quest);
    save();
    sound("win"); confetti();

    var show = got.length ? got : [quest.sticker];
    var arts = show.map(function (id) {
      var st = byId(C.STICKERS, id);
      return '<div><div class="sticker-big">' + A.sticker(id) + '</div><div class="sticker-name">' + esc(st.name) + "</div></div>";
    }).join("");
    var t = theme(quest.theme);
    var stars = [0, 1, 2].map(function (i) { return i < firsts ? "★" : "☆"; }).join("");
    render('<section class="qcard celebrate"><h2>' + esc(t.name) + " · Quest " + quest.part + ' complete!</h2>' +
      '<div class="stars-row" aria-label="' + firsts + ' of 3 first try">' + stars + "</div>" +
      '<div class="summary"><span>✅ 3 of 3 solved</span><span>⭐ ' + firsts + " of 3 on the first try</span></div>" +
      "<p class=\"note\" style=\"font-size:19px\">" + (got.length ? "New sticker" + (got.length > 1 ? "s" : "") + " unlocked!" : "You already have this sticker. Nice replay!") + "</p>" +
      '<div style="display:flex;justify-content:center;gap:20px;flex-wrap:wrap">' + arts + "</div>" +
      '<div class="lockbar"><button class="btn big" data-act="home">🏠 Topics</button><button class="btn secondary big" data-act="vault">🏅 Sticker Vault</button>' + nextQuestBtn(quest) + "</div></section>");
    bindTop();
    var nq = document.getElementById("nextQuest");
    if (nq) nq.addEventListener("click", function () { startQuest(nq.getAttribute("data-quest")); });
    speak("Quest complete! " + (got.length ? "You unlocked a new sticker: " + byId(C.STICKERS, got[0]).name + "." : ""));
  }
  function nextQuestBtn(quest) {
    var i = C.QUESTS.indexOf(quest);
    var nx = C.QUESTS[(i + 1) % C.QUESTS.length];
    var t = theme(nx.theme);
    return '<button class="btn good big" id="nextQuest" data-quest="' + nx.id + '">Next: ' + esc(t.name) + " " + nx.part + " →</button>";
  }

  /* ---------------- vault ---------------- */
  function showVault() {
    var items = C.STICKERS.map(function (s) {
      var un = !!S.stickers[s.id];
      return '<button class="sticker ' + (un ? "unlocked" : "locked") + '" data-sticker="' + s.id + '"><div class="art">' + A.sticker(s.id) + '</div><div class="nm">' + (un ? esc(s.name) : "🔒 Locked") + '</div><div class="sub">' + (un ? "Tap me!" : esc(s.unlock)) + "</div></button>";
    }).join("");
    render('<div class="hero"><h1>🏅 Sticker <span>Vault</span></h1><p>' + unlockedCount() + " of " + C.STICKERS.length + ' collected</p></div>' +
      '<div class="vault-grid">' + items + '</div><div id="vdetail"></div>' +
      '<div class="lockbar"><button class="btn secondary" data-act="home">← Topics</button></div>');
    bindTop();
    app.querySelectorAll("[data-sticker]").forEach(function (b) {
      b.addEventListener("click", function () {
        var s = byId(C.STICKERS, b.getAttribute("data-sticker"));
        var un = !!S.stickers[s.id];
        var d = document.getElementById("vdetail");
        if (un) { sound("pop"); d.innerHTML = '<div class="vault-detail">✨ ' + esc(s.name) + " — " + esc(s.fact) + "</div>"; speak(s.name + ". " + s.fact); }
        else { d.innerHTML = '<div class="vault-detail">🔒 ' + esc(s.unlock) + " to unlock this sticker.</div>"; speak(s.unlock + " to unlock this sticker."); }
      });
    });
  }

  /* ---------------- parent ---------------- */
  function openParentGate() {
    var a = 3 + Math.floor(Math.random() * 6), b = 4 + Math.floor(Math.random() * 6);
    var bg = document.createElement("div"); bg.className = "modal-bg";
    bg.innerHTML = '<div class="modal" role="dialog" aria-modal="true"><h3>Parent check</h3><p>What is ' + a + " × " + b + '?</p><input type="text" inputmode="numeric" id="gateAns" autocomplete="off"><div class="row-actions" style="margin-top:14px;justify-content:flex-end"><button class="btn secondary" id="gateCancel">Cancel</button><button class="btn" id="gateOk">Open</button></div></div>';
    document.body.appendChild(bg);
    var inp = bg.querySelector("#gateAns"); inp.focus();
    function close() { bg.remove(); }
    function ok() { if (parseInt(inp.value, 10) === a * b) { close(); showParent(); } else { inp.value = ""; inp.placeholder = "Try again"; } }
    bg.querySelector("#gateCancel").addEventListener("click", close);
    bg.querySelector("#gateOk").addEventListener("click", ok);
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") ok(); });
    bg.addEventListener("click", function (e) { if (e.target === bg) close(); });
  }

  function pct(n, d) { return d ? Math.round(n / d * 100) + "%" : "—"; }
  function skillStats(skill) {
    var tr = S.trials.filter(function (t) { return !skill || t.skill === skill; });
    var first = tr.filter(function (t) { return t.firstTry; }).length;
    return { n: tr.length, first: first, hinted: tr.length - first };
  }

  function showParent() {
    var all = skillStats(null), imp = skillStats("implied"), log = skillStats("logic");
    var locks = S.events;
    var firstLocks = locks.filter(function (e) { return e.attempt === 1; });
    var fast = firstLocks.filter(function (e) { return e.fast; }).length;
    var wrongLocks = locks.filter(function (e) { return !e.correct; }).length;
    var avg = firstLocks.length ? (firstLocks.reduce(function (s, e) { return s + e.msSinceShown; }, 0) / firstLocks.length / 1000).toFixed(1) : "—";

    function row(name, st) {
      return "<tr><td><b>" + name + "</b></td><td>" + st.n + "</td><td>" + st.first + " (" + pct(st.first, st.n) + ")</td><td>" + st.hinted + " (" + pct(st.hinted, st.n) + ")</td></tr>";
    }
    var themes = C.THEMES.map(function (t) {
      var tr = S.trials.filter(function (x) { return x.theme === t.id; });
      var qs = C.QUESTS.filter(function (q) { return q.theme === t.id; });
      var plays = qs.reduce(function (s, q) { return s + ((S.quests[q.id] && S.quests[q.id].completions) || 0); }, 0);
      var done = qs.filter(function (q) { return questDone(q.id); }).length;
      var f = tr.filter(function (x) { return x.firstTry; }).length;
      return "<tr><td><b>" + esc(t.name) + "</b></td><td>" + done + " / 2</td><td>" + plays + "</td><td>" + tr.length + "</td><td>" + pct(f, tr.length) + "</td></tr>";
    }).join("");

    var recent = S.trials.slice(-15).reverse().map(function (t) {
      var d = new Date(t.ts);
      return "<tr><td>" + d.toLocaleString() + "</td><td>" + esc(t.scenario) + "</td><td>" + (t.skill === "implied" ? "Implied" : "Logic") + "</td><td>" + (t.firstTry ? "First try" : "After hint (" + t.wrongAttempts + " wrong)") + "</td><td>" + (t.firstLockMs / 1000).toFixed(1) + "s" + (t.fast ? " ⚡" : "") + "</td></tr>";
    }).join("");

    render('<div class="hero"><h1>Parent <span>Panel</span></h1></div>' +
      '<section class="panel"><h2>Skills</h2><table><thead><tr><th>Skill</th><th>Solved</th><th>First-try correct</th><th>Solved after hint</th></tr></thead><tbody>' +
      row("Overall", all) + row("Implied Meaning (What Do They Mean?)", imp) + row("Logic Detective (Clue Detective)", log) + "</tbody></table>" +
      '<p class="note">“Solved” counts each question once per play. A question is “first-try” if the first locked-in answer was right.</p></section>' +
      '<section class="panel"><h2>Theme engagement</h2><table><thead><tr><th>Theme</th><th>Quests finished</th><th>Total plays</th><th>Questions solved</th><th>First-try rate</th></tr></thead><tbody>' + themes + "</tbody></table>" +
      "<p class=\"note\">Stickers collected: " + unlockedCount() + " / " + C.STICKERS.length + "</p></section>" +
      '<section class="panel"><h2>Impulse / fast-tap monitor</h2><div class="stats">' +
      '<div class="stat"><b>' + firstLocks.length + '</b><span>First answers locked in</span></div>' +
      '<div class="stat"><b>' + fast + " (" + pct(fast, firstLocks.length) + ')</b><span>Locked in under 2.5 s ⚡</span></div>' +
      '<div class="stat"><b>' + avg + (avg === "—" ? "" : " s") + '</b><span>Average time to first lock-in</span></div>' +
      '<div class="stat"><b>' + wrongLocks + '</b><span>Wrong lock-ins (all attempts)</span></div>' +
      "</div></section>" +
      '<section class="panel"><h2>Recent questions</h2>' + (recent ? "<table><thead><tr><th>When</th><th>Question</th><th>Skill</th><th>Result</th><th>Time</th></tr></thead><tbody>" + recent + "</tbody></table>" : '<p class="note">No questions solved yet.</p>') + "</section>" +
      '<section class="panel"><h2>Progress file (Google Drive backup)</h2><div class="row-actions">' +
      '<button class="btn" id="expBtn">⬇ Export Progress (JSON)</button>' +
      '<button class="btn secondary" id="impBtn">⬆ Import Progress (JSON)</button><input type="file" id="impFile" accept="application/json,.json" class="hidden">' +
      '<button class="btn danger" id="resetBtn">Reset all progress</button>' +
      '<button class="btn secondary" data-act="home">← Back to topics</button></div><p class="note" id="ioMsg"></p></section>');
    bindTop();

    document.getElementById("expBtn").addEventListener("click", function () {
      var data = JSON.stringify(Object.assign({ exportedAt: new Date().toISOString() }, S), null, 2);
      var blob = new Blob([data], { type: "application/json" });
      var a = document.createElement("a");
      var d = new Date(), pad = function (n) { return (n < 10 ? "0" : "") + n; };
      a.href = URL.createObjectURL(blob);
      a.download = "james-quest-progress-" + d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + ".json";
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      document.getElementById("ioMsg").textContent = "Exported. Save the file to Google Drive.";
    });
    var file = document.getElementById("impFile");
    document.getElementById("impBtn").addEventListener("click", function () { file.value = ""; file.click(); });
    file.addEventListener("change", function () {
      var f = file.files && file.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var d = JSON.parse(String(r.result));
          if (!d || typeof d !== "object" || (!d.trials && !d.stickers)) throw new Error("bad");
          if (d.app && d.app !== "james-quest") throw new Error("This file is from the older app version and cannot be loaded here.");
          if (!confirm("Replace the current progress with this file?")) return;
          S = normalize(d); save(); showParent(); toast("Progress imported");
        } catch (e) {
          document.getElementById("ioMsg").textContent = "Could not import: " + (e.message === "bad" ? "not a progress file." : e.message);
        }
      };
      r.readAsText(f);
    });
    document.getElementById("resetBtn").addEventListener("click", function () {
      if (!confirm("Reset all progress, stickers, and logs? This cannot be undone.")) return;
      if (!confirm("Are you sure? Export a backup first if you want to keep the data.")) return;
      var keep = S.settings;
      S = fresh(); S.settings = keep; save(); showParent(); toast("Progress reset");
    });
  }

  /* ---------------- clue pictures ---------------- */
  function sv(inner, vb) { return A.svg(inner, vb || "0 0 230 140"); }
  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.anchor || "middle") + '" font-family="Nunito, Segoe UI, Arial, sans-serif" font-weight="' + (o.w || 800) + '" font-size="' + (o.size || 16) + '" fill="' + (o.fill || "#23233a") + '">' + esc(s) + "</text>";
  }
  function cluePic(c) {
    var i, out = "";
    switch (c.pic) {
      case "menu":
        out = '<rect x="35" y="6" width="160" height="128" rx="8" fill="#fff8e1" stroke="#d84315" stroke-width="3"/>' + txt(115, 28, "MENU", { fill: "#d84315", w: 900, size: 15 });
        c.rows.forEach(function (r, k) {
          var y = 54 + k * 26;
          out += txt(48, y, r[0], { anchor: "start", size: 15 }) + txt(182, y, r[1], { anchor: "end", size: 16, w: 900, fill: "#bf360c" }) + '<path d="M48 ' + (y + 7) + ' H182" stroke="#ffccbc" stroke-width="1.5"/>';
        });
        return sv(out);
      case "cash":
        out = '<g transform="translate(80 60) rotate(-10)">' + '<rect x="-45" y="-22" width="90" height="44" rx="4" fill="#66bb6a" stroke="#2e7d32" stroke-width="3"/><circle r="13" fill="#a5d6a7"/>' + txt(0, 6, "$", { fill: "#1b5e20", w: 900, size: 20 }) + "</g>" +
          '<g transform="translate(150 62) rotate(8)"><rect x="-42" y="-24" width="84" height="52" rx="8" fill="#795548" stroke="#4e342e" stroke-width="3"/><rect x="16" y="-4" width="26" height="16" rx="4" fill="#6d4c41" stroke="#4e342e" stroke-width="2"/></g>' +
          txt(115, 124, "You have " + c.amount, { size: 20, w: 900, fill: "#1b5e20" });
        return sv(out);
      case "note":
        out = '<g transform="rotate(-2 115 70)"><rect x="20" y="10" width="190" height="120" rx="4" fill="#fff59d" stroke="#fbc02d" stroke-width="3"/><rect x="100" y="2" width="30" height="16" fill="#ffcc80" opacity=".9"/></g>';
        return sv(out + wrapText(c.text, 115, 22));
      case "people":
        var cols = ["#ec407a", "#42a5f5", "#66bb6a", "#ffa726", "#7e57c2", "#26a69a", "#ef5350", "#5c6bc0"];
        for (i = 0; i < c.count; i++) {
          var x = 25 + (i % 7) * 30, y = 45 + Math.floor(i / 7) * 55;
          out += '<circle cx="' + x + '" cy="' + (y - 12) + '" r="10" fill="#f1c27d"/><path d="M' + (x - 13) + " " + (y + 26) + " Q" + (x - 13) + " " + y + " " + x + " " + y + " Q" + (x + 13) + " " + y + " " + (x + 13) + " " + (y + 26) + 'Z" fill="' + cols[i % cols.length] + '"/>';
        }
        return sv(out + txt(115, 130, c.count + " friends", { size: 18, w: 900 }));
      case "list":
        out = '<rect x="30" y="6" width="170" height="128" rx="6" fill="#fff" stroke="#90a4ae" stroke-width="3"/>';
        c.items.forEach(function (r, k) {
          var y = 42 + k * 34;
          out += '<g transform="translate(62 ' + y + ') scale(.42)">' + propSafe(r[1]) + "</g>" + txt(92, y + 6, r[0], { anchor: "start", size: 17 });
        });
        return sv(out);
      case "doors":
        c.doors.forEach(function (d, k) {
          var x = 42 + k * 73;
          out += '<rect x="' + (x - 27) + '" y="14" width="54" height="96" rx="5" fill="' + d[2] + '" stroke="#0003" stroke-width="3"/><circle cx="' + (x + 16) + '" cy="64" r="3.5" fill="#fff"/>' +
            '<rect x="' + (x - 22) + '" y="20" width="44" height="22" rx="3" fill="#fff" opacity=".9"/>' + txt(x, 36, d[1].replace(" stars", "★"), { size: 14, w: 900 }) +
            txt(x, 128, d[0], { size: 13, w: 900 });
        });
        return sv(out);
      case "stars":
        for (i = 0; i < c.count; i++) out += '<g transform="translate(' + (35 + i * 40) + ' 60) scale(.7)">' + propSafe("star") + "</g>";
        return sv(out + txt(115, 122, c.count + " stars", { size: 20, w: 900, fill: "#f57f17" }));
      case "hearts":
        for (i = 0; i < c.total; i++) {
          var hx = 25 + (i % 5) * 45, hy = 40 + Math.floor(i / 5) * 42;
          var on = i < c.left;
          out += '<g transform="translate(' + hx + " " + hy + ') scale(.62)" opacity="' + (on ? 1 : .25) + '">' + propSafe("heart") + "</g>";
          if (!on) out += '<path d="M' + (hx - 12) + " " + (hy - 12) + " L" + (hx + 12) + " " + (hy + 12) + '" stroke="#555" stroke-width="3"/>';
        }
        return sv(out + txt(115, 132, c.left + " of " + c.total + " hearts left", { size: 16, w: 900, fill: "#c62828" }));
      case "paths":
        c.paths.forEach(function (p, k) {
          var y = 26 + k * 42;
          out += '<rect x="10" y="' + (y - 18) + '" width="210" height="36" rx="8" fill="#f3e5f5" stroke="#ab47bc" stroke-width="2"/>' + txt(22, y + 6, p[0], { anchor: "start", size: 16, w: 900, fill: "#6a1b9a" }) + txt(215, y + 6, p[1], { anchor: "end", size: 15 });
        });
        return sv(out);
      case "table":
        out = '<rect x="20" y="8" width="190" height="124" rx="8" fill="#fff" stroke="#1565c0" stroke-width="3"/><rect x="20" y="8" width="190" height="28" rx="8" fill="#1565c0"/>' + txt(115, 28, "WINS", { fill: "#fff", w: 900, size: 15 });
        c.rows.forEach(function (r, k) { var y = 60 + k * 26; out += txt(36, y, r[0], { anchor: "start", size: 17 }) + txt(194, y, r[1], { anchor: "end", size: 17, w: 900, fill: "#0d47a1" }); });
        return sv(out);
      case "ticket":
        out = '<g transform="rotate(-4 115 70)"><rect x="20" y="30" width="190" height="80" rx="10" fill="#ffca28" stroke="#f57f17" stroke-width="3"/><circle cx="20" cy="70" r="10" fill="#f7fbff"/><circle cx="210" cy="70" r="10" fill="#f7fbff"/><path d="M160 34 V106" stroke="#f57f17" stroke-width="2" stroke-dasharray="5 5"/></g>' +
          txt(90, 62, "GAME DAY", { size: 15, w: 900, fill: "#bf360c" }) + txt(90, 90, "1:00", { size: 26, w: 900 }) + txt(185, 76, "🎟", { size: 22 });
        return sv(out);
      case "clockpic":
        out = '<g transform="translate(115 62)">' + propSafe("bus") + "</g>" + txt(115, 124, "Drive: 45 min", { size: 18, w: 900 });
        return sv(out);
      case "score":
        out = '<rect x="20" y="14" width="190" height="112" rx="10" fill="#111" stroke="#ffeb3b" stroke-width="3"/>' + txt(115, 38, "HALFTIME", { fill: "#ffeb3b", w: 900, size: 14 });
        c.rows.forEach(function (r, k) { var y = 70 + k * 32; out += txt(40, y, r[0], { anchor: "start", size: 20, fill: "#fff" }) + txt(190, y, r[1], { anchor: "end", size: 24, w: 900, fill: "#fff" }); });
        return sv(out);
      case "map":
        var ic = { books: "book", food: "sandwich", sports: "football" };
        c.rows.forEach(function (r, k) {
          var x = 42 + k * 73;
          out += '<rect x="' + (x - 33) + '" y="14" width="66" height="90" rx="8" fill="#fff" stroke="#7e57c2" stroke-width="3"/><g transform="translate(' + x + ' 58) scale(.7)">' + propSafe(ic[r[1]] || "book") + "</g>" + txt(x, 124, r[0], { size: 14, w: 900 });
        });
        return sv(out);
      case "snow":
        out = '<rect x="10" y="6" width="210" height="128" rx="10" fill="#e3f2fd"/>';
        for (i = 0; i < 18; i++) out += txt(22 + (i * 37) % 190, 22 + (i * 23) % 100, "❄", { size: 14, fill: "#64b5f6" });
        out += '<circle cx="115" cy="70" r="40" fill="#fff" stroke="#42a5f5" stroke-width="4"/>' + txt(115, 80, "30°F", { size: 28, w: 900, fill: "#0d47a1" });
        return sv(out);
      case "votes":
        var max = 10;
        c.rows.forEach(function (r, k) {
          var y = 24 + k * 40;
          out += txt(8, y + 6, r[0].replace(" movie", ""), { anchor: "start", size: 14, w: 900 }) + '<rect x="70" y="' + (y - 12) + '" width="' + (r[1] / max * 130) + '" height="26" rx="6" fill="' + ["#ec407a", "#5c6bc0", "#66bb6a"][k] + '"/>' + txt(76 + r[1] / max * 130, y + 6, String(r[1]), { anchor: "start", size: 16, w: 900 });
        });
        return sv(out);
    }
    return "";
  }
  function propSafe(n) { return A.prop(n, 0, 0, 1); }
  function wrapText(s, cx, maxChars) {
    var words = String(s).split(" "), lines = [], line = "";
    words.forEach(function (w) { if ((line + " " + w).trim().length > maxChars) { lines.push(line.trim()); line = w; } else line += " " + w; });
    if (line.trim()) lines.push(line.trim());
    var lh = 22, start = 72 - ((lines.length - 1) * lh) / 2 + 6;
    return lines.map(function (l, i) { return txt(cx, start + i * lh, l, { size: 17, w: 800 }); }).join("");
  }

  /* ---------------- boot ---------------- */
  showHome();
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
  }
  window.JAMES_QUEST = { state: function () { return S; }, startQuest: startQuest, showParent: showParent };
})();
