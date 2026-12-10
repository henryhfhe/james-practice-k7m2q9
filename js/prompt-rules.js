/* Prompt fading and level-change rules. Shared by the app and the unit tests. */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  root.JamesRules = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  var NEW_ITEM_PROMPT = 0;

  function clampPrompt(level) {
    if (level < 0) return 0;
    if (level > 3) return 3;
    return level;
  }

  /* Two clean successes at the scheduled prompt lower it by one next time.
     A success that needed extra help stores the higher prompt that worked,
     so the next try still gives enough help. */
  function applyTrialResult(state, outcome) {
    var level = clampPrompt(state.level);
    var streak = state.streak || 0;
    if (outcome.clean) {
      streak += 1;
      if (streak >= 2) {
        level = clampPrompt(level - 1);
        streak = 0;
      }
    } else {
      streak = 0;
      level = clampPrompt(Math.max(level, outcome.highest));
    }
    return { level: level, streak: streak };
  }

  /* Last 10 probe results (true = independent). Teaching trials are omitted
     by the caller. More than 90% moves up. Less than 60% moves down. */
  function decideLevelChange(currentLevel, locked, probeResults) {
    if (locked) return currentLevel;
    if (!probeResults || probeResults.length < 10) return currentLevel;
    var last = probeResults.slice(probeResults.length - 10);
    var correct = 0;
    for (var i = 0; i < last.length; i++) {
      if (last[i]) correct += 1;
    }
    var rate = correct / 10;
    if (rate > 0.9 && currentLevel < 5) return currentLevel + 1;
    if (rate < 0.6 && currentLevel > 1) return currentLevel - 1;
    return currentLevel;
  }

  return {
    NEW_ITEM_PROMPT: NEW_ITEM_PROMPT,
    clampPrompt: clampPrompt,
    applyTrialResult: applyTrialResult,
    decideLevelChange: decideLevelChange
  };
});
