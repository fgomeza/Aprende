// Dependency-free checks for content and logic. Open tests.html by double-click.
// Progress is replaced by an in-memory fake so the child's saved history is never touched.
(function () {
  var results = [], fails = 0;
  function check(name, ok, detail) {
    results.push({ name: name, ok: !!ok, detail: detail });
    if (!ok) fails++;
  }
  var mem = {};
  Progress.get = function (id) { return mem[id] || { seen: 0, missed: 0, last: '' }; };
  Progress.record = function (id, right) {
    var r = Progress.get(id);
    mem[id] = { seen: r.seen + 1, missed: r.missed + (right ? 0 : 1), last: '2026-01-01' };
  };
  Progress.clear = function () { mem = {}; };

  // ---- Curriculum and topic shape
  var topics = [], seen = {};
  CURRICULUM.forEach(function (g) { g.subjects.forEach(function (s) { s.topics.forEach(function (id) {
    check('El tema existe: ' + id, TOPICS[id]);
    check('Tema sin repetir: ' + id, !seen[id]);
    seen[id] = true;
    if (TOPICS[id]) topics.push(TOPICS[id]);
  }); }); });

  var pids = {};
  function pid(id, where) { check('Id de progreso único: ' + id, !pids[id], where); pids[id] = true; }
  function words(s) { return s.trim().split(/\s+/).length; }

  topics.forEach(function (t) {
    var n = t.id;
    check(n + ': id, título y emoji', t.id && t.title && t.emoji && t.source);
    check(n + ': tiene lecciones', t.lessons && t.lessons.length >= 8, t.lessons && t.lessons.length);
    check(n + ': tiene al menos 10 preguntas', t.quiz && t.quiz.length >= 10, t.quiz && t.quiz.length);
    check(n + ': tiene algo para clasificar', t.sort && t.sort.length >= 1);
    (t.lessons || []).forEach(function (l, i) {
      check(n + ' lección ' + (i + 1) + ': título y 1 a 3 frases', l.emoji && l.title && l.lines.length >= 1 && l.lines.length <= 3, l.title);
      l.lines.forEach(function (s) { check(n + ' lección "' + l.title + '": frase corta', words(s) <= 11, s); });
    });
    t.quiz.forEach(function (q) {
      var name = n + '.' + q.id;
      if (q.vf) {
        check(name + ': V/F con versión verdadera y falsa', Array.isArray(q.vf) &&
          q.vf.some(function (v) { return v[1] === true; }) && q.vf.some(function (v) { return v[1] === false; }));
        q.vf.forEach(function (v) { check(name + ': versión con texto', typeof v[0] === 'string' && v[0].length > 5, v[0]); });
        return;
      }
      var ids = q.choices.map(function (c) { return c[0]; });
      check(name + ': la respuesta está en la lista', ids.indexOf(q.answer) >= 0, q.answer);
      check(name + ': opciones sin repetir', ids.filter(function (x, i) { return ids.indexOf(x) === i; }).length === ids.length);
      check(name + (q.cat ? ': categoría con 2+ opciones' : ': al menos 4 opciones'), q.choices.length >= (q.cat ? 2 : 4), q.choices.length);
      q.choices.forEach(function (c) { check(name + ': opción con texto', typeof c[1] === 'string' && c[1].length > 0); });
    });
    Quiz.quizItems(t).forEach(function (it, k) {
      pid(it.pid, 'quiz');
      var q = t.quiz[k], firsts = {};
      for (var r = 0; r < 12; r++) {
        var a = it.ask(), ids = a.choices.map(function (c) { return c.id; });
        var want = q.vf ? 2 : q.cat ? q.choices.length : 3;
        check(it.pid + ': tiene pregunta y explicación', a.q && a.why);
        check(it.pid + ': la respuesta está entre las opciones', ids.indexOf(a.answer) >= 0, ids.join(','));
        check(it.pid + ': muestra ' + want + ' opciones', ids.length === want, ids.length);
        firsts[ids[0]] = true;
      }
      if (!q.vf && !q.cat) check(it.pid + ': cambia el orden o las opciones', Object.keys(firsts).length > 1);
    });
    (t.sort || []).forEach(function (set) {
      var groups = set.groups.map(function (g) { return g[0]; });
      set.groups.forEach(function (g) { check(n + '.' + set.id + ': grupo con nombre', typeof g[1] === 'string'); });
      check(n + '.' + set.id + ': título, emoji y 2+ grupos', set.title && set.emoji && groups.length >= 2);
      groups.forEach(function (g) {
        var count = set.items.filter(function (i) { return i[3] === g; }).length;
        check(n + '.' + set.id + ': el grupo ' + g + ' tiene 2+ ejemplos', count >= 2, count);
      });
      Quiz.sortItems(t, set).forEach(function (it) {
        pid(it.pid, 'sort');
        check(it.pid + ': su grupo existe', groups.indexOf(it.group) >= 0, it.group);
        check(it.pid + ': texto y emoji', it.text && it.emoji);
      });
    });
    (t.order || []).forEach(function (set) {
      pid(Quiz.orderId(t, set), 'order');
      check(n + '.' + set.id + ': 3+ pasos de texto', set.title && set.emoji && set.steps.length >= 3 &&
        set.steps.every(function (x) { return typeof x === 'string'; }));
    });
  });

  // ---- Facts that must stay correct (README) and kept progress ids
  var m = TOPICS.materia;
  var facts = { fusion: 'solido liquido gana', solidificacion: 'liquido solido pierde', evaporacion: 'liquido gas gana',
    condensacion: 'gas liquido pierde', sublimacion: 'solido gas gana', deposicion: 'gas solido pierde' };
  m.changes.forEach(function (c) {
    check('Dato correcto: ' + c.id, facts[c.id] === [c.from, c.to, c.heat].join(' '), [c.from, c.to, c.heat].join(' '));
  });
  check('Seis cambios de estado', m.changes.length === 6);
  check('Se muestra "Sublimación inversa"', m.changes.filter(function (c) { return c.id === 'deposicion'; })[0].name === 'Sublimación inversa');
  ['materia.nombre.fusion', 'materia.calor.deposicion', 'materia.estado.hielo', 'materia.estado.helio', 'materia.estado.jugo']
    .forEach(function (id) { check('Se conserva el id de progreso ' + id, pids[id]); });

  // ---- Closed lists and V/F are shuffled too
  [TOPICS.materia.quiz.filter(function (q) { return q.cat; })[0], TOPICS.piel.quiz.filter(function (q) { return q.vf; })[0]]
    .forEach(function (q) {
      var firsts = {}, wordings = {};
      for (var r = 0; r < 40; r++) { var a = Quiz.ask(q); firsts[a.choices[0].id] = true; wordings[a.q] = true; }
      check('Se barajan las opciones de ' + q.id, Object.keys(firsts).length > 1);
      if (q.vf) check('Se alternan las versiones de ' + q.id, Object.keys(wordings).length > 1);
    });

  // ---- Missed questions wait for at least two others
  function entry(id) { return { item: { pid: id }, retry: false }; }
  var qu = [entry('a'), entry('b'), entry('c')], sp = [];
  Quiz.requeue(qu, entry('x'), sp);
  check('Repaso: va después de 2 preguntas', qu[2].item.pid === 'x' && qu.length === 4);
  qu = []; sp = [{ pid: 's1' }, { pid: 's2' }, { pid: 's3' }];
  Quiz.requeue(qu, entry('x'), sp);
  check('Repaso: agrega 2 de relleno si no quedan', qu.length === 3 && qu[0].spacer && qu[1].spacer && qu[2].item.pid === 'x' && sp.length === 1);
  qu = [entry('a')]; sp = [];
  Quiz.requeue(qu, entry('x'), sp);
  check('Repaso: sin relleno disponible, va al final', qu[1].item.pid === 'x');

  // ---- Round picking
  var fake = []; for (var i = 0; i < 12; i++) fake.push({ pid: 'x.' + i });
  for (i = 0; i < 6; i++) mem['x.' + i] = { seen: 2, missed: 1, last: '2026-01-01' };
  for (var r = 0; r < 30; r++) {
    var round = Quiz.pickRound(fake, 6), ids = round.map(function (x) { return x.pid; });
    var missed = ids.filter(function (id) { return mem[id]; }).length;
    check('Ronda: 6 sin repetir', round.length === 6 && ids.filter(function (x, k) { return ids.indexOf(x) === k; }).length === 6);
    check('Ronda: al menos 3 fallados', missed >= 3, missed);
  }
  check('Ronda corta si hay pocos', Quiz.pickRound(fake.slice(0, 2), 6).length === 2);
  mem = {};

  // ---- Smoke tests: play every activity of every topic in a hidden box
  var box = document.getElementById('sandbox');
  function click(sel) { var b = box.querySelector(sel); if (b) b.click(); return b; }
  function h1() { var h = box.querySelector('h1'); return h ? h.textContent : ''; }
  function playRound() { // works for Recordar and Clasificar
    for (var k = 0; k < 400; k++) {
      if (/Terminaste/.test(h1())) return true;
      if (box.querySelector('.choice .emoji, .group .emoji')) return 'emoji';
      if (box.querySelector('.choice') && box.querySelector('.emoji')) return 'emoji';
      var opts = box.querySelectorAll('.choice:not(:disabled), .group:not(:disabled)');
      if (opts.length) opts[Math.floor(Math.random() * opts.length)].click();
      else if (!click('.feedback .big')) return false;
    }
    return false;
  }
  topics.forEach(function (t) {
    Object.keys(ACTIVITIES).forEach(function (id) {
      var a = ACTIVITIES[id];
      if (!a.has(t)) return;
      var name = t.id + '/' + id, stop;
      try {
        box.replaceChildren();
        stop = a.render(box, t);
        if (id === 'conocer') {
          for (var k = 0; k < t.lessons.length; k++) click('.row .big:not(.plain)');
          check(name + ': llega al final', /practicar/.test(h1()), h1());
        } else if (id === 'recordar') {
          check(name + ': termina la ronda, sin dibujos en las respuestas', playRound() === true);
        } else if (id === 'clasificar' || id === 'ordenar') {
          var sets = id === 'clasificar' ? t.sort : t.order;
          sets.forEach(function (set, s) {
            if (sets.length > 1) {
              box.replaceChildren(); stop = a.render(box, t);
              box.querySelectorAll('.tile')[s].click();
            }
            if (id === 'clasificar') check(name + ' ' + set.id + ': termina la ronda, sin dibujos en las respuestas', playRound() === true);
            else {
              for (var j = 0; j < 100 && !box.querySelector('.emoji + .line h1, .row .big'); j++) {
                var bs = box.querySelectorAll('.choice');
                if (!bs.length) break;
                bs[Math.floor(Math.random() * bs.length)].click();
              }
              check(name + ' ' + set.id + ': pasos sin dibujos', !box.querySelector('.choice .emoji, .steps .emoji'));
              check(name + ' ' + set.id + ': termina en orden', box.querySelectorAll('.steps li').length === set.steps.length);
              check(name + ' ' + set.id + ': guarda el progreso', mem[Quiz.orderId(t, set)]);
            }
          });
        } else {
          check(name + ': se muestra', box.querySelector('h1'));
        }
      } catch (e) {
        check(name + ': sin errores', false, e.message);
      }
      if (typeof stop === 'function') stop();
    });
  });
  box.replaceChildren();
  Speech.stop();

  // ---- Report
  var list = document.getElementById('results');
  results.filter(function (x) { return !x.ok; }).forEach(function (x) {
    list.append(UI.el('li', { class: 'fail', text: '✗ ' + x.name + (x.detail !== undefined ? ' — ' + x.detail : '') }));
  });
  document.getElementById('summary').textContent = fails ? fails + ' de ' + results.length + ' pruebas fallaron' :
    'Todo bien: ' + results.length + ' pruebas';
  document.title = (fails ? 'FALLA ' : 'OK ') + fails + '/' + results.length;
})();
