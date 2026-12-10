/* Module registry.
   Modules 3, 4, and 5 are not in this version.
   To add one later:
   1. Build a question list in the same shape as Module 1 or 2.
   2. Write a mount() view. Call hooks.previewStarted, hooks.stimulusReady,
      hooks.onClick, hooks.onCorrect, and hooks.onWrong.
   3. Use JamesPromptUI.apply for prompt levels 0–3.
   4. Call JamesRegistry.register(module).
   The start screen, session, records, and parent page pick up whatever is registered.
*/
(function () {
  var modules = [];

  window.JamesRegistry = {
    register: function (mod) {
      modules.push(mod);
    },
    all: function () {
      return modules.slice();
    },
    get: function (id) {
      for (var i = 0; i < modules.length; i++) {
        if (modules[i].id === id) return modules[i];
      }
      return null;
    }
  };
})();
