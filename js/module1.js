(function () {
  function choiceButton(opt) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "choice";
    button.setAttribute("data-choice", opt.id);
    if (opt.image) {
      var img = document.createElement("img");
      img.src = JamesImages.src(opt.image);
      img.alt = "";
      img.draggable = false;
      button.appendChild(img);
    } else {
      button.classList.add("word");
      button.textContent = opt.label;
    }
    return button;
  }

  function mount(container, question, promptLevel, hooks) {
    var alive = true;
    var level = promptLevel;

    function distractor() {
      for (var i = 0; i < question.options.length; i++) {
        if (question.options[i].id !== question.correct) return question.options[i].id;
      }
      return null;
    }

    function paint() {
      JamesPromptUI.apply(
        container.querySelectorAll(".choice"),
        question.correct,
        level,
        distractor()
      );
    }

    function build() {
      container.innerHTML = "";
      var title = document.createElement("h2");
      title.className = "prompt-word";
      if (question.kind === "picture-to-word") {
        title.textContent = "What is this?";
        container.appendChild(title);
        var photo = document.createElement("img");
        photo.className = "big-photo";
        photo.src = JamesImages.src(question.image);
        photo.alt = "";
        photo.draggable = false;
        container.appendChild(photo);
      } else {
        title.textContent = question.prompt;
        container.appendChild(title);
      }

      var choices = document.createElement("div");
      choices.className = "choices" + (question.kind === "picture-to-word" ? " words" : "");
      question.options.forEach(function (opt) {
        var button = choiceButton(opt);
        button.addEventListener("click", function () {
          if (!alive || button.disabled || button.classList.contains("is-gray")) return;
          hooks.onClick();
          if (opt.id === question.correct) hooks.onCorrect();
          else hooks.onWrong();
        });
        choices.appendChild(button);
      });
      container.appendChild(choices);
      paint();
    }

    build();
    hooks.previewStarted();
    hooks.stimulusReady();

    return {
      setPromptLevel: function (next) {
        level = next;
        paint();
      },
      restart: function (next) {
        level = next;
        build();
        hooks.previewStarted();
        hooks.stimulusReady();
      },
      destroy: function () {
        alive = false;
        JamesPromptUI.clear();
        container.innerHTML = "";
      }
    };
  }

  JamesRegistry.register({
    id: "words",
    number: 1,
    title: "Words and pictures",
    buttonLabel: "Words",
    levelHelp: {
      1: "Two pictures. Common words. The pictures look very different.",
      2: "Three pictures from the same group.",
      3: "Action words and describing words.",
      4: "Two-word phrases. The other pictures change only one word.",
      5: "A picture is shown. He chooses the word."
    },
    questions: JAMES_M1_QUESTIONS,
    mount: mount
  });
})();
