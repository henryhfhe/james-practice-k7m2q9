/* Draws prompt levels 0–3 onto choice buttons. Every picture stays in color.
   Level 1: a calm border for one second.
   Level 2: the same border stays, and every picture can still be tapped.
   Level 3: the border stays. Other pictures do not take taps, and they
   look the same as any other picture. Modules 3–5 can use this too. */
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

  function apply(buttons, correctId, level) {
    clearHint();
    var all = listFrom(buttons);
    var correctBtn = null;
    for (var i = 0; i < all.length; i++) {
      var btn = all[i];
      btn.classList.remove("is-hint", "is-gray", "is-steady", "is-quiet");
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

    correctBtn.classList.add("is-steady");
    if (level < 3) return;

    for (var n = 0; n < all.length; n++) {
      if (all[n] !== correctBtn) all[n].classList.add("is-quiet");
    }
  }

  window.JamesPromptUI = {
    apply: apply,
    clear: clearHint
  };
})();
