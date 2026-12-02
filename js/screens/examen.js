// Examen: choose topics (2+) and how many questions (20+), answer them once each with
// instant feedback, then see the nota and review every answer. Untimed, like the rest of the app.
// An unfinished exam stays in memory while the page is open, so it can be continued.
window.SCREENS = window.SCREENS || {};
window.Examen = (function () {
  var el = UI.el, current = null, chosen = Object.create(null), count = Exam.MIN_QUESTIONS;

  function allTopics() {
    var out = [];
    CURRICULUM.forEach(function (g) { g.subjects.forEach(function (s) { s.topics.forEach(function (id) { out.push(TOPICS[id]); }); }); });
    return out;
  }
  function selected() { return allTopics().filter(function (t) { return chosen[t.id]; }).map(function (t) { return t.id; }); }

  // ---- Setup
  function setup(root) {
    Speech.stop();
    // Start from the exam goal's topics, if any were chosen in "Mi examen".
    if (!Object.keys(chosen).length) Mision.get().topics.forEach(function (id) { chosen[id] = true; });
    var topics = allTopics(), h = UI.line('h1', 'Examen');
    var parts = [UI.emoji('📝'), h];
    if (current) {
      parts.push(el('button', { type: 'button', class: 'big', text: 'Continuar mi examen (pregunta ' + (current.i + 1) + ' de ' + current.items.length + ')',
        onclick: function () { take(root); } }));
    }
    var pick = el('div', { class: 'pick' }), toggles = [];
    topics.forEach(function (t) {
      var b = el('button', { type: 'button', class: 'toggle', onclick: function () { chosen[t.id] = !chosen[t.id]; refresh(); } },
        UI.emoji(t.emoji), el('span', { text: t.title }), el('span', { class: 'check', 'aria-hidden': 'true' }));
      toggles.push([t, b]);
      pick.append(b);
    });
    var allBtn = el('button', { type: 'button', class: 'big plain', text: 'Elegir todos', onclick: function () {
      topics.forEach(function (t) { chosen[t.id] = true; }); refresh(); } });
    var noneBtn = el('button', { type: 'button', class: 'big plain', text: 'Quitar todos', onclick: function () {
      chosen = Object.create(null); refresh(); } });
    var out = el('output', { class: 'count-out', 'aria-live': 'polite' });
    var minus = el('button', { type: 'button', class: 'big plain step', text: '−', 'aria-label': 'Menos preguntas',
      onclick: function () { count -= Exam.STEP; refresh(); } });
    var plus = el('button', { type: 'button', class: 'big plain step', text: '+', 'aria-label': 'Más preguntas',
      onclick: function () { count += Exam.STEP; refresh(); } });
    var reason = el('p', { class: 'hint', 'aria-live': 'polite' });
    var go = el('button', { type: 'button', class: 'big', text: 'Empezar examen ➜', onclick: function () {
      var ids = selected();
      current = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), topics: ids, items: Exam.build(ids, count), answers: [], i: 0 };
      take(root);
    } });

    function refresh() {
      var ids = selected(), max = Math.max(Exam.MIN_QUESTIONS, Exam.maxFor(ids));
      toggles.forEach(function (p) {
        var on = !!chosen[p[0].id];
        p[1].setAttribute('aria-pressed', on ? 'true' : 'false');
        p[1].querySelector('.check').textContent = on ? '✓' : '';
      });
      count = Math.max(Exam.MIN_QUESTIONS, Math.min(max, count));
      out.textContent = count + ' preguntas';
      minus.disabled = count <= Exam.MIN_QUESTIONS;
      plus.disabled = count >= max;
      go.disabled = ids.length < Exam.MIN_TOPICS;
      reason.textContent = ids.length < Exam.MIN_TOPICS ? 'Elige al menos 2 temas para empezar.'
        : ids.length + ' temas y ' + count + ' preguntas. Ordenar vale 2 puntos; lo demás, 1.';
    }
    parts.push(UI.line('h2', '1. Elige los temas (al menos 2)'), pick, el('div', { class: 'row' }, allBtn, noneBtn),
      UI.line('h2', '2. ¿Cuántas preguntas?'), el('div', { class: 'stepper' }, minus, out, plus), reason, go);
    root.replaceChildren.apply(root, parts);
    refresh();
    h.firstChild.focus();
  }

  // ---- Taking the exam
  function take(root) {
    var x = current, n = x.items.length;
    if (x.answers[x.i]) x.i++; // left after answering, before "Siguiente"
    if (x.i >= n) return finish(root);
    var track = el('ol', { class: 'track', 'aria-label': 'Preguntas del examen' }), qa = el('div', { class: 'qa' });
    x.items.forEach(function (e, k) { track.append(el('li', {})); paint(track, k); });
    // The question comes first; the circles sit below it in rows that wrap to the width.
    root.replaceChildren(el('div', { class: 'exam' }, qa, track));
    show();

    function show() {
      Speech.stop();
      paint(track, x.i - 1); paint(track, x.i);
      var e = x.items[x.i], last = x.i === n - 1, host = el('div', { class: 'ask' });
      qa.replaceChildren(el('p', { class: 'count', text: 'Pregunta ' + (x.i + 1) + ' de ' + n + (e.max === 2 ? ' · vale 2 puntos' : '') }), host);
      Practice.showEntry(host, e, {
        onAnswer: function (r) {
          x.answers[x.i] = { pid: e.pid, kind: e.kind, topic: e.topic, pts: r.pts, max: e.max,
            q: r.q, given: r.given, answer: r.answer, why: r.why || '' };
          Progress.record(e.pid, r.ok, 'e', r.givenId, x.id);
          paint(track, x.i);
        },
        onNext: function () { x.i++; if (x.i < n) show(); else finish(root); },
        doubt: { topic: e.topic, sub: e.sub, pid: e.pid, lesson: false },
        nextLabel: last ? 'Ver mi nota ➜' : 'Siguiente ➜'
      });
    }
    function paint(list, k) {
      var li = list.children[k];
      if (!li) return;
      var a = x.answers[k], state = !a ? 'pending' : a.pts === a.max ? 'right' : a.pts ? 'partial' : 'wrong';
      li.className = state + (k === x.i && !a ? ' now' : '');
      li.textContent = state === 'right' ? '✓' : state === 'wrong' ? '✗' : state === 'partial' ? '½' : String(k + 1);
      li.setAttribute('aria-label', 'Pregunta ' + (k + 1) + ': ' +
        { pending: k === x.i ? 'ahora' : 'sin responder', right: 'bien', wrong: 'mal', partial: 'la mitad' }[state]);
      if (k === x.i && !a) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    }
  }

  function finish(root) {
    var x = current, s = Exam.score(x.answers);
    var exam = { id: x.id, date: Historial.today(), topics: x.topics, points: s.points, max: s.max, nota: s.nota, answers: x.answers };
    Historial.saveExam(exam);
    current = null;
    report(root, exam, {});
  }

  // ---- Report: nota, summary per topic and an accordion to review each answer.
  // o.back / o.backLabel add a way back (used from Mis resultados); o.onDelete adds
  // "Borrar este examen", called after the exam is deleted.
  function report(root, exam, o) {
    Speech.stop();
    var pass = exam.nota >= Exam.PASS;
    var h = UI.line('h1', 'Tu nota: ' + exam.nota);
    var parts = [UI.emoji(exam.nota >= 90 ? '🏆' : pass ? '🎉' : '💪'), h,
      el('p', { class: 'grade ' + (pass ? 'pass' : 'fail'), text: (pass ? '✓ Aprobado' : '✗ No aprobado') + ' · ' + exam.points + ' de ' + exam.max + ' puntos' }),
      UI.line('p', Exam.message(exam.nota))];
    if (o.back) parts.push(el('p', { class: 'small', text: 'Examen del ' + fmtDate(exam.date) }));

    var byTopic = {};
    exam.answers.forEach(function (a) {
      var t = byTopic[a.topic] = byTopic[a.topic] || { pts: 0, max: 0 };
      t.pts += a.pts; t.max += a.max;
    });
    var sum = el('ul', { class: 'topic-sum' });
    Object.keys(byTopic).forEach(function (id) {
      var t = TOPICS[id], b = byTopic[id];
      sum.append(el('li', {}, UI.emoji(t ? t.emoji : '❔'), el('span', { text: (t ? t.title : id) + ': ' + b.pts + ' de ' + b.max + ' puntos' })));
    });
    parts.push(UI.line('h2', 'Por tema'), sum, UI.line('h2', 'Revisa tus respuestas'));

    var review = el('div', { class: 'review' });
    exam.answers.forEach(function (a, k) {
      var state = a.pts === a.max ? 'right' : a.pts ? 'partial' : 'wrong';
      var body = el('div', { class: 'rev-body' }, el('p', { text: a.q }),
        el('p', {}, el('strong', { text: 'Tu respuesta: ' }), el('span', { text: a.given })));
      if (state !== 'right' || a.kind === 'order') {
        body.append(el('p', {}, el('strong', { text: a.kind === 'order' ? 'El orden es: ' : 'Respuesta correcta: ' }), el('span', { text: a.answer })));
      }
      if (a.why) body.append(el('p', { class: 'small', text: a.why }));
      if (a.max === 2) body.append(el('p', { class: 'small', text: a.pts + ' de 2 puntos' }));
      var d = el('details', { class: 'rev ' + state, name: 'repaso' },
        el('summary', {}, el('span', { class: 'mark', 'aria-hidden': 'true', text: state === 'right' ? '✅' : state === 'partial' ? '🟡' : '❌' }),
          el('span', { class: 'num', text: (k + 1) + '.' }), el('span', { class: 'lbl', text: a.q }),
          el('span', { class: 'sr', text: state === 'right' ? ' (bien)' : state === 'partial' ? ' (la mitad)' : ' (mal)' })),
        body);
      // Only one open at a time, also where <details name> isn't supported.
      d.addEventListener('toggle', function () {
        if (d.open) review.querySelectorAll('details[open]').forEach(function (o2) { if (o2 !== d) o2.open = false; });
      });
      review.append(d);
    });
    parts.push(review);

    var row = el('div', { class: 'row wrap' });
    var missed = exam.answers.filter(function (a) { return a.pts < a.max; });
    if (missed.length) row.append(el('button', { type: 'button', class: 'big', text: 'Practicar mis errores',
      onclick: function () { practiceMistakes(root, exam, o); } }));
    row.append(el('button', { type: 'button', class: 'big plain', text: 'Otro examen', onclick: function () { if (location.hash === '#/examen') setup(root); else location.hash = '#/examen'; } }));
    if (o.back) row.append(el('button', { type: 'button', class: 'big plain', text: o.backLabel, onclick: o.back }));
    parts.push(row);
    if (o.onDelete) {
      var del = el('div', { class: 'delete-exam' });
      var idle = function () {
        del.replaceChildren(el('button', { type: 'button', class: 'big plain', text: 'Borrar este examen', onclick: ask }));
      };
      var ask = function () {
        var no = el('button', { type: 'button', class: 'big plain', text: 'Cancelar', onclick: function () { idle(); del.firstChild.focus(); } });
        del.replaceChildren(el('p', { text: '¿Borrar este examen? Sus respuestas ya no contarán en tus resultados.' }),
          el('div', { class: 'row' }, no, el('button', { type: 'button', class: 'big', text: 'Sí, borrar', onclick: function () {
            Historial.deleteExam(exam); o.onDelete();
          } })));
        no.focus();
      };
      idle();
      parts.push(del);
    }
    root.replaceChildren.apply(root, parts);
    h.firstChild.focus();
    scrollTo(0, 0);
  }

  function practiceMistakes(root, exam, o) {
    var idx = Quiz.index();
    var entries = exam.answers.filter(function (a) { return a.pts < a.max && idx[a.pid]; })
      .map(function (a) { return idx[a.pid]; })
      .filter(function (e, i, all) { return all.indexOf(e) === i; });
    if (!entries.length) return report(root, exam, o);
    Practice.rounds(root, entries, Practice.showEntry, {
      size: entries.length,
      doneTitle: '¡Repasaste tus errores!',
      againLabel: 'Repasar otra vez',
      end: function (first, size) { return 'Acertaste ' + first + ' de ' + size + ' a la primera.'; },
      extra: function (row) {
        row.append(el('button', { type: 'button', class: 'big plain', text: 'Ver mi examen', onclick: function () { report(root, exam, o); } }));
      }
    });
  }

  function fmtDate(d) { var p = d.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }

  return { setup: setup, report: report, fmtDate: fmtDate,
    // For tests: the exam in progress, if any.
    current: function () { return current; }, reset: function () { current = null; chosen = Object.create(null); count = Exam.MIN_QUESTIONS; } };
})();
window.SCREENS.examen = { title: 'Examen', emoji: '📝', render: function (root) { Examen.setup(root); } };
