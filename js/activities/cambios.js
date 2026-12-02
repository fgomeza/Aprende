// Triangle of states with six tappable arrows.
window.ACTIVITIES = window.ACTIVITIES || {};
window.ACTIVITIES.cambios = { title: 'Cambios', emoji: '🔄',
  has: function (t) { return (t.extras || []).indexOf('cambios') >= 0; },
  render: function (root, topic) {
  var el = UI.el, timer = 0;
  // Position of each state and each arrow button, in % of the board.
  var at = { gas: [50, 11], solido: [13, 88], liquido: [87, 88] };
  var spot = { sublimacion: [11, 45, -60], deposicion: [36, 60, 120], evaporacion: [64, 60, -120],
    condensacion: [89, 45, 60], fusion: [50, 80, 0], solidificacion: [50, 98, 180] };
  var board = el('div', { class: 'board' });
  var info = el('div', { class: 'card info', 'aria-live': 'polite' },
    UI.line('p', 'Toca una flecha.'));
  var mover = el('span', { class: 'mover', 'aria-hidden': 'true' });
  Object.keys(at).forEach(function (k) {
    var s = topic.states[k];
    var b = el('button', { type: 'button', class: 'state', style: 'left:' + at[k][0] + '%;top:' + at[k][1] + '%',
      onclick: function () { choose(b); showState(s); } }, UI.emoji(s.emoji), el('span', { text: s.name }));
    board.append(b);
  });
  topic.changes.forEach(function (c) {
    var p = spot[c.id];
    var b = el('button', { type: 'button', class: 'arrow ' + c.heat, style: 'left:' + p[0] + '%;top:' + p[1] + '%',
      'aria-label': c.name + ': de ' + topic.states[c.from].name + ' a ' + topic.states[c.to].name,
      onclick: function () { choose(b); showChange(c); } },
      el('span', { class: 'tip', style: 'transform:rotate(' + p[2] + 'deg)', text: '➜' }),
      el('span', { text: topic.heat[c.heat][0] }));
    board.append(b);
  });
  board.append(mover);
  var svgNS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  topic.changes.forEach(function (c) {
    var line = document.createElementNS(svgNS, 'polyline'), p = spot[c.id];
    line.setAttribute('points', [at[c.from], p.slice(0, 2), at[c.to]].join(' '));
    line.setAttribute('class', 'link-' + c.heat);
    svg.append(line);
  });
  board.prepend(svg);
  root.append(UI.line('h1', '¿Cómo cambia la materia?'), el('div', { class: 'split' }, board, info));

  function choose(b) {
    board.querySelectorAll('.on').forEach(function (x) { x.classList.remove('on'); });
    b.classList.add('on');
  }
  function showState(s) {
    info.replaceChildren(el('strong', { text: s.emoji + ' ' + s.name }), UI.line('p', s.rule),
      UI.line('p', s.examples.map(function (e) { return e[1]; }).join(', ') + '.'));
  }
  function showChange(c) {
    var f = topic.states[c.from], t = topic.states[c.to], h = topic.heat[c.heat];
    info.replaceChildren(UI.line('h2', c.name),
      el('p', { class: 'path', text: f.emoji + ' ' + f.name + ' ➜ ' + t.emoji + ' ' + t.name }),
      UI.line('p', h[0] + ' ' + h[1] + '.', c.heat), UI.line('p', c.emoji + ' ' + c.example));
    if (c.aliases.length) info.append(UI.line('p', 'También se llama: ' + c.aliases.join(', ') + '.', 'small'));
    info.scrollIntoView({ block: 'nearest' });
    Speech.say(c.name + '. ' + c.example);
    if (!UI.calm() && mover.animate) {
      var pos = function (k) { return { left: at[k][0] + '%', top: at[k][1] + '%' }; };
      mover.getAnimations().forEach(function (a) { a.cancel(); });
      mover.textContent = f.emoji;
      mover.animate([Object.assign({ opacity: 1 }, pos(c.from)), Object.assign({ opacity: 1 }, pos(c.to))],
        { duration: 1100, easing: 'ease-in-out' });
      clearTimeout(timer);
      timer = setTimeout(function () { mover.textContent = t.emoji; }, 600);
    }
  }
  return function () { clearTimeout(timer); };
} };
