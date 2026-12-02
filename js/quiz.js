// Round picking and item building shared by Recordar, Clasificar and Ordenar. No DOM.
window.Quiz = (function () {
  var VF = [{ id: 'v', text: 'Verdadero', emoji: '✅' }, { id: 'f', text: 'Falso', emoji: '❌' }];
  function obj(c) { return { id: c[0], text: c[1], emoji: c[2] }; }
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
    answerOf: function (q) { return 'vf' in q ? (q.vf ? 'v' : 'f') : q.answer; },
    // Choices to show, as { id, text, emoji }. Topic files may supply a function instead of a list.
    choicesFor: function (q) {
      if (typeof q.choices === 'function') return q.choices();
      if ('vf' in q) return VF;
      var right = q.choices.filter(function (c) { return c[0] === q.answer; });
      var others = UI.shuffle(q.choices.filter(function (c) { return c[0] !== q.answer; })).slice(0, 2);
      return UI.shuffle(right.concat(others)).map(obj);
    },
    quizItems: function (topic) {
      return topic.quiz.map(function (q) {
        var answer = Quiz.answerOf(q), why = q.why;
        if ('vf' in q) why = 'Es ' + (q.vf ? 'verdadero' : 'falso') + '. ' + (why || '');
        else if (!why) {
          var c = Array.isArray(q.choices) && q.choices.filter(function (x) { return x[0] === answer; })[0];
          why = c ? 'Es: ' + c[1] + '.' : '';
        }
        return { pid: topic.id + '.' + q.id, emoji: q.emoji, q: q.q, answer: answer, why: why.trim(),
          choices: function () { return Quiz.choicesFor(q); } };
      });
    },
    // A sort set may set `prefix` to keep older progress ids (materia uses 'estado').
    sortItems: function (topic, set) {
      var prefix = topic.id + '.' + (set.prefix || 'sort.' + set.id) + '.';
      return set.items.map(function (i) {
        return { pid: prefix + i[0], text: i[1], emoji: i[2], group: i[3], why: i[4] || '' };
      });
    },
    orderId: function (topic, set) { return topic.id + '.orden.' + set.id; }
  };
})();
