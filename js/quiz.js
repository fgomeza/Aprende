// Round picking, question building and retry spacing shared by Recordar, Clasificar
// and Ordenar. No DOM.
window.Quiz = (function () {
  var VF = [['v', 'Verdadero'], ['f', 'Falso']];
  function obj(c) { return { id: c[0], text: c[1] }; }
  function rate(it) { var r = Progress.get(it.pid); return r.seen ? r.missed / r.seen : 0; }

  return {
    // Up to half the round goes to the items missed most; the rest favors unseen items.
    pickRound: function (items, size) {
      size = Math.min(size, items.length);
      var shuffled = UI.shuffle(items);
      var missed = shuffled.filter(function (i) { return rate(i) > 0; })
        .sort(function (a, b) {
          return rate(b) - rate(a) || (Progress.get(a.pid).last < Progress.get(b.pid).last ? -1 : 1);
        })
        .slice(0, Math.floor(size / 2));
      var rest = shuffled.filter(function (i) { return missed.indexOf(i) < 0; })
        .map(function (i) { return [Math.random() * (Progress.get(i.pid).seen ? 1 : 2), i]; })
        .sort(function (a, b) { return b[0] - a[0]; }).map(function (p) { return p[1]; });
      return UI.shuffle(missed.concat(rest.slice(0, size - missed.length)));
    },
    // One showing of a question: { q, answer, choices: [{ id, text }], why }. Called each time
    // it is shown, so wording, distractors and order can change between showings.
    ask: function (q) {
      if (q.vf) {
        var v = q.vf[Math.floor(Math.random() * q.vf.length)];
        return { q: v[0], answer: v[1] ? 'v' : 'f', choices: UI.shuffle(VF).map(obj),
          why: ('Es ' + (v[1] ? 'verdadero' : 'falso') + '. ' + (q.why || '')).trim() };
      }
      var list = typeof q.choices === 'function' ? q.choices() : q.choices, shown = list;
      if (!q.cat && typeof q.choices !== 'function') {
        var right = list.filter(function (c) { return c[0] === q.answer; });
        shown = right.concat(UI.shuffle(list.filter(function (c) { return c[0] !== q.answer; })).slice(0, 2));
      }
      return { q: q.q, answer: q.answer, choices: UI.shuffle(shown).map(obj), why: q.why || '' };
    },
    quizItems: function (topic) {
      return topic.quiz.map(function (q) {
        return { pid: topic.id + '.' + q.id, ask: function () { return Quiz.ask(q); } };
      });
    },
    // A sort set may set `prefix` to keep older progress ids (materia uses 'estado').
    sortItems: function (topic, set) {
      var prefix = topic.id + '.' + (set.prefix || 'sort.' + set.id) + '.';
      return set.items.map(function (i) {
        return { pid: prefix + i[0], text: i[1], emoji: i[2], group: i[3], why: i[4] || '' };
      });
    },
    orderId: function (topic, set) { return topic.id + '.orden.' + set.id; },
    // Every question a topic can ask, as used by Examen and Mis resultados:
    // { pid, kind: 'quiz'|'sort'|'order', topic, sub, max (points), label, and what to render }.
    pool: function (topic) {
      var subOf = {};
      (topic.subs || []).forEach(function (s) { s.quiz.forEach(function (id) { subOf[id] = s.id; }); });
      var out = Quiz.quizItems(topic).map(function (it, k) {
        var q = topic.quiz[k];
        return { pid: it.pid, kind: 'quiz', topic: topic.id, sub: subOf[q.id], max: 1, item: it,
          label: q.vf ? q.vf.filter(function (v) { return v[1]; })[0][0] : q.q };
      });
      (topic.sort || []).forEach(function (set) {
        Quiz.sortItems(topic, set).forEach(function (it) {
          out.push({ pid: it.pid, kind: 'sort', topic: topic.id, sub: set.sub, max: 1, set: set, item: it,
            label: it.text + ' (' + set.title + ')' });
        });
      });
      (topic.order || []).forEach(function (set) {
        out.push({ pid: Quiz.orderId(topic, set), kind: 'order', topic: topic.id, sub: set.sub, max: 2, set: set,
          label: 'Ordenar: ' + set.title });
      });
      return out;
    },
    // pid → pool entry, for every topic in the curriculum.
    index: function () {
      var map = Object.create(null);
      CURRICULUM.forEach(function (g) { g.subjects.forEach(function (s) { s.topics.forEach(function (id) {
        Quiz.pool(TOPICS[id]).forEach(function (e) { map[e.pid] = e; });
      }); }); });
      return map;
    },
    // Puts a missed question back after at least 2 others, so the child can't just tap the
    // answer they were shown. If fewer than 2 are left, extra questions from `spare` (items
    // not in the round) are added first; they are marked `spacer` and earn no stars.
    requeue: function (queue, entry, spare) {
      while (queue.length < 2 && spare.length) queue.push({ item: spare.shift(), retry: false, spacer: true });
      queue.splice(Math.min(2, queue.length), 0, entry);
    }
  };
})();
