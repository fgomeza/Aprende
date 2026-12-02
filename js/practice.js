// Practice rounds shared by Recordar, Clasificar and "Practicar mis errores".
// `items` have a `pid`; `show(host, item, opts)` renders one question with an Ask.* renderer.
// Rules: up to `size` items (6 by default) picked by Quiz.pickRound; only the first answer is
// recorded; a miss comes back after at least two others (Quiz.requeue), an Ordenar only once;
// stars count the round.
window.Practice = {
  rounds: function (root, items, show, o) {
    var el = UI.el, SIZE = Math.min(o.size || 6, items.length), queue, spare, done, first, idx = Quiz.index();

    function start() {
      if (o.onStart) o.onStart();
      var round = Quiz.pickRound(items, SIZE);
      queue = round.map(function (i) { return { item: i, retry: false }; });
      spare = UI.shuffle(items.filter(function (i) { return round.indexOf(i) < 0; }));
      done = 0; first = 0;
      next();
    }
    function next() {
      Speech.stop();
      if (!queue.length) return finish();
      var cur = queue.shift(), host = el('div', { class: 'ask' });
      root.replaceChildren(
        el('p', { class: 'dots', role: 'img', 'aria-label': done + ' de ' + SIZE + ' listas',
          text: '⭐'.repeat(done) + '⚪'.repeat(SIZE - done) }), host);
      show(host, cur.item, {
        onAnswer: function (r) {
          if (!cur.retry) {
            Progress.record(cur.item.pid, r.ok, 'p', r.givenId);
            if (r.ok && !cur.spacer) first++;
          }
          if (r.ok && !cur.spacer) done++;
          // A missed question comes back until right; an Ordenar sequence only once (the child
          // already finished it and saw the right order, repeating it more would just tire them).
          if (!r.ok && !(cur.item.kind === 'order' && cur.retry)) {
            Quiz.requeue(queue, { item: cur.item, retry: true, spacer: cur.spacer }, spare);
          }
        },
        onNext: next,
        doubt: idx[cur.item.pid] && { topic: idx[cur.item.pid].topic, sub: idx[cur.item.pid].sub, pid: cur.item.pid, lesson: true }
      });
    }
    function finish() {
      // o.again === false: no "play again" (e.g. Repaso de hoy, whose questions are no longer due).
      var row = el('div', { class: 'row' });
      if (o.again !== false) row.append(el('button', { type: 'button', class: 'big', text: o.againLabel || 'Jugar otra vez', onclick: start }));
      if (o.extra) o.extra(row);
      root.replaceChildren(UI.emoji('🎉'), UI.line('h1', o.doneTitle || '¡Terminaste!'), UI.line('p', o.end(first, SIZE)), row);
      var b = row.querySelector('button, a');
      if (b) b.focus();
    }
    start();
  },

  // Renders any Quiz.pool entry (quiz, sort or order) with the matching Ask renderer.
  showEntry: function (host, e, opts) {
    if (e.kind === 'quiz') Ask.quiz(host, e.item, opts);
    else if (e.kind === 'sort') Ask.sort(host, e.set, e.item, UI.shuffle(e.set.groups), Object.create(null), opts);
    else Ask.order(host, e.set, opts);
  }
};
