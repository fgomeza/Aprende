// Guided lesson: one short card per screen, before practicing.
window.ACTIVITIES = window.ACTIVITIES || {};
window.ACTIVITIES.conocer = { title: 'Conocer', emoji: '📖',
  has: function (t) { return !!(t.lessons && t.lessons.length); },
  render: function (root, topic) {
    var el = UI.el, cards = topic.lessons, i = 0;

    function show() {
      Speech.stop();
      var c = cards[i], last = i === cards.length - 1;
      var prev = el('button', { type: 'button', class: 'big plain', text: '⬅ Anterior', onclick: function () { i--; show(); } });
      var next = el('button', { type: 'button', class: 'big', text: last ? 'Terminar ✔' : 'Siguiente ➜',
        onclick: function () { if (last) end(); else { i++; show(); } } });
      prev.disabled = i === 0;
      var body = el('div', { class: 'card lesson' });
      c.lines.forEach(function (l) { body.append(UI.line('p', l)); });
      var h = UI.line('h1', c.title);
      root.replaceChildren(el('p', { class: 'count', text: (i + 1) + ' de ' + cards.length }),
        UI.emoji(c.emoji), h, body, el('div', { class: 'row' }, prev, next));
      h.firstChild.focus();
    }
    function end() {
      Speech.stop();
      var nav = el('nav', { class: 'menu' });
      ['clasificar', 'ordenar', 'recordar'].forEach(function (id) {
        var a = ACTIVITIES[id];
        if (a && a.has(topic)) nav.append(UI.tile('#/' + topic.id + '/' + id, a.emoji, a.title));
      });
      var again = el('button', { type: 'button', class: 'big plain', text: 'Leer otra vez', onclick: function () { i = 0; show(); } });
      var h = UI.line('h1', '¡Muy bien! Ahora, a practicar.');
      root.replaceChildren(UI.emoji('🎉'), h, nav, again);
      h.firstChild.focus();
    }
    show();
  } };
