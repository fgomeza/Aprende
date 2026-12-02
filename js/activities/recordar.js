// Quiz rounds. Answers are text only and shuffled. A missed question returns after at least
// two others, and missed items are favored in later rounds.
window.ACTIVITIES = window.ACTIVITIES || {};
window.ACTIVITIES.recordar = { title: 'Recordar', emoji: '🧠',
  has: function (t) { return !!(t.quiz && t.quiz.length); },
  render: function (root, topic) {
    var el = UI.el, items = Quiz.quizItems(topic), ROUND = Math.min(6, items.length), queue, spare, done, stats;

    function start() {
      var round = Quiz.pickRound(items, ROUND);
      queue = round.map(function (i) { return { item: i, retry: false }; });
      spare = UI.shuffle(items.filter(function (i) { return round.indexOf(i) < 0; }));
      done = 0; stats = { first: 0 }; next();
    }
    function next() {
      Speech.stop();
      if (!queue.length) return finish();
      var cur = queue.shift(), shown = cur.item.ask(), answered = false;
      var h = UI.line('h1', shown.q), feedback = el('div', { class: 'feedback', 'aria-live': 'polite' });
      var list = el('div', { class: 'choices' });
      shown.choices.forEach(function (c) {
        var b = el('button', { type: 'button', class: 'choice', 'data-id': c.id, onclick: function () { answer(c, b); } },
          el('span', { text: c.text }));
        list.append(el('div', { class: 'line' }, b, UI.speak(c.text)));
      });
      root.replaceChildren(
        el('p', { class: 'dots', role: 'img', 'aria-label': done + ' de ' + ROUND + ' listas',
          text: '⭐'.repeat(done) + '⚪'.repeat(ROUND - done) }),
        h, list, feedback);
      h.firstChild.focus();

      function answer(c, b) {
        if (answered) return;
        answered = true;
        var right = c.id === shown.answer;
        if (!cur.retry) {
          Progress.record(cur.item.pid, right);
          if (right && !cur.spacer) stats.first++;
        }
        if (right && !cur.spacer) done++;
        if (!right) Quiz.requeue(queue, { item: cur.item, retry: true, spacer: cur.spacer }, spare);
        list.querySelectorAll('.choice').forEach(function (x) {
          x.disabled = true;
          if (x.dataset.id === shown.answer) { x.classList.add('right'); x.append('✅'); }
        });
        if (!right) b.classList.add('picked');
        var msg = (right ? '¡Muy bien! ' : 'Casi. ') + shown.why;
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
