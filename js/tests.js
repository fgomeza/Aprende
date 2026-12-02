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
  Progress.record = function (id, right, src, given, exam) {
    if (window.Historial) Historial.log(id, right, src, given, exam); // like the real Progress.record
    var r = Progress.get(id);
    mem[id] = { seen: r.seen + 1, missed: r.missed + (right ? 0 : 1), last: '2026-01-01' };
    if (window.Repaso) Repaso.record(id, right); // like the real Progress.record
  };
  Progress.clear = function () { mem = {}; };
  var realHistorial = Historial, realRepaso = Repaso, realMision = Mision;
  window.Historial = realHistorial.create(null);
  window.Repaso = realRepaso.create(null);
  window.Mision = realMision.create(null);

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
      check(n + ' lección "' + l.title + '": tiene un subtema que existe', (t.subs || []).some(function (s) { return s.id === l.sub; }), l.sub);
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
  // Micro-lessons: each subtopic with cards has at most 5, and a source anchor in the material
  topics.forEach(function (t) {
    (t.subs || []).forEach(function (s) {
      var n = t.lessons.filter(function (l) { return l.sub === s.id; }).length;
      if (n) check(t.id + '/' + s.id + ': lección corta (1 a 5 tarjetas)', n <= 5, n);
      check(t.id + '/' + s.id + ': enlace al material', /^[a-z]+-[a-z-]+$/.test(s.source || ''), s.source);
    });
  });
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

  // ---- Mastery: right on 2 different days, 80 % last answers right, enough questions seen
  var mIdx = { 'a.1': { topic: 'a', sub: 's' }, 'a.2': { topic: 'a', sub: 's' }, 'a.3': { topic: 'a', sub: 's' }, 'a.4': { topic: 'a', sub: 's' } };
  function stOf(ev) { return Stats.status(Stats.mastery(ev, mIdx), 'a', 's', 4); }
  check('Dominio: sin respuestas es Nuevo', stOf([]) === 'nuevo');
  check('Dominio: un mismo día no alcanza', stOf([['2026-01-01', 'a.1', 1, 'p'], ['2026-01-01', 'a.2', 1, 'p'], ['2026-01-01', 'a.3', 1, 'p']]) === 'aprendiendo');
  check('Dominio: dos días y todo bien es Dominado', stOf([['2026-01-01', 'a.1', 1, 'p'], ['2026-01-01', 'a.2', 1, 'p'], ['2026-01-03', 'a.3', 1, 'p']]) === 'dominado');
  check('Dominio: con pocas preguntas vistas no alcanza', stOf([['2026-01-01', 'a.1', 1, 'p'], ['2026-01-03', 'a.1', 1, 'p']]) === 'aprendiendo');
  check('Dominio: cuenta la última respuesta', stOf([['2026-01-01', 'a.1', 1, 'p'], ['2026-01-01', 'a.2', 1, 'p'], ['2026-01-03', 'a.3', 1, 'p'], ['2026-01-04', 'a.1', 0, 'p']]) === 'aprendiendo');
  check('Dominio: un tema de 1 pregunta se domina con esa', Stats.status(Stats.mastery([['2026-01-01', 'a.1', 1, 'p'], ['2026-01-02', 'a.1', 1, 'e']], mIdx), 'a', 's', 1) === 'dominado');
  check('Dominio: tamaños por subtema', Stats.sizes(mIdx)['a/s'] === 4);

  // ---- Fair options: within a question, no option is much longer than another
  topics.forEach(function (t) {
    t.quiz.forEach(function (q) {
      if (q.vf || typeof q.choices === 'function') return;
      var L = q.choices.map(function (c) { return c[1]; });
      var ch = L.map(function (x) { return x.length; }), w = L.map(function (x) { return x.split(/\s+/).length; });
      var ok = Math.max.apply(null, ch) <= 1.5 * Math.min.apply(null, ch) || Math.max.apply(null, w) - Math.min.apply(null, w) <= 2;
      check(t.id + '.' + q.id + ': opciones de largo parecido', ok, L.join(' | '));
    });
  });

  // ---- Glossary words: real questions, used in the topic's own text
  function norm(x) { return x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  topics.forEach(function (t) {
    check(t.id + ': tiene palabras clave', t.terms && t.terms.length >= 5, t.terms && t.terms.length);
    var text = norm(JSON.stringify(t.lessons) + JSON.stringify(t.quiz.map(function (q) { return [q.q, q.vf, Array.isArray(q.choices) && q.choices, q.why]; })) +
      JSON.stringify(t.sort || []) + JSON.stringify(t.order || []));
    var ids = {};
    (t.terms || []).forEach(function (w) {
      check(t.id + '/' + w.id + ': palabra sin repetir', !ids[w.id]); ids[w.id] = true;
      check(t.id + '/' + w.id + ': palabra y definición', w.word && w.def && w.def.split(/\s+/).length <= 16, w.def);
      w.quiz.forEach(function (q) { check(t.id + '/' + w.id + ': su pregunta existe (' + q + ')', t.quiz.some(function (x) { return x.id === q; })); });
      check(t.id + '/' + w.id + ': "' + w.word + '" aparece en el tema', text.indexOf(norm(w.word).split(' ')[0]) >= 0);
    });
  });

  // ---- Confusions: the picked option is kept on wrong answers and grouped by pair
  var hc = realHistorial.create(null);
  hc.log('x', false, 'p', 'b'); hc.log('x', true, 'p', 'b');
  check('Confusiones: se guarda la opción elegida solo si falló', hc.events()[0].length === 5 && hc.events()[0][4] === 'b' && hc.events()[1].length === 4);
  check('Confusiones: el registro viejo (4 campos) sigue siendo válido', realHistorial.create(fakeStore({ 'aprende.log.v1': JSON.stringify({ v: 1, e: [['2026-01-01', 'x', 0, 'p'], ['2026-01-01', 'x', 0, 'p', 'b'], ['2026-01-01', 'x', 0, 'p', 3]] }) })).events().length === 2);
  var ci = Quiz.index(), ev2 = [];
  ev2.push(['2026-02-01', 'materia.nombre.evaporacion', 0, 'p', 'condensacion'], ['2026-02-04', 'materia.nombre.evaporacion', 0, 'e', 'condensacion'],
    ['2026-02-04', 'materia.camino.evaporacion', 0, 'p', 'condensacion']);
  ev2.push(['2026-02-02', 'materia.estado.agua', 0, 'e', 'gas'], ['2026-02-03', 'materia.estado.leche', 0, 'p', 'gas'], ['2026-02-03', 'materia.def', 0, 'p', 'juguetes']);
  var cf = Stats.confusions(ev2, ci, 2);
  check('Confusiones: agrupa por par de nombres, 2 veces o más, la más reciente primero', cf.length === 2 && cf[0].right === 'Evaporación' && cf[0].picked === 'Condensación' && cf[0].n === 2, JSON.stringify(cf.map(function (c) { return c.right + '/' + c.picked + '/' + c.n; })));
  var cf1 = Stats.confusions(ev2, ci, 1).map(function (c) { return c.right + '>' + c.picked; });
  check('Confusiones: también al clasificar', cf[1].right === 'Líquido' && cf[1].picked === 'Gaseoso' && cf[1].pids.length === 2);
  check('Confusiones: una sola vez no cuenta con mínimo 2', Stats.confusions(ev2, ci, 2).every(function (c) { return c.n >= 2; }));
  check('Confusiones: guarda las preguntas para practicar', cf[0].pids.join() === 'materia.nombre.evaporacion');
  check('Confusiones: "¿Qué pasa en…?" forma su propio par', cf1.indexOf('De líquido a gas>De gas a líquido') >= 0);

  // ---- Spaced review (Leitner): right → up a box, back after 1/3/7/14 days; wrong → box 1, tomorrow
  var rv = realRepaso.create(null), D = '2026-03-10';
  rv.record('x', true, D);
  check('Repaso: primer acierto, caja 1, vuelve mañana', rv.box('x') === 1 && rv.all().x.due === '2026-03-11');
  rv.record('x', true, '2026-03-11');
  check('Repaso: segundo acierto, caja 2, en 3 días', rv.box('x') === 2 && rv.all().x.due === '2026-03-14');
  rv.record('x', true, '2026-03-14'); rv.record('x', true, '2026-03-21'); rv.record('x', true, '2026-04-04');
  check('Repaso: la caja 4 es la última (14 días)', rv.box('x') === 4 && rv.all().x.due === '2026-04-18');
  rv.record('x', false, '2026-04-18');
  check('Repaso: un error vuelve a la caja 1, mañana', rv.box('x') === 1 && rv.all().x.due === '2026-04-19');
  var fx = { a: { topic: 'piel' }, b: { topic: 'salud' }, c: { topic: 'piel' } };
  var rv2 = realRepaso.create(null);
  rv2.record('a', true, '2026-03-01'); rv2.record('b', false, '2026-03-05'); rv2.record('c', true, '2026-03-20'); rv2.record('gone', false, '2026-03-01');
  check('Repaso: solo lo que toca hoy y aún existe, lo más atrasado primero', rv2.due('2026-03-10', fx).join() === 'a,b');
  check('Repaso: se puede limitar a unos temas', rv2.due('2026-03-10', fx, ['salud']).join() === 'b');
  check('Repaso: datos malos se ignoran', realRepaso.create(fakeStore({ 'aprende.repaso.v1': '{"v":1,"items":{"a":{"box":9,"due":"x"},"b":{"box":2,"due":"2026-01-01"}}}' })).due('2026-12-31', { a: {}, b: {} }).join() === 'b');
  check('Repaso: almacenamiento bloqueado usa memoria', (function () { var r = realRepaso.create({ getItem: function () { throw 1; }, setItem: function () { throw 1; } }); r.record('q', true, D); return r.box('q') === 1; })());

  // ---- Mi examen (optional)
  var ms = realMision.create(null);
  check('Mi examen: vacío por defecto', ms.get().date === '' && ms.get().topics.length === 0 && ms.daysLeft('2026-03-10') === null);
  check('Mi examen: sin temas cuentan todos', ms.topics(['a', 'b']).join() === 'a,b');
  ms.set({ date: '2026-03-15', topics: ['piel', 'nope', 'piel', 'salud'] });
  check('Mi examen: guarda fecha y temas válidos', ms.get().date === '2026-03-15' && ms.get().topics.join() === 'piel,salud');
  check('Mi examen: días que faltan', ms.daysLeft('2026-03-10') === 5 && ms.daysLeft('2026-03-15') === 0 && ms.daysLeft('2026-03-16') === -1);
  ms.set({ date: 'mañana', topics: [] });
  check('Mi examen: fecha inválida se ignora', ms.get().date === '' && ms.daysLeft('2026-03-10') === null);
  ms.clear();
  check('Mi examen: se puede quitar', ms.get().date === '' && !ms.get().topics.length);

  // ---- Hoy: what to suggest
  var L = [{ topic: 'piel', sub: 'a', status: 'dominado' }, { topic: 'piel', sub: 'b', status: 'aprendiendo' }];
  var base = { due: 0, daysLeft: null, lessons: L, weakest: 'salud', topics: ['piel'], examToday: false };
  function nx(o) { return Plan.next(Object.assign({}, base, o)); }
  check('Hoy: 5 para repasar → repaso', nx({ due: 5 }).kind === 'repaso');
  check('Hoy: 4 para repasar → la lección', nx({ due: 4 }).kind === 'leccion' && nx({ due: 4 }).sub === 'b');
  check('Hoy: examen en 2 días → examen de práctica', nx({ daysLeft: 2 }).kind === 'examen');
  check('Hoy: examen pasado no cuenta', nx({ daysLeft: -1 }).kind === 'leccion');
  check('Hoy: sin fecha, nunca por fecha', nx({ daysLeft: null }).kind === 'leccion');
  check('Hoy: ya hizo examen hoy → sigue con la lección', nx({ daysLeft: 1, examToday: true }).kind === 'leccion');
  var allDone = [{ topic: 'piel', sub: 'a', status: 'dominado' }];
  check('Hoy: todo dominado → examen', nx({ lessons: allDone }).kind === 'examen');
  check('Hoy: todo dominado y examen hecho → mezclado de lo más flojo', nx({ lessons: allDone, examToday: true }).kind === 'mezclado' && nx({ lessons: allDone, examToday: true }).topic === 'salud');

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
  // Deleting one exam removes it and its answers, nothing else
  var fx = fakeStore({}), hx = realHistorial.create(fx);
  hx.log('piel.organo', true, 'p');
  hx.log('piel.organo', false, 'e', 'b', 'ex1'); hx.log('piel.tacto', true, 'e', '', 'ex1');
  hx.log('piel.organo', true, 'e', '', 'ex2');
  var exA = { id: 'ex1', topics: ['piel'], points: 1, max: 2, nota: 50, answers: [{ pid: 'piel.organo', pts: 0, max: 1 }, { pid: 'piel.tacto', pts: 1, max: 1 }] };
  var exB = { id: 'ex2', topics: ['piel'], points: 1, max: 1, nota: 100, answers: [{ pid: 'piel.organo', pts: 1, max: 1 }] };
  hx.saveExam(exA); hx.saveExam(exB);
  check('Historial: evento con examen se guarda', hx.events()[1].length === 6 && hx.events()[2][4] === '' && hx.events()[2][5] === 'ex1');
  check('Borrar examen: devuelve true', hx.deleteExam(hx.exams()[0]) === true);
  var leftE = JSON.parse(fx.data['aprende.log.v1']).e, leftX = JSON.parse(fx.data['aprende.examenes.v1']).exams;
  check('Borrar examen: quita el examen y sus respuestas', leftX.length === 1 && leftX[0].id === 'ex2' &&
    leftE.length === 2 && leftE[0][3] === 'p' && leftE[1][5] === 'ex2', JSON.stringify(leftE));
  check('Borrar examen: uno que no existe da false', hx.deleteExam(exA) === false);
  var hxr = realHistorial.create(fx);
  check('Borrar examen: se guarda al recargar', hxr.exams().length === 1 && hxr.events().length === 2);
  // Older exams have no id: their answers are matched by day, question and result
  var d0 = '2026-01-02', fl = fakeStore({ 'aprende.log.v1': JSON.stringify({ v: 1, e: [
    [d0, 'piel.organo', 1, 'p'], [d0, 'piel.organo', 0, 'e', 'b'], [d0, 'piel.tacto', 1, 'e'], [d0, 'piel.tacto', 1, 'e'], ['2026-01-03', 'piel.organo', 0, 'e']] }),
    'aprende.examenes.v1': JSON.stringify({ v: 1, exams: [{ date: d0, topics: ['piel'], points: 1, max: 2, nota: 50,
      answers: [{ pid: 'piel.organo', pts: 0, max: 1 }, { pid: 'piel.tacto', pts: 1, max: 1 }] }] }) });
  var hl = realHistorial.create(fl);
  check('Borrar examen viejo: se borra', hl.deleteExam(hl.exams()[0]) === true && hl.exams().length === 0);
  check('Borrar examen viejo: solo sus respuestas', JSON.stringify(hl.events()) ===
    JSON.stringify([[d0, 'piel.organo', 1, 'p'], [d0, 'piel.tacto', 1, 'e'], ['2026-01-03', 'piel.organo', 0, 'e']]), JSON.stringify(hl.events()));
  var fsd = fakeStore({ 'aprende.dudas.v1': JSON.stringify({ v: 1, d: [['2026-01-01', 'piel', 'color', ''], ['bad'], ['2026-01-01', '', 'x', '']] }) });
  var h5s = realHistorial.create(fsd);
  check('Dudas: solo las válidas', h5s.doubts().length === 1);
  check('Dudas: se guardan', h5s.saveDoubt({ topic: 'piel', sub: 'tacto', pid: 'piel.poros' }) && JSON.parse(fsd.data['aprende.dudas.v1']).d.length === 2);
  check('Dudas: sin tema no se guardan', h5s.saveDoubt({ sub: 'x' }) === false);
  var h6s = realHistorial.create(fakeStore({ 'aprende.log.v1': JSON.stringify({ v: 1, e: [['2026-01-01', 'piel.organo', 1, 'p']] }) }));
  check('Datos viejos: el registro anterior se sigue leyendo', h6s.events().length === 1 && h6s.doubts().length === 0);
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
  function playUntil(re) { // any practice round, until the title matches
    for (var k = 0; k < 600; k++) {
      if (re.test(h1())) return true;
      if (box.querySelector('.ask .emoji')) return false;
      var opts = box.querySelectorAll('.ask .choice:not(:disabled), .ask .group:not(:disabled)');
      if (opts.length) opts[Math.floor(Math.random() * opts.length)].click();
      else if (!click('.feedback .big')) return false;
    }
    return false;
  }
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
          var subsL = t.subs.filter(function (s) { return t.lessons.some(function (l) { return l.sub === s.id; }); });
          check(name + ': una lección por subtema', box.querySelectorAll('.path-row').length === subsL.length);
          check(name + ': sin historial, todas en Nuevo', box.querySelectorAll('.path .status.nuevo').length === subsL.length);
          subsL.forEach(function (s, si) {
            box.replaceChildren(); a.render(box, t);
            box.querySelectorAll('.path-row')[si].click();
            var nCards = t.lessons.filter(function (l) { return l.sub === s.id; }).length;
            for (var k = 1; k < nCards; k++) click('.row .big:not(.plain)');
            var src = box.querySelector('a.source');
            check(name + ' ' + s.id + ': la última tarjeta enlaza al material', src && src.getAttribute('href') === 'contenido/ciencias.html#' + s.source);
            click('.row .big:not(.plain)');
            check(name + ' ' + s.id + ': termina la lección', playUntil(/Aprendiste|Leíste/), h1());
            var hasNext = Array.prototype.some.call(box.querySelectorAll('button'), function (b) { return /Siguiente lección/.test(b.textContent); });
            check(name + ' ' + s.id + ': ofrece la siguiente lección', hasNext === (si < subsL.length - 1));
          });
          box.replaceChildren(); a.render(box, t);
          Array.prototype.filter.call(box.querySelectorAll('button'), function (b) { return /Leer todo/.test(b.textContent); })[0].click();
          for (var k3 = 0; k3 < t.lessons.length; k3++) click('.row .big:not(.plain)');
          check(name + ': "Leer todo el tema" llega al final', /practicar/.test(h1()), h1());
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
    check('Examen 20: los círculos van debajo de la pregunta', box.querySelector('.exam > .qa + .track') === trk && !trk.style.getPropertyValue('--rows'));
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
    var tops = {}, inside = true;
    Array.prototype.forEach.call(lis, function (li) { tops[li.offsetTop] = true; if (li.offsetLeft + 34 > t45.clientWidth + t45.offsetLeft) inside = false; });
    check('Examen 45: los círculos van debajo de la pregunta', box.querySelector('.exam > .qa + .track') === t45);
    check('Examen 45: filas que se ajustan al ancho', Object.keys(tops).length > 1 && Object.keys(lefts).length > 2, Object.keys(tops).length + ' filas');
    check('Examen 45: ningún círculo se sale por el lado', inside);
    Examen.reset();
    // Piensa y revela
    var pe = Quiz.index()['piel.melanina'], resR = null, hostR = document.createElement('div');
    Ask.recall(hostR, pe.item, { onAnswer: function (r) { resR = r; } });
    check('Piensa y revela: primero no muestra opciones', hostR.querySelectorAll('.choice').length === 1 && /Ver respuesta/.test(hostR.textContent));
    hostR.querySelector('[data-id="ver"]').click();
    check('Piensa y revela: muestra la respuesta', /La melanina/.test(hostR.querySelector('.card.answer').textContent));
    hostR.querySelector('[data-id="si"]').click();
    check('Piensa y revela: "Lo sabía" cuenta como bien', resR && resR.ok === true && resR.max === 1);
    hostR = document.createElement('div'); resR = null;
    Ask.recall(hostR, pe.item, { onAnswer: function (r) { resR = r; } });
    hostR.querySelector('[data-id="ver"]').click(); hostR.querySelector('[data-id="no"]').click();
    check('Piensa y revela: "No lo sabía" cuenta como error', resR && resR.ok === false);
    Speech.stop();

    // Mezclado mixes kinds in one round
    box.replaceChildren(); ACTIVITIES.mezclado.render(box, TOPICS.ciclos);
    check('Mezclado: termina la ronda', playRound() === true);
    check('Mezclado: solo en temas con 2 tipos o más', topics.every(function (t) { return ACTIVITIES.mezclado.has(t); }));

    // Mis palabras: a word unlocks when one of its questions is answered right
    var keepH2 = Historial;
    window.Historial = realHistorial.create(null);
    check('Mis palabras: sin respuestas, todas bloqueadas', Palabras.status().piel.unlocked.length === 0);
    Historial.log('piel.melanina', true, 'p');
    var pw = Palabras.status().piel;
    check('Mis palabras: "Melanina" se gana al responder bien', pw.unlocked.length === 1 && pw.unlocked[0].word === 'Melanina');
    box.replaceChildren(); SCREENS.palabras.render(box);
    check('Mis palabras: muestra la palabra y su definición', /Melanina/.test(box.textContent) && /da color a la piel/.test(box.textContent));
    check('Mis palabras: no muestra las que faltan', !/Etnia/.test(box.textContent) && /Te faltan/.test(box.textContent));
    // Lo que confundes, in Mis resultados, with its practice round
    Historial.log('materia.nombre.evaporacion', false, 'p', 'condensacion'); Historial.log('materia.nombre.evaporacion', false, 'e', 'condensacion');
    box.replaceChildren(); Resultados.setRange('todo'); SCREENS.resultados.render(box);
    check('Resultados: muestra lo que confunde', /Confundes "evaporación" con "condensación"/.test(box.textContent), box.textContent.slice(0, 80));
    Array.prototype.filter.call(box.querySelectorAll('button'), function (b) { return b.textContent === 'Practicar esto'; })[0].click();
    check('Resultados: practicar una confusión termina', playUntil(/Bien practicado/), h1());
    window.Historial = keepH2;
    // Hoja de repaso for every topic
    topics.forEach(function (t) {
      box.replaceChildren(); ACTIVITIES.hoja.render(box, t);
      check(t.id + '/hoja: título, ideas y palabras', /Hoja de repaso/.test(box.textContent) && box.querySelectorAll('.sheet-ideas li').length === t.lessons.length && box.querySelector('.sheet-ideas li strong') && box.querySelector('.sheet-words dt'));
      check(t.id + '/hoja: una tabla por grupo de clasificar', box.querySelectorAll('.sheet-table').length === (t.sort || []).length);
      check(t.id + '/hoja: cada secuencia en orden', box.querySelectorAll('.sheet-seq').length === (t.order || []).length);
      check(t.id + '/hoja: botón para imprimir', /Imprimir/.test(box.querySelector('button').textContent));
    });

    // Hoy and Repaso de hoy, with no exam date (the app must work as before)
    var today = Historial.today(), keepHistorial = Historial;
    window.Historial = realHistorial.create(null); window.Repaso = realRepaso.create(null); window.Mision = realMision.create(null);
    var sec = Hoy.section();
    check('Hoy sin historial: sugiere la primera lección', /Lección: Qué es la piel/.test(sec.textContent));
    check('Hoy sin fecha: ofrece agregarla, opcional', /agregar fecha/.test(sec.textContent) && /opcional/.test(sec.textContent));
    box.replaceChildren(); SCREENS.repaso.render(box);
    check('Repaso de hoy vacío: lo dice', /Nada para repasar/.test(h1()));
    var pids6 = Object.keys(Quiz.index()).filter(function (p) { return /^piel\./.test(p); }).slice(0, 6);
    pids6.forEach(function (p) { Repaso.record(p, false, Repaso.addDays(today, -1)); });
    check('Hoy: con 6 para repasar sugiere el repaso', /Repaso de hoy: 6 preguntas/.test(Hoy.section().textContent));
    box.replaceChildren(); SCREENS.repaso.render(box);
    check('Repaso de hoy: termina', playUntil(/Repaso listo/), h1());
    check('Repaso de hoy: ya no queda nada para hoy', Repaso.due(today, Quiz.index()).length === 0);
    // A question in box 2+ can come as "Piensa y revela" inside the review
    var sawRecall = false;
    for (var rr = 0; rr < 12 && !sawRecall; rr++) {
      window.Repaso = realRepaso.create(null);
      pids6.forEach(function (p) { Repaso.record(p, true, Repaso.addDays(today, -10)); Repaso.record(p, true, Repaso.addDays(today, -9)); });
      pids6.forEach(function (p) { var it = Repaso.all()[p]; it.due = today; });
      // force due today with box 2
      var store6 = {}; pids6.forEach(function (p) { store6[p] = { box: 2, due: today }; });
      window.Repaso = realRepaso.create(fakeStore({ 'aprende.repaso.v1': JSON.stringify({ v: 1, items: store6 }) }));
      box.replaceChildren(); SCREENS.repaso.render(box);
      for (var st2 = 0; st2 < 40 && !/Repaso listo/.test(h1()); st2++) {
        if (box.querySelector('.recall-tag')) { sawRecall = true; break; }
        var g2 = box.querySelector('.feedback .big'); if (g2) { g2.click(); continue; }
        var o2 = box.querySelectorAll('.ask .choice:not(:disabled), .ask .group:not(:disabled)'); if (!o2.length) break;
        o2[0].click();
      }
    }
    check('Repaso de hoy: a veces pregunta sin opciones (Piensa y revela)', sawRecall);

    // Mi examen: set it, Hoy shows the countdown, the exam starts with those topics
    window.Mision = realMision.create(null); window.Repaso = realRepaso.create(null);
    box.replaceChildren(); SCREENS.mision.render(box);
    box.querySelector('#mision-fecha').value = Repaso.addDays(today, 2);
    var tgs = box.querySelectorAll('.toggle'); tgs[1].click(); tgs[4].click();
    var oldHash = location.hash;
    Array.prototype.filter.call(box.querySelectorAll('button'), function (b) { return b.textContent === 'Guardar'; })[0].click();
    history.replaceState(null, '', location.pathname + oldHash);
    check('Mi examen: se guarda', Mision.get().date === Repaso.addDays(today, 2) && Mision.get().topics.join() === 'fuerza,animales');
    var sec2 = Hoy.section();
    check('Hoy con fecha: cuenta los días', /en 2 días/.test(sec2.textContent));
    check('Hoy con examen en 2 días: sugiere examen de práctica', /Examen de práctica/.test(sec2.textContent));
    Examen.reset(); box.replaceChildren(); SCREENS.examen.render(box);
    check('Examen: empieza con los temas de Mi examen', box.querySelectorAll('.toggle[aria-pressed=true]').length === 2);
    Mision.clear(); Examen.reset();
    box.replaceChildren(); SCREENS.examen.render(box);
    check('Examen sin Mi examen: empieza sin temas, como antes', box.querySelectorAll('.toggle[aria-pressed=true]').length === 0);
    window.Historial = keepHistorial; window.Repaso = realRepaso.create(null);

    // "No entendí" on a lesson card and on answer feedback
    var before = Historial.doubts().length;
    box.replaceChildren(); ACTIVITIES.conocer.render(box, TOPICS.piel);
    box.querySelector('.path-row').click(); box.querySelector('.doubt').click();
    check('No entendí: en una tarjeta se anota', Historial.doubts().length === before + 1 && /Anotado/.test(box.textContent));
    box.replaceChildren(); ACTIVITIES.recordar.render(box, TOPICS.piel);
    box.querySelector('.ask .choice').click(); box.querySelector('.feedback .doubt').click();
    var lastD = Historial.doubts().slice(-1)[0];
    check('No entendí: en una respuesta se anota con su pregunta', lastD[1] === 'piel' && /^piel\./.test(lastD[3]) &&
      Array.prototype.some.call(box.querySelectorAll('button'), function (b) { return /Leer la lección/.test(b.textContent); }));
    Speech.stop();
    // Mis resultados with that exam and some practice events
    Object.keys(idx).slice(0, 40).forEach(function (pid, k) { Historial.log(pid, k % 3 !== 0, k % 2 ? 'p' : 'e'); });
    box.replaceChildren();
    Resultados.setRange('todo');
    SCREENS.resultados.render(box);
    check('Resultados: muestra temas', box.querySelectorAll('.how-row').length === topics.length);
    check('Resultados: muestra el gráfico', box.querySelector('svg.chart .bar-mark'));
    check('Resultados: estrellas con texto', box.querySelector('.stars[aria-label]'));
    check('Resultados: detalle para adultos', box.querySelectorAll('details.adult-topic').length >= 1);
    check('Resultados: estado de cada subtema', box.querySelectorAll('.adult .status').length >= 1);
    check('Resultados: muestra las dudas', /No entendí/.test(box.textContent) && /veces|vez/.test(box.textContent));
    var twoW = Array.prototype.filter.call(box.querySelectorAll('.toggle-f'), function (b) { return /2 semanas/.test(b.textContent); })[0];
    twoW.click();
    check('Resultados: filtro de 2 semanas', twoW.isConnected === false && box.querySelector('.toggle-f[aria-pressed=true]').textContent.indexOf('2 semanas') >= 0);
    box.querySelector('.exam-row').click();
    check('Resultados: abre un examen', /Tu nota/.test(h1()));
    // Delete that exam from Mis resultados: it and its answers no longer count
    var examId = Historial.exams()[0].id;
    check('Examen: sus respuestas llevan su id', !!examId && Historial.events().filter(function (e) { return e[5] === examId; }).length === total);
    var btnT = function (re) { return Array.prototype.filter.call(box.querySelectorAll('button'), function (b) { return re.test(b.textContent); })[0]; };
    btnT(/Borrar este examen/).click();
    btnT(/^Cancelar$/).click();
    check('Borrar examen: cancelar no borra', Historial.exams().length === 1 && btnT(/Borrar este examen/));
    btnT(/Borrar este examen/).click(); btnT(/Sí, borrar/).click();
    check('Borrar examen: vuelve a Mis resultados', /Mis resultados/.test(h1()) && /Examen borrado/.test(box.textContent));
    check('Borrar examen: ya no está ni cuenta', Historial.exams().length === 0 && !box.querySelector('.exam-row') &&
      !Historial.events().some(function (e) { return e[5] === examId; }));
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
