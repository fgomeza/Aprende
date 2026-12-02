// Conocer: a path of micro-lessons, one per subtopic. A lesson is that subtopic's few cards,
// a link to its section in the source page, then a short practice round on just that idea.
// "Leer todo el tema" keeps the original reading of every card in order.
window.ACTIVITIES = window.ACTIVITIES || {};
window.ACTIVITIES.conocer = { title: 'Conocer', emoji: '📖',
  has: function (t) { return !!(t.lessons && t.lessons.length); },
  // Set { topic, sub } before navigating here to open that lesson directly ("Leer la lección").
  open: null,
  render: function (root, topic) {
    var el = UI.el;
    var subs = (topic.subs || []).filter(function (s) { return topic.lessons.some(function (l) { return l.sub === s.id; }); });
    var pending = ACTIVITIES.conocer.open;
    ACTIVITIES.conocer.open = null;
    var start = pending && pending.topic === topic.id && subs.filter(function (s) { return s.id === pending.sub; })[0];
    if (start) lesson(start); else path();

    function statusOf(s) {
      var idx = Quiz.index();
      return Stats.status(Stats.mastery(Historial.events(), idx), topic.id, s.id, Stats.sizes(idx)[topic.id + '/' + s.id]);
    }
    function chip(status) {
      var st = Stats.STATUS[status];
      return el('span', { class: 'status ' + status, text: st[0] + ' ' + st[1] });
    }

    // ---- The path
    function path() {
      Speech.stop();
      var h = UI.line('h1', 'Lecciones');
      var list = el('ol', { class: 'path' });
      subs.forEach(function (s, i) {
        list.append(el('li', {}, el('div', { class: 'line' },
          el('button', { type: 'button', class: 'path-row', onclick: function () { lesson(s); } },
            el('span', { class: 'path-num', 'aria-hidden': 'true', text: String(i + 1) }),
            el('span', { class: 'path-name', text: s.name }), chip(statusOf(s))),
          UI.speak(s.name))));
      });
      var all = el('button', { type: 'button', class: 'big plain', text: '📚 Leer todo el tema', onclick: readAll });
      root.replaceChildren(UI.emoji(topic.emoji), h, UI.line('p', 'Una lección corta para cada idea. Al final, practicas.'), list, all);
      h.firstChild.focus();
    }

    // ---- Cards (shared by lessons and "Leer todo")
    // o: { title, source, lastLabel, onDone }
    function cards(list, o) {
      var i = 0;
      show();
      function show() {
        Speech.stop();
        var c = list[i], last = i === list.length - 1;
        var prev = el('button', { type: 'button', class: 'big plain', text: '⬅ Anterior', onclick: function () { i--; show(); } });
        var next = el('button', { type: 'button', class: 'big', text: last ? o.lastLabel : 'Siguiente ➜',
          onclick: function () { if (last) o.onDone(); else { i++; show(); } } });
        prev.disabled = i === 0;
        var body = el('div', { class: 'card lesson' });
        c.lines.forEach(function (l) { body.append(UI.line('p', l)); });
        var h = UI.line('h1', c.title);
        var parts = [el('p', { class: 'count', text: (o.title ? o.title + ' · ' : '') + (i + 1) + ' de ' + list.length }),
          UI.emoji(c.emoji), h, body];
        if (last && o.source) {
          parts.push(el('a', { class: 'source', href: 'contenido/ciencias.html#' + o.source, target: '_blank', rel: 'noopener',
            text: '📄 Ver esto en el material' }));
        }
        parts.push(el('div', { class: 'row' }, prev, next));
        if (c.sub) parts.push(Ask.doubtButton({ topic: topic.id, sub: c.sub, pid: '', lesson: false }));
        root.replaceChildren.apply(root, parts);
        h.firstChild.focus();
      }
    }

    // ---- A micro-lesson: cards, then practice on that subtopic only
    function lesson(s) {
      var entries = Quiz.pool(topic).filter(function (e) { return e.sub === s.id; });
      cards(topic.lessons.filter(function (l) { return l.sub === s.id; }), {
        title: s.name, source: s.source,
        lastLabel: entries.length ? 'Practicar ➜' : 'Terminar ✔',
        onDone: function () { if (entries.length) practice(s, entries); else finished(s); }
      });
    }
    function nextOf(s) { return subs[subs.indexOf(s) + 1] || null; }
    function practice(s, entries) {
      Practice.rounds(root, entries, Practice.showEntry, {
        size: Math.min(4, entries.length),
        doneTitle: '¡Aprendiste: ' + s.name + '!',
        againLabel: 'Practicar otra vez',
        end: function (first, size) { return 'Acertaste ' + first + ' de ' + size + ' a la primera.'; },
        extra: function (row) { endButtons(s, row); }
      });
    }
    function finished(s) {
      Speech.stop();
      var row = el('div', { class: 'row wrap' }), h = UI.line('h1', '¡Leíste: ' + s.name + '!');
      endButtons(s, row);
      root.replaceChildren(UI.emoji('🎉'), h, row);
      h.firstChild.focus();
    }
    function endButtons(s, row) {
      row.classList.add('wrap');
      var n = nextOf(s);
      if (n) row.append(el('button', { type: 'button', class: 'big', text: 'Siguiente lección: ' + n.name, onclick: function () { lesson(n); } }));
      row.append(el('button', { type: 'button', class: 'big plain', text: 'Ver lecciones', onclick: path }));
    }

    // ---- "Leer todo el tema": every card in order, as before
    function readAll() {
      cards(topic.lessons, { lastLabel: 'Terminar ✔', onDone: endAll });
    }
    function endAll() {
      Speech.stop();
      var nav = el('nav', { class: 'menu' });
      ['clasificar', 'ordenar', 'recordar'].forEach(function (id) {
        var a = ACTIVITIES[id];
        if (a && a.has(topic)) nav.append(UI.tile('#/' + topic.id + '/' + id, a.emoji, a.title));
      });
      var again = el('button', { type: 'button', class: 'big plain', text: 'Ver lecciones', onclick: path });
      var h = UI.line('h1', '¡Muy bien! Ahora, a practicar.');
      root.replaceChildren(UI.emoji('🎉'), h, nav, again);
      h.firstChild.focus();
    }
  } };
