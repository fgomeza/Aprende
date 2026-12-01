// Read-aloud with an on-device Spanish voice (no network). Buttons stay hidden without one.
window.Speech = (function () {
  var synth = window.speechSynthesis, voice = null;
  var prefer = ['es-cr', 'es-mx', 'es-us', 'es-419'];
  function rank(v) {
    var i = prefer.indexOf(v.lang.toLowerCase().replace('_', '-'));
    return i < 0 ? 99 : i;
  }
  function pick() {
    var list = synth.getVoices().filter(function (v) { return /^es\b|^es_/i.test(v.lang) && v.localService; });
    list.sort(function (a, b) { return rank(a) - rank(b); });
    voice = list[0] || null;
    document.documentElement.classList.toggle('has-voice', !!voice);
  }
  if (synth) { pick(); if (synth.addEventListener) synth.addEventListener('voiceschanged', pick); }
  return {
    say: function (text) {
      if (!voice) return;
      synth.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.voice = voice; u.lang = voice.lang; u.rate = 0.9;
      synth.speak(u);
    },
    stop: function () { if (synth) synth.cancel(); }
  };
})();
