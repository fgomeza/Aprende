// Screens and hash navigation, so the Back button works:
// #/ (topics), #/<topic> (its activities), #/<topic>/<activity>,
// and the screens in SCREENS: #/examen, #/resultados, #/repaso, #/mision, #/palabras (no topic may use those ids).
(function () {
  var app = document.getElementById('app'), cleanup = null, el = UI.el;
  var ORDER = ['conocer', 'clasificar', 'ordenar', 'recordar', 'mezclado', 'cambios', 'explorar', 'hoja'];
  var LEGACY = ['cambios', 'explorar', 'recordar']; // routes from before topics existed

  // Grade and subject headings only appear once there is more than one of them.
  function groups() {
    var out = [];
    CURRICULUM.forEach(function (g) {
      g.subjects.forEach(function (s) {
        out.push({ label: s.name + ' · ' + g.name, topics: s.topics.map(function (id) { return TOPICS[id]; }) });
      });
    });
    return out;
  }
  var listed = Object.create(null), own = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
  groups().forEach(function (g) { g.topics.forEach(function (t) { listed[t.id] = t; }); });

  function activitiesFor(t) {
    return ORDER.filter(function (id) { return ACTIVITIES[id] && ACTIVITIES[id].has(t); });
  }
  function home(root) {
    var gs = groups();
    root.append(UI.line('h1', '¿Qué quieres aprender?'), Hoy.section());
    gs.forEach(function (g) {
      if (gs.length > 1) root.append(UI.line('h2', g.label));
      var nav = el('nav', { class: 'menu' });
      g.topics.forEach(function (t) { nav.append(UI.tile('#/' + t.id, t.emoji, t.title)); });
      root.append(nav);
    });
    var more = el('nav', { class: 'menu more', 'aria-label': 'Examen y resultados' });
    ['examen', 'resultados', 'palabras'].forEach(function (id) { more.append(UI.tile('#/' + id, SCREENS[id].emoji, SCREENS[id].title)); });
    root.append(more);
  }
  function topicHome(root, t) {
    var nav = el('nav', { class: 'menu' });
    activitiesFor(t).forEach(function (id) {
      nav.append(UI.tile('#/' + t.id + '/' + id, ACTIVITIES[id].emoji, ACTIVITIES[id].title));
    });
    root.append(UI.emoji(t.emoji), UI.line('h1', t.title), nav);
  }
  // "Para adultos" with "Borrar progreso". Not shown for now (home() doesn't append it);
  // kept so it can come back by adding `root.append(parents())` to home().
  function parents() {
    var box = el('details', { class: 'parents' }, el('summary', { text: 'Para adultos' }));
    var area = el('div');
    function ask() {
      area.replaceChildren(el('p', { text: '¿Borrar todo el progreso?' }), el('div', { class: 'row' },
        el('button', { type: 'button', class: 'big plain', text: 'Cancelar', onclick: idle }),
        el('button', { type: 'button', class: 'big', id: 'confirm-clear', text: 'Sí, borrar', onclick: function () {
          Progress.clear(); idle(); area.append(el('p', { role: 'status', text: 'Progreso borrado.' }));
        } })));
    }
    function idle() {
      area.replaceChildren(el('button', { type: 'button', class: 'big plain', id: 'clear', text: 'Borrar progreso', onclick: ask }));
    }
    idle(); box.append(area);
    return box;
  }
  function route() {
    if (cleanup) cleanup();
    cleanup = null;
    Speech.stop();
    var parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (parts.length === 1 && !listed[parts[0]] && LEGACY.indexOf(parts[0]) >= 0) {
      return location.replace('#/materia/' + parts[0]);
    }
    var sc = parts.length === 1 && own(SCREENS, parts[0]) ? SCREENS[parts[0]] : null;
    var t = sc ? null : listed[parts[0]] || null, id = parts[1], a = t && id && own(ACTIVITIES, id) ? ACTIVITIES[id] : null;
    var bad = parts.length > 2 || (parts.length && !t && !sc) || (id && !(a && a.has(t)));
    if (bad) return location.replace('#/');

    var root = el('section', { class: 'screen ' + (sc ? parts[0] : a ? id : t ? 'topic' : 'home') });
    app.replaceChildren();
    if (a) app.append(el('a', { class: 'back', href: '#/' + t.id, text: '⬅ ' + t.title }));
    else if (t || sc) app.append(el('a', { class: 'back', href: '#/', text: '⬅ Inicio' }));
    app.append(root);
    document.title = [(a || sc) && (a || sc).title, t && t.title, 'Aprende'].filter(Boolean).join(' · ');
    if (sc) cleanup = sc.render(root) || null;
    else if (a) cleanup = a.render(root, t) || null;
    else if (t) topicHome(root, t);
    else home(root);
    scrollTo(0, 0);
    var h = root.querySelector('h1');
    if (h) h.focus({ preventScroll: true });
  }
  addEventListener('hashchange', route);
  route();
})();
