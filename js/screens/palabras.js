// "Mis palabras" (#/palabras): the glossary words the child has earned. A word unlocks the first
// time one of its questions is answered right (any day, practice or exam). Locked words are only
// counted, so the screen doesn't give answers away.
window.SCREENS = window.SCREENS || {};
window.Palabras = (function () {
  var el = UI.el;
  function rightPids() {
    var out = Object.create(null);
    Historial.events().forEach(function (e) { if (e[2] === 1) out[e[1]] = true; });
    return out;
  }
  // { topicId: { unlocked: [term], locked: n } }
  function status() {
    var right = rightPids(), out = {};
    CURRICULUM.forEach(function (g) { g.subjects.forEach(function (s) { s.topics.forEach(function (id) {
      var t = TOPICS[id], r = out[id] = { unlocked: [], locked: 0 };
      (t.terms || []).forEach(function (w) {
        if (w.quiz.some(function (q) { return right[id + '.' + q]; })) r.unlocked.push(w); else r.locked++;
      });
    }); }); });
    return out;
  }
  function render(root) {
    Speech.stop();
    var st = status(), h = UI.line('h1', 'Mis palabras'), total = 0, have = 0;
    Object.keys(st).forEach(function (id) { have += st[id].unlocked.length; total += st[id].unlocked.length + st[id].locked; });
    var parts = [UI.emoji('📒'), h, UI.line('p', 'Tienes ' + have + ' de ' + total + ' palabras. Responde bien una pregunta para ganar su palabra.')];
    Object.keys(st).forEach(function (id) {
      var t = TOPICS[id], r = st[id];
      parts.push(UI.line('h2', t.emoji + ' ' + t.title + ' · ' + r.unlocked.length + ' de ' + (r.unlocked.length + r.locked)));
      if (r.unlocked.length) {
        var dl = el('dl', { class: 'words' });
        r.unlocked.forEach(function (w) {
          dl.append(el('dt', {}, UI.line('span', w.word)), el('dd', {}, UI.line('span', w.def + (w.alias ? ' ' + w.alias : ''))));
        });
        parts.push(dl);
      }
      if (r.locked) {
        parts.push(el('p', { class: 'small locked', text: '🔒 ' + (r.locked === 1 ? 'Te falta 1 palabra.' : 'Te faltan ' + r.locked + ' palabras.') + ' ' }, el('a', { href: '#/' + id, text: 'Practicar ' + t.title })));
      }
    });
    root.replaceChildren.apply(root, parts);
    h.firstChild.focus();
  }
  return { render: render, status: status };
})();
window.SCREENS.palabras = { title: 'Mis palabras', emoji: '📒', render: function (root) { Palabras.render(root); } };
