// Quiz rounds. Missed items return later in the round and are favored in later rounds.
window.ACTIVITIES = window.ACTIVITIES || {};
window.ACTIVITIES.recordar = { title: 'Recordar', emoji: '🧠', render: function (root, topic) {
  var el = UI.el, ROUND = 6, queue, done, stats;
  var stateChoices = Object.keys(topic.states).map(function (k) {
    return { id: k, emoji: topic.states[k].emoji, text: topic.states[k].name };
  });
  var heatChoices = Object.keys(topic.heat).map(function (k) {
    return { id: k, emoji: topic.heat[k][0], text: topic.heat[k][1] };
  }).concat({ id: 'igual', emoji: '🤷', text: 'No cambia' });
  var items = [];
  Object.keys(topic.states).forEach(function (k) {
    var s = topic.states[k];
    s.examples.forEach(function (e) {
      items.push({ id: topic.id + '.estado.' + e[0], emoji: e[2], q: e[1] + ': ¿en qué estado está?', answer: k,
        why: 'Es ' + s.name.toLowerCase() + '. ' + s.rule, choices: function () { return stateChoices; } });
    });
  });
  topic.changes.forEach(function (c) {
    items.push({ id: topic.id + '.nombre.' + c.id, emoji: c.emoji, q: c.example + ' ¿Cómo se llama?', answer: c.id,
      why: 'Se llama ' + c.name.toLowerCase() + '.', choices: function () {
        var others = UI.shuffle(topic.changes.filter(function (x) { return x !== c; })).slice(0, 2);
        return UI.shuffle(others.concat(c)).map(function (x) {
          return { id: x.id, text: x.name, emoji: topic.states[x.from].emoji + '➜' + topic.states[x.to].emoji };
        });
      } });
    items.push({ id: topic.id + '.calor.' + c.id, emoji: topic.states[c.from].emoji + '➜' + topic.states[c.to].emoji,
      q: c.name + ': ¿qué pasa con el calor?', answer: c.heat,
      why: 'En la ' + c.name.toLowerCase() + ' ' + topic.heat[c.heat][1].toLowerCase() + '.',
      choices: function () { return heatChoices; } });
  });

  function rate(it) { var r = Progress.get(it.id); return r.seen ? r.missed / r.seen : 0; }
  // Up to half the round is reserved for the items missed most; the rest is a mix.
  function pickRound() {
    var shuffled = UI.shuffle(items);
    var missed = shuffled.filter(function (i) { return rate(i) > 0; })
      .sort(function (a, b) { return rate(b) - rate(a) || (Progress.get(a.id).last < Progress.get(b.id).last ? -1 : 1); })
      .slice(0, ROUND / 2);
    var rest = shuffled.filter(function (i) { return missed.indexOf(i) < 0; })
      .map(function (i) { return [Math.random() * (Progress.get(i.id).seen ? 1 : 2), i]; })
      .sort(function (a, b) { return b[0] - a[0]; }).map(function (p) { return p[1]; });
    return UI.shuffle(missed.concat(rest.slice(0, ROUND - missed.length)));
  }
  function start() {
    queue = pickRound().map(function (i) { return { item: i, retry: false }; });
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
      if (!cur.retry) { Progress.record(it.id, right); if (right) stats.first++; }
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
      UI.line('p', stats.first === 1 ? 'Recordaste 1 a la primera.' : 'Recordaste ' + stats.first + ' a la primera.'), again);
    again.focus();
  }
  start();
} };
