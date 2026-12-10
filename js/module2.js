(function () {
  function mount(container, question, promptLevel, hooks) {
    var alive = true;
    var level = promptLevel;
    var step = 0;
    var revealed = false;
    var instructionTimer = null;
    var instructionEl = null;
    var choicesEl = null;

    function currentId() {
      return question.steps[step];
    }

    function distractor() {
      var remaining = {};
      for (var i = step; i < question.steps.length; i++) remaining[question.steps[i]] = true;
      for (var j = 0; j < question.options.length; j++) {
        var id = question.options[j].id;
        if (!remaining[id]) return id;
      }
      for (var k = 0; k < question.options.length; k++) {
        if (question.options[k].id !== currentId()) return question.options[k].id;
      }
      return null;
    }

    function paint() {
      if (!revealed || !choicesEl) return;
      JamesPromptUI.apply(choicesEl.querySelectorAll(".choice"), currentId(), level, distractor());
      for (var i = 0; i < step; i++) {
        var done = choicesEl.querySelector('[data-choice="' + question.steps[i] + '"]');
        if (done) done.classList.add("is-done");
      }
    }

    function reveal() {
      if (!alive) return;
      revealed = true;
      if (!question.holdInstruction && instructionEl) instructionEl.classList.add("is-hidden");
      if (choicesEl) choicesEl.hidden = false;
      paint();
      hooks.stimulusReady();
    }

    function build() {
      if (instructionTimer) clearTimeout(instructionTimer);
      container.innerHTML = "";
      revealed = false;
      instructionEl = document.createElement("h2");
      instructionEl.className = "instruction";
      instructionEl.textContent = question.prompt;
      container.appendChild(instructionEl);

      choicesEl = document.createElement("div");
      choicesEl.className = "choices";
      question.options.forEach(function (opt) {
        var button = document.createElement("button");
        button.type = "button";
        button.className = "choice";
        button.setAttribute("data-choice", opt.id);
        var img = document.createElement("img");
        img.src = JamesImages.src(opt.image);
        img.alt = "";
        img.draggable = false;
        button.appendChild(img);
        button.addEventListener("click", function () {
          if (!alive || !revealed || button.disabled || button.classList.contains("is-gray")) return;
          var doneAlready = false;
          for (var i = 0; i < step; i++) {
            if (question.steps[i] === opt.id) doneAlready = true;
          }
          if (doneAlready) {
            hooks.onClick();
            return;
          }
          hooks.onClick();
          if (opt.id === question.steps[step]) {
            step += 1;
            if (step >= question.steps.length) hooks.onCorrect();
            else paint();
          } else {
            hooks.onWrong();
          }
        });
        choicesEl.appendChild(button);
      });
      container.appendChild(choicesEl);

      if (question.holdInstruction) {
        reveal();
      } else {
        choicesEl.hidden = true;
        instructionTimer = setTimeout(reveal, 2000);
      }
    }

    build();
    hooks.previewStarted();

    return {
      setPromptLevel: function (next) {
        level = next;
        paint();
      },
      restart: function (next) {
        level = next;
        step = 0;
        build();
        hooks.previewStarted();
      },
      destroy: function () {
        alive = false;
        if (instructionTimer) clearTimeout(instructionTimer);
        JamesPromptUI.clear();
        container.innerHTML = "";
      }
    };
  }

  JamesRegistry.register({
    id: "directions",
    number: 2,
    title: "Follow directions",
    buttonLabel: "Directions",
    levelHelp: {
      1: "One step. The words stay on the screen.",
      2: "One step. The words disappear after 2 seconds.",
      3: "Two steps, in order.",
      4: "Two steps with a color or a size.",
      5: "Three steps, in order."
    },
    questions: JAMES_M2_QUESTIONS,
    mount: mount
  });
})();
