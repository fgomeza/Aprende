// Small DOM helpers shared by the activities.
window.UI = {
  el: function (tag, props) {
    var n = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      if (k === 'class') n.className = props[k];
      else if (k === 'onclick') n.addEventListener('click', props[k]);
      else if (k === 'text') n.textContent = props[k];
      else n.setAttribute(k, props[k]);
    });
    for (var i = 2; i < arguments.length; i++) if (arguments[i]) n.append(arguments[i]);
    return n;
  },
  speak: function (text) {
    return UI.el('button', { class: 'speak', type: 'button', text: '🔊', 'aria-label': 'Escuchar: ' + text,
      onclick: function () { Speech.say(text); } });
  },
  line: function (tag, text, cls) {
    return UI.el('div', { class: 'line ' + (cls || '') }, UI.el(tag, { text: text, tabindex: '-1' }), UI.speak(text));
  },
  emoji: function (e) { return UI.el('span', { class: 'emoji', 'aria-hidden': 'true', text: e }); },
  // Big tile: a link when `go` is a string, otherwise a button calling `go`.
  tile: function (go, emoji, text) {
    var props = typeof go === 'string' ? { class: 'tile', href: go } : { type: 'button', class: 'tile', onclick: go };
    return UI.el('div', { class: 'line' },
      UI.el(typeof go === 'string' ? 'a' : 'button', props, UI.emoji(emoji), UI.el('span', { text: text })), UI.speak(text));
  },
  // Lets the child pick one of several sets (Clasificar, Ordenar).
  chooser: function (root, title, sets, onPick) {
    Speech.stop();
    var nav = UI.el('div', { class: 'menu' });
    sets.forEach(function (s) { nav.append(UI.tile(function () { onPick(s); }, s.emoji, s.title)); });
    var h = UI.line('h1', title);
    root.replaceChildren(h, nav);
    h.firstChild.focus();
  },
  calm: function () { return matchMedia('(prefers-reduced-motion: reduce)').matches; },
  shuffle: function (a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
};
