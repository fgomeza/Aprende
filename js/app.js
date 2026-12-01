// Home screen and hash navigation (#/ or #/actividad), so the Back button works.
(function () {
  var app = document.getElementById('app'), topic = window.TOPICS.materia, cleanup = null;
  var el = UI.el, order = ['cambios', 'explorar', 'recordar'];

  function home(root) {
    var nav = el('nav', { class: 'menu' });
    order.forEach(function (id) {
      var a = ACTIVITIES[id];
      nav.append(el('div', { class: 'line' },
        el('a', { class: 'tile', href: '#/' + id }, UI.emoji(a.emoji), el('span', { text: a.title })), UI.speak(a.title)));
    });
    root.append(UI.line('h1', topic.title), nav, parents());
  }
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
    Speech.stop();
    var id = location.hash.replace(/^#\//, ''), known = order.indexOf(id) >= 0;
    var a = known ? ACTIVITIES[id] : null, root = el('section', { class: 'screen ' + (known ? id : 'home') });
    app.replaceChildren();
    if (a) app.append(el('a', { class: 'back', href: '#/', text: '⬅ Inicio' }));
    app.append(root);
    document.title = (a ? a.title + ' · ' : '') + topic.title;
    cleanup = (a ? a.render(root, topic) : home(root)) || null;
    scrollTo(0, 0);
    var h = root.querySelector('h1');
    if (h) h.focus({ preventScroll: true });
  }
  addEventListener('hashchange', route);
  route();
})();
