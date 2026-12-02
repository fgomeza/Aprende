// "Mi examen" (#/mision): the optional exam date and topics. Without them the app works as always.
window.SCREENS = window.SCREENS || {};
window.SCREENS.mision = { title: 'Mi examen', emoji: '📅', render: function (root) {
  var el = UI.el, m = Mision.get(), chosen = Object.create(null);
  m.topics.forEach(function (id) { chosen[id] = true; });
  var all = [];
  CURRICULUM.forEach(function (g) { g.subjects.forEach(function (s) { s.topics.forEach(function (id) { all.push(TOPICS[id]); }); }); });

  var h = UI.line('h1', 'Mi examen');
  var date = el('input', { type: 'date', id: 'mision-fecha', class: 'date', value: m.date });
  var pick = el('div', { class: 'pick' }), toggles = [];
  all.forEach(function (t) {
    var b = el('button', { type: 'button', class: 'toggle', onclick: function () { chosen[t.id] = !chosen[t.id]; paint(); } },
      UI.emoji(t.emoji), el('span', { text: t.title }), el('span', { class: 'check', 'aria-hidden': 'true' }));
    toggles.push([t, b]);
    pick.append(b);
  });
  var status = el('p', { class: 'small', role: 'status' });
  var save = el('button', { type: 'button', class: 'big', text: 'Guardar', onclick: function () {
    Mision.set({ date: date.value, topics: all.filter(function (t) { return chosen[t.id]; }).map(function (t) { return t.id; }) });
    location.hash = '#/';
  } });
  var clear = el('button', { type: 'button', class: 'big plain', text: 'Quitar fecha y temas', onclick: function () {
    Mision.clear();
    location.hash = '#/';
  } });
  function paint() {
    toggles.forEach(function (p) {
      var on = !!chosen[p[0].id];
      p[1].setAttribute('aria-pressed', on ? 'true' : 'false');
      p[1].querySelector('.check').textContent = on ? '✓' : '';
    });
    var n = all.filter(function (t) { return chosen[t.id]; }).length;
    status.textContent = n ? n + (n === 1 ? ' tema elegido.' : ' temas elegidos.') : 'Sin temas elegidos: cuentan todos.';
  }
  root.replaceChildren(UI.emoji('📅'), h,
    UI.line('p', 'Es opcional. Con la fecha, "Hoy" te ayuda a llegar preparado.'),
    el('label', { for: 'mision-fecha', class: 'label', text: '¿Cuándo es tu examen?' }), date,
    UI.line('h2', '¿Qué temas entran?'), UI.line('p', 'Si no eliges ninguno, cuentan todos.', 'small'), pick, status,
    el('div', { class: 'row wrap' }, save, clear));
  paint();
  h.firstChild.focus();
} };
