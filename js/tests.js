// Dependency-free checks for content and logic. Open tests.html by double-click.
// Progress and Historial are replaced by in-memory fakes so the child's saved history is never touched.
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
  var realHistorial = Historial;
  window.Historial = realHistorial.create(null);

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
        var count = set.items.filter(function (i) { return i[2] === g; }).length;
        check(n + '.' + set.id + ': el grupo ' + g + ' tiene 2+ ejemplos', count >= 2, count);
      });
      Quiz.sortItems(t, set).forEach(function (it) {
        pid(it.pid, 'sort');
        check(it.pid + ': su grupo existe', groups.indexOf(it.group) >= 0, it.group);
        check(it.pid + ': texto, sin dibujo', it.text && !('emoji' in it) && typeof it.group === 'string');
      });
      set.items.forEach(function (i) {
        check(n + '.' + set.id + '.' + i[0] + ': forma [id, texto, grupo, porqué?]', (i.length === 3 || i.length === 4) && groups.indexOf(i[2]) >= 0, i.join('|'));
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

  // ---- Clasificar: sorted examples stay in their group as words, never pictures
  (function () {
    var t = TOPICS.fuerza, set = t.sort.filter(function (x) { return x.id === 'maquinas'; })[0];
    var items = Quiz.sortItems(t, set), polea = items.filter(function (i) { return i.pid === 'fuerza.sort.maquinas.polea'; })[0];
    var host = document.createElement('div'), placed = Object.create(null);
    Ask.sort(host, set, polea, set.groups, placed, {});
    check('Clasificar: el ejemplo no tiene dibujo', !host.querySelector('.emoji'));
    host.querySelector('.group[data-id="simple"]').click();
    var chips = host.querySelectorAll('.group[data-id="simple"] .chip');
    check('Clasificar: la palabra queda en su grupo', chips.length === 1 && chips[0].textContent === 'La polea', chips.length);
    var host2 = document.createElement('div'), tractor = items.filter(function (i) { return i.pid === 'fuerza.sort.maquinas.tractor'; })[0];
    Ask.sort(host2, set, tractor, set.groups, placed, {});
    check('Clasificar: las palabras siguen en la ronda', host2.querySelectorAll('.group[data-id="simple"] .chip').length === 1);
    host2.querySelector('.group[data-id="simple"]').click();
    check('Clasificar: un error no agrega palabras', host2.querySelectorAll('.chip').length === 1);
    Speech.stop();
  })();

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


  // ---- Subtopics and reserved ids
  topics.forEach(function (t) {
    check(t.id + ': tiene subtemas', t.subs && t.subs.length >= 2);
    check(t.id + ': no usa un id reservado', !SCREENS[t.id]);
    var count = {}, subIds = (t.subs || []).map(function (s) { return s.id; });
    (t.subs || []).forEach(function (s) {
      check(t.id + '/' + s.id + ': nombre', typeof s.name === 'string' && s.name.length > 2);
      s.quiz.forEach(function (id) { count[id] = (count[id] || 0) + 1; });
    });
    t.quiz.forEach(function (q) { check(t.id + '.' + q.id + ': en un solo subtema', count[q.id] === 1, count[q.id]); });
    Object.keys(count).forEach(function (id) {
      check(t.id + ': el subtema nombra una pregunta que existe: ' + id, t.quiz.some(function (q) { return q.id === id; }));
    });
    (t.sort || []).concat(t.order || []).forEach(function (set) {
      check(t.id + '.' + set.id + ': su subtema existe', subIds.indexOf(set.sub) >= 0, set.sub);
    });
    Quiz.pool(t).forEach(function (e) { check(e.pid + ': tiene subtema y etiqueta', e.sub && e.label); });
  });
  var idx = Quiz.index();
  // Every question, as Examen and "Practicar mis errores" show it, draws its answers.
  Object.keys(idx).forEach(function (pid) {
    var host = document.createElement('div');
    try {
      Practice.showEntry(host, idx[pid], { onAnswer: function () {}, onNext: function () {} });
      check(pid + ': se muestra con respuestas', host.querySelector('.choice, .group'));
    } catch (e) { check(pid + ': se muestra sin errores', false, e.message); }
  });
  Speech.stop();
  check('Índice con todas las preguntas', Object.keys(idx).length === Object.keys(pids).length, Object.keys(idx).length + ' / ' + Object.keys(pids).length);

  // ---- Exam building and scoring
  var ids = topics.map(function (t) { return t.id; });
  for (var r2 = 0; r2 < 20; r2++) {
    var pick = UI.shuffle(ids).slice(0, 2 + (r2 % 3)), n = [20, 25, 35, 50][r2 % 4];
    var exam = Exam.build(pick, n), eids = exam.map(function (e) { return e.pid; });
    var want = Math.min(n, Exam.maxFor(pick));
    check('Examen: ' + want + ' preguntas', exam.length === want, exam.length);
    check('Examen: sin repetir', eids.filter(function (x, k) { return eids.indexOf(x) === k; }).length === eids.length);
    check('Examen: solo de los temas elegidos', exam.every(function (e) { return pick.indexOf(e.topic) >= 0; }));
    var per = pick.map(function (id) { return exam.filter(function (e) { return e.topic === id; }).length; });
    var full = pick.map(function (id) { return Quiz.pool(TOPICS[id]).length; });
    var balanced = per.every(function (c, k) { return c === full[k] || Math.max.apply(null, per) - c <= 1; });
    check('Examen: temas equilibrados', balanced, per.join('/'));
    check('Examen: Ordenar vale 2', exam.every(function (e) { return e.max === (e.kind === 'order' ? 2 : 1); }));
  }
  check('Examen: mínimo 20 preguntas y 2 temas', Exam.MIN_QUESTIONS === 20 && Exam.MIN_TOPICS === 2);
  var sc = Exam.score([{ pts: 1, max: 1 }, { pts: 0, max: 1 }, { pts: 1, max: 2 }, { pts: 2, max: 2 }]);
  check('Nota: 4 de 6 = 67, aprobado', sc.points === 4 && sc.max === 6 && sc.nota === 67 && sc.pass);
  check('Nota: 64 no aprueba, 65 sí', !Exam.score([{ pts: 64, max: 100 }]).pass && Exam.score([{ pts: 65, max: 100 }]).pass);
  check('Nota: sin preguntas es 0', Exam.score([]).nota === 0);

  // ---- Exam circles layout
  [[50, 1000, 1000, 25, 2], [50, 600, 1000, 13, 4], [50, 380, 1000, 9, 6], [20, 1000, 1000, 20, 1], [45, 700, 1000, 15, 3],
    [50, 100, 1000, 5, 10], [50, 100, 600, 9, 6], [5, 10, 1000, 1, 5]].forEach(function (c) {
    var l = Exam.trackLayout(c[0], c[1], c[2]);
    check('Círculos: ' + c[0] + ' en ' + c[1] + 'px de alto y ' + c[2] + ' de ancho → ' + c[3] + ' filas × ' + c[4],
      l.rows === c[3] && l.cols === c[4], l.rows + ' × ' + l.cols);
    check('Círculos: caben todos', l.rows * l.cols >= c[0]);
  });
  for (var hh = 50; hh <= 1400; hh += 37) {
    var l2 = Exam.trackLayout(50, hh, 1200), fitRows = Math.max(1, Math.floor((hh + 6) / 40));
    check('Círculos: no pasan de la altura con ' + hh + 'px', l2.rows <= fitRows || l2.cols * 40 - 6 > 0.4 * 1200 - 40, l2.rows + ' > ' + fitRows);
    check('Círculos: columnas balanceadas con ' + hh + 'px', l2.rows * l2.cols - 50 < l2.cols);
  }

  // ---- Stats
  var fakeIdx = {
    'a.1': { topic: 'a', sub: 's1', kind: 'quiz', label: 'Uno' }, 'a.2': { topic: 'a', sub: 's1', kind: 'sort', label: 'Dos' },
    'a.3': { topic: 'a', sub: 's2', kind: 'order', label: 'Tres' }
  };
  var ev = [['2026-01-01', 'a.1', 1, 'p'], ['2026-01-02', 'a.1', 0, 'p'], ['2026-03-01', 'a.2', 1, 'e'],
    ['2026-03-02', 'a.3', 0, 'p'], ['2026-03-02', 'a.3', 0, 'e'], ['2026-03-03', 'a.3', 1, 'p'], ['2026-03-03', 'zz', 1, 'p']];
  var st = Stats.summarize(ev, fakeIdx);
  check('Stats: ignora preguntas desconocidas', st.all.total === 6);
  check('Stats: por tema', st.topics.a.right === 3 && st.topics.a.total === 6);
  check('Stats: por subtema y fuente', st.subs['a/s1'].total === 3 && st.subs['a/s1'].p.total === 2 && st.subs['a/s1'].e.total === 1);
  check('Stats: por actividad', st.activities.recordar.total === 2 && st.activities.examen.total === 2 && st.activities.ordenar.total === 2);
  check('Stats: última fecha', st.items['a.3'].last === '2026-03-03');
  check('Stats: filtro de 2 semanas', Stats.filterEvents(ev, Stats.since(14, '2026-03-10')).length === 5);
  check('Stats: desde = 14 días antes', Stats.since(14, '2026-03-10') === '2026-02-24');
  check('Stats: más flojo primero, con 3+ respuestas', Stats.weakest(st, 3).map(function (x) { return x.sub; }).join() === 's2,s1');
  check('Stats: estrellas', Stats.stars(95) === 3 && Stats.stars(65) === 2 && Stats.stars(64) === 1 && Stats.stars(10) === 0 && Stats.stars(null) === 0);
  check('Stats: más falladas', Stats.mostMissed(st, 'a')[0].pid === 'a.3');

  // ---- Historial storage rules (fake storage, never the real one)
  function fakeStore(init) {
    var data = Object.assign({}, init);
    return { getItem: function (k) { return k in data ? data[k] : null; }, setItem: function (k, v) { data[k] = v; }, data: data };
  }
  var h1s = realHistorial.create(fakeStore({ 'aprende.log.v1': '{bad', 'aprende.examenes.v1': '{"v":1,"exams":[{"nope":1}]}' }));
  check('Historial: datos malos se ignoran', h1s.events().length === 0 && h1s.exams().length === 0);
  var h2s = realHistorial.create(fakeStore({ 'aprende.log.v1': JSON.stringify({ v: 1, e: [['2026-01-01', 'x', 1, 'p'], ['bad', 'x', 1, 'p'], ['2026-01-01', 'x', 2, 'p']] }) }));
  check('Historial: solo eventos válidos', h2s.events().length === 1);
  var fs = fakeStore({}), h3s = realHistorial.create(fs);
  for (var q2 = 0; q2 < realHistorial.limits.events + 5; q2++) h3s.log('x', true, 'p');
  check('Historial: límite de eventos', h3s.events().length === realHistorial.limits.events &&
    JSON.parse(fs.data['aprende.log.v1']).e.length === realHistorial.limits.events);
  check('Historial: examen inválido no se guarda', h3s.saveExam({ topics: [], points: 5, max: 2, nota: 1, answers: [] }) === false);
  check('Historial: examen válido se guarda', h3s.saveExam({ topics: ['piel'], points: 1, max: 2, nota: 50,
    answers: [{ pid: 'piel.organo', pts: 1, max: 1 }, { pid: 'piel.tacto', pts: 0, max: 1 }] }) === true && h3s.exams().length === 1);
  var blocked = { getItem: function () { throw new Error('blocked'); }, setItem: function () { throw new Error('blocked'); } };
  var h4s = realHistorial.create(blocked);
  h4s.log('x', true, 'e');
  check('Historial: almacenamiento bloqueado usa memoria', h4s.events().length === 1);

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
      if (box.querySelector('.ask .emoji')) return 'emoji';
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

  function saved0() {
    var a = Examen.current() ? [] : (Historial.exams()[0] || { answers: [] }).answers.map(function (x) { return x.pid; });
    return a.filter(function (x, k) { return a.indexOf(x) === k; });
  }
  // ---- Smoke: a whole exam, its report, practicing mistakes, then Mis resultados
  try {
    Examen.reset();
    box.replaceChildren();
    SCREENS.examen.render(box);
    var tg = box.querySelectorAll('.toggle');
    tg[0].click();
    var startBtn = Array.prototype.filter.call(box.querySelectorAll('button'), function (b) { return /Empezar/.test(b.textContent); })[0];
    check('Examen: botón desactivado con 1 tema', startBtn.disabled);
    tg[2].click(); tg[3].click();
    check('Examen: botón activo con 3 temas', !startBtn.disabled);
    var minusB = box.querySelector('[aria-label="Menos preguntas"]');
    check('Examen: no baja de 20', minusB.disabled && /20 preguntas/.test(box.querySelector('.count-out').textContent));
    startBtn.click();
    var total = box.querySelectorAll('.track li').length, sawAll = false, kinds = {};
    check('Examen: un círculo por pregunta', total === 20, total);
    var trk = box.querySelector('.track');
    if (matchMedia('(min-width:560px)').matches) {
      check('Examen 20: los círculos caben en la altura', trk.getBoundingClientRect().bottom <= innerHeight && trk.scrollHeight <= trk.clientHeight,
        Math.round(trk.getBoundingClientRect().bottom) + ' / ' + innerHeight);
    }
    for (var k2 = 0; k2 < 3000; k2++) {
      if (/Tu nota/.test(h1())) break;
      var goB = box.querySelector('.feedback .big');
      if (goB) {
        if (/Ver mi nota/.test(goB.textContent)) {
          sawAll = !box.querySelector('.track li.pending');
          check('Examen: hay verdes o rojos', box.querySelectorAll('.track li.right, .track li.wrong, .track li.partial').length === total);
        }
        goB.click(); continue;
      }
      var cur = Examen.current() && Examen.current().items[Examen.current().i];
      if (cur) kinds[cur.kind] = true;
      var os = box.querySelectorAll('.ask .choice:not(:disabled), .ask .group:not(:disabled)');
      if (!os.length) break;
      os[Math.floor(Math.random() * os.length)].click();
    }
    check('Examen: llega al informe', /Tu nota/.test(h1()), h1());
    check('Examen: todos los círculos respondidos', sawAll);
    check('Examen: no repite preguntas', saved0().length === total);
    var rows = box.querySelectorAll('details.rev');
    check('Informe: una fila por pregunta', rows.length === total, rows.length);
    check('Informe: verde o rojo en cada fila', Array.prototype.every.call(rows, function (d) { return /right|wrong|partial/.test(d.className); }));
    rows[0].querySelector('summary').click(); rows[1].querySelector('summary').click();
    check('Informe: solo una abierta', box.querySelectorAll('details.rev[open]').length === 1 && rows[1].open);
    check('Informe: se guardó el examen', Historial.exams().length === 1);
    var saved = Historial.exams()[0];
    check('Informe: nota coherente', saved.nota === Exam.score(saved.answers).nota && saved.answers.length === total);
    var practiceB = Array.prototype.filter.call(box.querySelectorAll('button'), function (b) { return /Practicar mis errores/.test(b.textContent); })[0];
    if (practiceB) {
      practiceB.click();
      for (k2 = 0; k2 < 3000 && !/Repasaste/.test(h1()); k2++) {
        var go2 = box.querySelector('.feedback .big');
        if (go2) { go2.click(); continue; }
        var os2 = box.querySelectorAll('.ask .choice:not(:disabled), .ask .group:not(:disabled)');
        if (!os2.length) break;
        os2[Math.floor(Math.random() * os2.length)].click();
      }
      check('Practicar mis errores: termina', /Repasaste/.test(h1()), h1());
    }
    // 45 questions: two columns, 23 + 22, no scrolling
    Examen.reset(); box.replaceChildren(); SCREENS.examen.render(box);
    Array.prototype.forEach.call(box.querySelectorAll('.toggle'), function (b) { b.click(); });
    for (k2 = 0; k2 < 5; k2++) box.querySelector('[aria-label="Más preguntas"]').click();
    Array.prototype.filter.call(box.querySelectorAll('button'), function (b) { return /Empezar/.test(b.textContent); })[0].click();
    var t45 = box.querySelector('.track'), lis = t45.children, lefts = {};
    Array.prototype.forEach.call(lis, function (li) { lefts[li.offsetLeft] = true; });
    check('Examen 45: 45 círculos', lis.length === 45, lis.length);
    if (matchMedia('(min-width:560px)').matches) {
      var rowsSet = +t45.style.getPropertyValue('--rows');
      check('Examen 45: caben en la altura, sin desplazamiento', t45.getBoundingClientRect().bottom <= innerHeight && t45.scrollHeight <= t45.clientHeight,
        Math.round(t45.getBoundingClientRect().bottom) + ' / ' + innerHeight);
      check('Examen 45: columnas según las filas', Object.keys(lefts).length === Math.ceil(45 / rowsSet), Object.keys(lefts).length + ' cols, ' + rowsSet + ' filas');
      check('Examen 45: el círculo siguiente a la primera columna abre la segunda',
        lis[rowsSet - 1].offsetLeft === lis[0].offsetLeft && lis[rowsSet].offsetLeft > lis[0].offsetLeft && lis[rowsSet].offsetTop === lis[0].offsetTop);
    } else {
      check('Examen 45: pantalla angosta, los círculos van en filas', Object.keys(lefts).length > 2 && !t45.style.getPropertyValue('--rows'));
    }
    Examen.reset();
    // Mis resultados with that exam and some practice events
    Object.keys(idx).slice(0, 40).forEach(function (pid, k) { Historial.log(pid, k % 3 !== 0, k % 2 ? 'p' : 'e'); });
    box.replaceChildren();
    Resultados.setRange('todo');
    SCREENS.resultados.render(box);
    check('Resultados: muestra temas', box.querySelectorAll('.how-row').length === topics.length);
    check('Resultados: muestra el gráfico', box.querySelector('svg.chart .bar-mark'));
    check('Resultados: estrellas con texto', box.querySelector('.stars[aria-label]'));
    check('Resultados: detalle para adultos', box.querySelectorAll('details.adult-topic').length >= 1);
    var twoW = Array.prototype.filter.call(box.querySelectorAll('.toggle-f'), function (b) { return /2 semanas/.test(b.textContent); })[0];
    twoW.click();
    check('Resultados: filtro de 2 semanas', twoW.isConnected === false && box.querySelector('.toggle-f[aria-pressed=true]').textContent.indexOf('2 semanas') >= 0);
    box.querySelector('.exam-row').click();
    check('Resultados: abre un examen', /Tu nota/.test(h1()));
    window.Historial = realHistorial.create(null);
    box.replaceChildren(); Resultados.setRange('todo');
    SCREENS.resultados.render(box);
    check('Resultados: vacío sin datos', /Todavía no hay resultados/.test(box.textContent));
  } catch (e) {
    check('Examen y resultados: sin errores', false, e.message + ' ' + (e.stack || '').split('\n')[1]);
  }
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
