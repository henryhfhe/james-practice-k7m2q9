/* Sound is off unless a parent turns it on. The cue is a short soft tone. */
(function () {
  var ctx = null;

  function audioContext() {
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      var resumed = ctx.resume();
      if (resumed && resumed.catch) resumed.catch(function () {});
    }
    return ctx;
  }

  function cue() {
    var audio = audioContext();
    if (!audio) return;
    var osc = audio.createOscillator();
    var gain = audio.createGain();
    osc.type = "sine";
    osc.frequency.value = 494;
    var now = audio.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.025, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  function speak(text, rate) {
    if (!window.speechSynthesis || !text) return;
    window.speechSynthesis.cancel();
    var utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = rate || 0.7;
    utterance.pitch = 1;
    utterance.lang = "en-US";
    utterance.volume = 0.85;
    var voices = window.speechSynthesis.getVoices();
    for (var i = 0; i < voices.length; i++) {
      if (voices[i].lang && voices[i].lang.toLowerCase().indexOf("en") === 0) {
        utterance.voice = voices[i];
        break;
      }
    }
    window.setTimeout(function () {
      window.speechSynthesis.speak(utterance);
    }, 40);
  }

  function stop() {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  }

  if (window.speechSynthesis) {
    window.speechSynthesis.onvoiceschanged = function () {};
  }

  window.JamesAudio = {
    unlock: function () { audioContext(); },
    cue: cue,
    speak: speak,
    stop: stop
  };
})();
