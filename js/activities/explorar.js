// Water particles driven by temperature. Solid-gas changes are not possible here.
window.ACTIVITIES = window.ACTIVITIES || {};
window.ACTIVITIES.explorar = { title: 'Explorar', emoji: '🔬',
  has: function (t) { return (t.extras || []).indexOf('explorar') >= 0; },
  render: function (root, topic) {
  var el = UI.el, temp = -20, MIN = -20, MAX = 120, STEP = 20, N = 36;
  var cv = el('canvas', { width: 480, height: 280, 'aria-hidden': 'true' }), ctx = cv.getContext('2d');
  var info = el('div', { class: 'card info', 'aria-live': 'polite' });
  var range = el('input', { type: 'range', min: MIN, max: MAX, step: STEP, value: temp, 'aria-label': 'Temperatura' });
  var cold = el('button', { type: 'button', class: 'big cold', text: '❄️ Enfriar', onclick: function () { set(temp - STEP); } });
  var hot = el('button', { type: 'button', class: 'big warm', text: '🔥 Calentar', onclick: function () { set(temp + STEP); } });
  range.addEventListener('input', function () { set(+range.value); });
  root.append(UI.line('h1', 'Calienta y enfría el agua'), cv, info, range, el('div', { class: 'row' }, cold, hot));

  var ps = [], state, raf = 0, reduced = UI.calm();
  for (var i = 0; i < N; i++) ps.push({ x: 0, y: 0, vx: Math.random() - .5, vy: Math.random() - .5 });
  function stateOf(t) { return t < 0 ? 'solido' : t < 100 ? 'liquido' : 'gas'; }
  function home(i, s) {
    if (s === 'solido') return [150 + (i % 9) * 23, 190 + Math.floor(i / 9) * 23];
    if (s === 'liquido') return [26 + (i % 18) * 25, 225 + Math.floor(i / 18) * 28];
    return [30 + (i % 9) * 52, 35 + Math.floor(i / 9) * 70];
  }
  function set(t) {
    var old = state;
    temp = Math.max(MIN, Math.min(MAX, t)); range.value = temp; state = stateOf(temp);
    cold.disabled = temp === MIN; hot.disabled = temp === MAX;
    range.setAttribute('aria-valuetext', temp + ' grados');
    if (old !== state) {
      var s = topic.states[state], order = ['solido', 'liquido', 'gas'];
      // A fast slider drag can skip liquid: name the step that led to the current state.
      var a = order.indexOf(old), b = order.indexOf(state), from = old && order[b > a ? b - 1 : b + 1];
      var c = old && topic.changes.find(function (x) { return x.from === from && x.to === state; });
      info.replaceChildren(el('strong', { text: s.emoji + ' ' + s.name }), UI.line('p', s.rule));
      if (c) info.append(UI.line('p', '¡' + c.name + '! ' + topic.heat[c.heat][1] + '.', c.heat));
      if (state === 'gas') info.append(UI.line('p', topic.steamNote, 'small'));
    }
    thermo.textContent = temp + ' °C';
    if (reduced) { place(); draw(); }
  }
  function place() { ps.forEach(function (p, i) { var h = home(i, state); p.x = h[0]; p.y = h[1]; }); }
  function draw() {
    ctx.clearRect(0, 0, 480, 280);
    ctx.fillStyle = { solido: '#2b6cb0', liquido: '#2f9bd8', gas: '#8a7bd1' }[state];
    ps.forEach(function (p) { ctx.beginPath(); ctx.arc(p.x, p.y, 10, 0, 7); ctx.fill(); });
  }
  function tick(now) {
    ps.forEach(function (p, i) {
      var h = home(i, state);
      if (state === 'solido') {
        p.x += (h[0] + Math.sin(now / 60 + i * 2) * 2 - p.x) * .15;
        p.y += (h[1] + Math.cos(now / 70 + i * 3) * 2 - p.y) * .15;
      } else if (state === 'liquido') {
        // Slide past each other: each particle drifts along the bottom of the container.
        var tx = 240 + Math.sin(now / 2200 + i * 1.7) * 220;
        p.x += (tx - p.x) * .05; p.y += (h[1] + Math.sin(now / 400 + i) * 8 - p.y) * .08;
      } else {
        var sp = Math.hypot(p.vx, p.vy) || 1;
        p.x += p.vx / sp * 3.5; p.y += p.vy / sp * 3.5;
        if (p.x < 10 || p.x > 470) { p.vx = Math.abs(p.vx) * (p.x < 10 ? 1 : -1); p.x = p.x < 10 ? 10 : 470; }
        if (p.y < 10 || p.y > 270) { p.vy = Math.abs(p.vy) * (p.y < 10 ? 1 : -1); p.y = p.y < 10 ? 10 : 270; }
      }
    });
    draw(); raf = requestAnimationFrame(tick);
  }
  var thermo = el('p', { class: 'thermo' });
  range.before(thermo);
  set(temp); place(); draw();
  if (!reduced) raf = requestAnimationFrame(tick);
  return function () { cancelAnimationFrame(raf); };
} };
