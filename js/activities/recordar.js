// Quiz rounds. Missed items return later in the round and are favored in later rounds.
window.ACTIVITIES = window.ACTIVITIES || {};
window.ACTIVITIES.recordar = { title: 'Recordar', emoji: '🧠',
  has: function (t) { return !!(t.quiz && t.quiz.length); },
  render: function (root, topic) {
    var el = UI.el, items = Quiz.quizItems(topic), ROUND = Math.min(6, items.length), queue, done, stats;

    function start() {
      queue = Quiz.pickRound(items, ROUND).map(function (i) { return { item: i, retry: false }; });
      done = 0; stats = { first: 0 }; next();
    }
    function next() {
      Speech.stop();
      if (!queue.length) return finish();
      var cur = queue.shift(), it = cur.item, choices = it.choices(), answered = false;
      var h = UI.line('h1', it.q), feedback = el('div', { class: 'feedback', 'aria-live': 'polite' });
      var list = el('div', { class: 'choices' });
      choices.forEach(function (c) {
        var b = el('button', { type: 'button', class: 'choice', 'data-id': c.id, onclick: function () { answer(c, b); } },
          UI.emoji(c.emoji), el('span', { text: c.text }));
        list.append(el('div', { class: 'line' }, b, UI.speak(c.text)));
      });
      root.replaceChildren(
        el('p', { class: 'dots', role: 'img', 'aria-label': done + ' de ' + ROUND + ' listas',
          text: '⭐'.repeat(done) + '⚪'.repeat(ROUND - done) }),
        UI.emoji(it.emoji), h, list, feedback);
      h.firstChild.focus();

      function answer(c, b) {
        if (answered) return;
        answered = true;
        var right = c.id === it.answer;
        if (!cur.retry) { Progress.record(it.pid, right); if (right) stats.first++; }
        if (right) done++;
        else queue.splice(Math.min(2, queue.length), 0, { item: it, retry: true });
        list.querySelectorAll('.choice').forEach(function (x) {
          x.disabled = true;
          if (x.dataset.id === it.answer) { x.classList.add('right'); x.append('✅'); }
        });
        if (!right) b.classList.add('picked');
        var msg = (right ? '¡Muy bien! ' : 'Casi. ') + it.why;
        var go = el('button', { type: 'button', class: 'big', text: 'Seguir ➜', onclick: next });
        feedback.replaceChildren(UI.line('p', msg), go);
        Speech.say(msg);
        go.focus();
      }
    }
    function finish() {
      var again = el('button', { type: 'button', class: 'big', text: 'Jugar otra vez', onclick: start });
      root.replaceChildren(UI.emoji('🎉'), UI.line('h1', '¡Terminaste!'),
        UI.line('p', 'Recordaste ' + stats.first + ' de ' + ROUND + ' a la primera.'), again);
      again.focus();
    }
    start();
  } };
