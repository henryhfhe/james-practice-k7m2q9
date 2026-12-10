/* Draws prompt levels 0–3 onto choice buttons. Modules 3–5 can use this too. */
(function () {
  var hintTimer = null;

  function clearHint() {
    if (hintTimer) {
      clearTimeout(hintTimer);
      hintTimer = null;
    }
  }

  function listFrom(buttons) {
    var out = [];
    for (var i = 0; i < buttons.length; i++) out.push(buttons[i]);
    return out;
  }

  function apply(buttons, correctId, level, distractorId) {
    clearHint();
    var all = listFrom(buttons);
    var correctBtn = null;
    for (var i = 0; i < all.length; i++) {
      var btn = all[i];
      btn.classList.remove("is-hint", "is-gray", "is-steady");
      btn.disabled = false;
      btn.removeAttribute("data-answer");
      if (btn.getAttribute("data-choice") === correctId) correctBtn = btn;
    }
    if (correctBtn) correctBtn.setAttribute("data-answer", "yes");
    if (level <= 0 || !correctBtn) return;

    if (level === 1) {
      correctBtn.classList.add("is-hint");
      hintTimer = setTimeout(function () {
        correctBtn.classList.remove("is-hint");
      }, 1000);
      return;
    }

    if (level === 2) {
      var keep = {};
      keep[correctId] = true;
      var distractor = distractorId;
      if (!distractor) {
        for (var j = 0; j < all.length; j++) {
          var id = all[j].getAttribute("data-choice");
          if (id !== correctId) {
            distractor = id;
            break;
          }
        }
      }
      if (distractor) keep[distractor] = true;
      var enabled = 0;
      for (var k = 0; k < all.length; k++) {
        var choice = all[k].getAttribute("data-choice");
        if (!keep[choice]) {
          all[k].classList.add("is-gray");
          all[k].disabled = true;
        } else {
          enabled += 1;
        }
      }
      /* Two-option items have nothing left to gray. A steady border keeps
         level 2 more helpful than the one-second hint at level 1. */
      if (all.length <= 2) correctBtn.classList.add("is-steady");
      return;
    }

    for (var n = 0; n < all.length; n++) {
      if (all[n].getAttribute("data-choice") !== correctId) {
        all[n].classList.add("is-gray");
        all[n].disabled = true;
      }
    }
    correctBtn.classList.add("is-steady");
  }

  window.JamesPromptUI = {
    apply: apply,
    clear: clearHint
  };
})();
