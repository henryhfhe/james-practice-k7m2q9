/* Session flow, prompt hierarchy, records, and moving between levels.
   Only a correct answer at prompt level 0 counts as independent.
   Level changes look at the last 10 trials that started at prompt level 0
   on the current level. Teaching trials are saved, but they do not move
   the level — new items start at prompt 3, and counting those as failures
   would push the level back down on the same day. */
(function () {
  var session = null;
  var trial = null;
  var view = null;
  var phase = "idle";
  var idleTimer = null;

  function stamp(date) {
    function pad(n) { return (n < 10 ? "0" : "") + n; }
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate()) +
      " " + pad(date.getHours()) + ":" + pad(date.getMinutes()) + ":" + pad(date.getSeconds());
  }

  function round1(n) {
    if (!isFinite(n) || n < 0) return 0;
    return Math.round(n * 10) / 10;
  }

  function stopIdle() {
    if (idleTimer) {
      clearInterval(idleTimer);
      idleTimer = null;
    }
  }

  function appEl() {
    return document.getElementById("app");
  }

  function leave() {
    stopIdle();
    JamesAudio.stop();
    if (view) {
      view.destroy();
      view = null;
    }
    trial = null;
    phase = "idle";
    session = null;
  }

  function hiddenMap(flags) {
    var map = {};
    flags.forEach(function (flag) {
      if (flag.hidden) map[flag.id] = true;
    });
    return map;
  }

  function poolFor(level) {
    var list = [];
    session.module.questions.forEach(function (question) {
      if (question.level === level && !session.hidden[question.id]) list.push(question);
    });
    session.custom.forEach(function (question) {
      if (question.moduleId === session.module.id && question.level === level && !session.hidden[question.id]) {
        list.push(question);
      }
    });
    list.sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    return list;
  }

  function speakCurrent() {
    if (!session.settings.tts || !trial) return;
    var text = trial.current >= 3 ? trial.question.answerSpeak : trial.question.speak;
    JamesAudio.speak(text, session.settings.ttsRate);
  }

  function markPrompt(level) {
    var stage = document.getElementById("stage");
    if (stage) stage.setAttribute("data-prompt", String(level));
  }

  function bumpPrompt(fromIdle) {
    trial.clean = false;
    if (trial.current < 3) {
      trial.current = JamesRules.clampPrompt(trial.current + 1);
      trial.highest = Math.max(trial.highest, trial.current);
      markPrompt(trial.current);
      if (view) view.setPromptLevel(trial.current);
      if (trial.current === 3) speakCurrent();
    } else if (fromIdle) {
      markPrompt(trial.current);
    }
  }

  function startIdle() {
    stopIdle();
    var anchor = Date.now();
    var slotsFired = 0;
    idleTimer = setInterval(function () {
      if (phase !== "answer" || !trial) return;
      var elapsed = Date.now() - anchor;
      var due = Math.min(3, Math.floor(elapsed / 3000));
      while (slotsFired < due) {
        slotsFired += 1;
        trial.timeout3s += 1;
        bumpPrompt(true);
      }
      if (elapsed >= 10000 && phase === "answer") showHelp();
    }, 200);
  }

  function showHelp() {
    if (phase !== "answer") return;
    phase = "help";
    stopIdle();
    trial.timeout10s += 1;
    trial.pauseStarted = Date.now();
    var help = document.getElementById("help");
    if (help) help.hidden = false;
  }

  function resumeHelp() {
    if (phase !== "help" || !trial) return;
    if (trial.pauseStarted) {
      trial.pausedMs += Date.now() - trial.pauseStarted;
      trial.pauseStarted = null;
    }
    var help = document.getElementById("help");
    if (help) help.hidden = true;
    phase = "answer";
    startIdle();
  }

  function showFeedback(text) {
    var feedback = document.getElementById("feedback");
    var line = document.getElementById("feedback-text");
    if (line) line.textContent = text;
    if (feedback) feedback.hidden = false;
  }

  function hideFeedback() {
    var feedback = document.getElementById("feedback");
    if (feedback) feedback.hidden = true;
  }

  function hooks() {
    return {
      previewStarted: function () {
        if (!trial.startedAt) trial.startedAt = Date.now();
        speakCurrent();
      },
      stimulusReady: function () {
        if (!trial.readyAt) trial.readyAt = Date.now();
        phase = "answer";
        startIdle();
      },
      onClick: function () {
        if (phase !== "answer" || !trial) return;
        if (trial.firstClickAt == null) {
          trial.firstClickAt = Date.now();
          trial.pausedBeforeClick = trial.pausedMs;
        }
        startIdle();
      },
      onCorrect: onCorrect,
      onWrong: onWrong
    };
  }

  function onWrong() {
    if (phase !== "answer" || !trial) return;
    phase = "preview";
    trial.clean = false;
    trial.current = JamesRules.clampPrompt(trial.current + 1);
    trial.highest = Math.max(trial.highest, trial.current);
    markPrompt(trial.current);
    stopIdle();
    JamesAudio.stop();
    if (view) view.restart(trial.current);
  }

  function onCorrect() {
    if (phase !== "answer" || !trial) return;
    phase = "feedback";
    stopIdle();
    JamesAudio.stop();
    if (session.settings.cue) JamesAudio.cue();
    showFeedback("Yes, " + trial.question.yes + ".");
    window.setTimeout(finishTrial, 1000);
  }

  function finishTrial() {
    if (!trial || !session) return;
    var now = Date.now();
    var reaction = 0;
    if (trial.firstClickAt && trial.readyAt) {
      reaction = (trial.firstClickAt - trial.readyAt - (trial.pausedBeforeClick || 0)) / 1000;
    }
    var duration = 0;
    if (trial.startedAt) {
      duration = (now - trial.startedAt - trial.pausedMs) / 1000;
    }
    var independent = !!(trial.clean && trial.initial === 0 && trial.highest === 0);
    var record = {
      timestamp: stamp(new Date()),
      moduleId: session.module.id,
      moduleLabel: "Module " + session.module.number,
      level: session.state.level,
      questionId: trial.question.id,
      prompt: trial.question.prompt,
      correctAnswer: trial.question.yes,
      highestPrompt: trial.highest,
      initialPrompt: trial.initial,
      independent: independent,
      reactionSec: round1(reaction),
      timeout3s: trial.timeout3s,
      timeout10s: trial.timeout10s,
      durationSec: round1(duration)
    };

    var presented = trial.initial;
    var previous = session.state.prompts[trial.question.id] || {
      level: JamesRules.NEW_ITEM_PROMPT,
      streak: 0
    };
    var nextPrompt = JamesRules.applyTrialResult(
      { level: presented, streak: previous.streak || 0 },
      { clean: trial.clean, highest: trial.highest }
    );
    session.state.prompts[trial.question.id] = nextPrompt;
    var levelNow = session.state.level;
    var cursor = session.state.cursorByLevel[levelNow] || 0;
    var pool = poolFor(levelNow);
    if (pool.length) {
      session.state.cursorByLevel[levelNow] = (cursor + 1) % pool.length;
    }

    JamesDB.addTrial(record).then(function () {
      return JamesDB.getTrials();
    }).then(function (trials) {
      if (!session.state.locked) {
        var probes = [];
        trials.forEach(function (row) {
          if (row.moduleId === session.module.id && row.level === levelNow && row.initialPrompt === 0) {
            probes.push(!!row.independent);
          }
        });
        session.state.level = JamesRules.decideLevelChange(levelNow, false, probes);
      }
      return JamesDB.saveModuleState(session.state);
    }).then(function () {
      session.index += 1;
      askNext();
    }).catch(function () {
      session.index += 1;
      askNext();
    });
  }

  function begin(question) {
    var stored = session.state.prompts[question.id] || {
      level: JamesRules.NEW_ITEM_PROMPT,
      streak: 0
    };
    var scheduled = JamesRules.clampPrompt(stored.level);
    trial = {
      question: question,
      initial: scheduled,
      current: scheduled,
      highest: scheduled,
      clean: true,
      timeout3s: 0,
      timeout10s: 0,
      startedAt: null,
      readyAt: null,
      firstClickAt: null,
      pausedMs: 0,
      pausedBeforeClick: 0,
      pauseStarted: null
    };
    phase = "preview";
    hideFeedback();
    var stage = document.getElementById("stage");
    stage.setAttribute("data-level", String(question.level));
    stage.setAttribute("data-qid", question.id);
    stage.setAttribute("data-module", session.module.id);
    markPrompt(scheduled);
    var progress = document.getElementById("progress");
    if (progress) progress.textContent = (session.index + 1) + " of " + session.length;
    if (view) view.destroy();
    view = session.module.mount(stage, question, scheduled, hooks());
  }

  function askNext() {
    if (!session) return;
    if (session.index >= session.length) {
      finishSession();
      return;
    }
    var level = session.state.level;
    var pool = poolFor(level);
    if (!pool.length) {
      showEmpty();
      return;
    }
    var cursor = session.state.cursorByLevel[level] || 0;
    begin(pool[cursor % pool.length]);
  }

  function showEmpty() {
    phase = "done";
    stopIdle();
    if (view) view.destroy();
    appEl().innerHTML = "";
    var screen = document.createElement("main");
    screen.className = "screen";
    var title = document.createElement("h1");
    title.textContent = "No questions";
    var note = document.createElement("p");
    note.className = "sub";
    note.textContent = "This level has no questions.";
    var home = document.createElement("button");
    home.type = "button";
    home.className = "home-btn";
    home.textContent = "Home";
    home.addEventListener("click", function () {
      leave();
      JamesApp.showStart();
    });
    screen.appendChild(title);
    screen.appendChild(note);
    screen.appendChild(home);
    appEl().appendChild(screen);
  }

  function finishSession() {
    phase = "done";
    stopIdle();
    JamesAudio.stop();
    if (view) {
      view.destroy();
      view = null;
    }
    trial = null;
    var settings = session.settings;
    JamesDB.getRewards().then(function (rewards) {
      var src;
      var nextCursor;
      if (rewards.length) {
        var index = settings.rewardCursor % rewards.length;
        src = URL.createObjectURL(rewards[index].blob);
        nextCursor = index + 1;
      } else {
        var defs = ["dog", "flower", "cake"];
        var at = settings.rewardCursor % defs.length;
        src = JamesImages.src(defs[at]);
        nextCursor = at + 1;
      }
      return JamesDB.saveSettings({ rewardCursor: nextCursor }).then(function () {
        return src;
      });
    }).then(function (src) {
      drawDone(src);
    }).catch(function () {
      drawDone(JamesImages.src("dog"));
    });
  }

  function drawDone(src) {
    appEl().innerHTML = "";
    var screen = document.createElement("main");
    screen.className = "screen";
    var title = document.createElement("h1");
    title.className = "done-title";
    title.textContent = "All done";
    var photo = document.createElement("img");
    photo.className = "reward";
    photo.src = src;
    photo.alt = "";
    var home = document.createElement("button");
    home.type = "button";
    home.className = "home-btn";
    home.textContent = "Home";
    home.addEventListener("click", function () {
      leave();
      JamesApp.showStart();
    });
    screen.appendChild(title);
    screen.appendChild(photo);
    screen.appendChild(home);
    appEl().appendChild(screen);
  }

  function showPracticeShell() {
    appEl().innerHTML = "";
    var screen = document.createElement("main");
    screen.className = "screen practice";
    var progress = document.createElement("p");
    progress.className = "progress";
    progress.id = "progress";
    var stage = document.createElement("div");
    stage.id = "stage";
    var feedback = document.createElement("div");
    feedback.id = "feedback";
    feedback.className = "overlay";
    feedback.hidden = true;
    var check = document.createElement("div");
    check.className = "check";
    check.setAttribute("aria-hidden", "true");
    check.innerHTML = '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="46" fill="none" stroke="#2c6b4f" stroke-width="6"></circle><path d="M38 62 L54 78 L84 46" fill="none" stroke="#2c6b4f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
    var line = document.createElement("p");
    line.id = "feedback-text";
    line.className = "yes-line";
    feedback.appendChild(check);
    feedback.appendChild(line);
    var help = document.createElement("div");
    help.id = "help";
    help.className = "overlay";
    help.hidden = true;
    var helpTitle = document.createElement("p");
    helpTitle.className = "help-title";
    helpTitle.textContent = "Need help?";
    var cont = document.createElement("button");
    cont.type = "button";
    cont.className = "home-btn";
    cont.textContent = "Continue";
    cont.addEventListener("click", resumeHelp);
    help.appendChild(helpTitle);
    help.appendChild(cont);
    screen.appendChild(progress);
    screen.appendChild(stage);
    appEl().appendChild(screen);
    appEl().appendChild(feedback);
    appEl().appendChild(help);
  }

  function start(moduleId) {
    if (session) return Promise.resolve();
    var module = JamesRegistry.get(moduleId);
    if (!module) return Promise.resolve();
    return Promise.all([
      JamesDB.getSettings(),
      JamesDB.getModuleState(moduleId),
      JamesDB.getFlags(),
      JamesDB.getQuestions()
    ]).then(function (parts) {
      session = {
        module: module,
        settings: parts[0],
        state: parts[1],
        hidden: hiddenMap(parts[2]),
        custom: parts[3],
        index: 0,
        length: parts[0].sessionLength
      };
      showPracticeShell();
      askNext();
    });
  }

  window.JamesEngine = {
    start: start,
    leave: leave
  };
})();
