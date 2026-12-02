// Sorting: one example at a time, the child taps the group it belongs in. Group buttons are
// text only and shuffled each round. Placed examples stay visible inside their group.
window.ACTIVITIES = window.ACTIVITIES || {};
window.ACTIVITIES.clasificar = { title: 'Clasificar', emoji: '🗂️',
  has: function (t) { return !!(t.sort && t.sort.length); },
  render: function (root, topic) {
    var el = UI.el, sets = topic.sort;
    function choose() { UI.chooser(root, '¿Qué quieres clasificar?', sets, play); }

    function play(set) {
      var items = Quiz.sortItems(topic, set), ROUND = Math.min(6, items.length);
      var queue, spare, groups, done, first, placed;
      var names = Object.create(null);
      set.groups.forEach(function (g) { names[g[0]] = g[1]; });

      function start() {
        var round = Quiz.pickRound(items, ROUND);
        queue = round.map(function (i) { return { item: i, retry: false }; });
        spare = UI.shuffle(items.filter(function (i) { return round.indexOf(i) < 0; }));
        groups = UI.shuffle(set.groups);
        done = 0; first = 0; placed = Object.create(null);
        next();
      }
      function next() {
        Speech.stop();
        if (!queue.length) return finish();
        var cur = queue.shift(), it = cur.item, answered = false;
        var feedback = el('div', { class: 'feedback', 'aria-live': 'polite' });
        var boxes = el('div', { class: 'groups' });
        groups.forEach(function (g) {
          var b = el('button', { type: 'button', class: 'group', 'data-id': g[0], onclick: function () { pick(g, b); } },
            el('span', { text: g[1] }),
            el('span', { class: 'placed', 'aria-hidden': 'true', text: (placed[g[0]] || []).join(' ') }));
          boxes.append(el('div', { class: 'line' }, b, UI.speak(g[1])));
        });
        var h = UI.line('h1', set.title);
        root.replaceChildren(
          el('p', { class: 'dots', role: 'img', 'aria-label': done + ' de ' + ROUND + ' listas',
            text: '⭐'.repeat(done) + '⚪'.repeat(ROUND - done) }),
          h, el('div', { class: 'card item' }, UI.emoji(it.emoji), UI.line('p', it.text)), boxes, feedback);
        h.firstChild.focus();

        function pick(g, b) {
          if (answered) return;
          answered = true;
          var right = g[0] === it.group;
          if (!cur.retry) {
            Progress.record(it.pid, right);
            if (right && !cur.spacer) first++;
          }
          if (right) {
            if (!cur.spacer) done++;
            (placed[g[0]] = placed[g[0]] || []).push(it.emoji);
            b.querySelector('.placed').textContent = placed[g[0]].join(' ');
          } else {
            Quiz.requeue(queue, { item: it, retry: true, spacer: cur.spacer }, spare);
            b.classList.add('picked');
          }
          boxes.querySelectorAll('.group').forEach(function (x) {
            x.disabled = true;
            if (x.dataset.id === it.group) { x.classList.add('right'); x.append('✅'); }
          });
          var msg = (right ? '¡Muy bien! ' : 'Casi. ') + it.text + ': ' + names[it.group] + '. ' + it.why;
          var go = el('button', { type: 'button', class: 'big', text: 'Seguir ➜', onclick: next });
          feedback.replaceChildren(UI.line('p', msg.trim()), go);
          Speech.say(msg);
          go.focus();
        }
      }
      function finish() {
        var again = el('button', { type: 'button', class: 'big', text: 'Jugar otra vez', onclick: start });
        var row = el('div', { class: 'row' }, again);
        if (sets.length > 1) row.append(el('button', { type: 'button', class: 'big plain', text: 'Elegir otro', onclick: choose }));
        var h = UI.line('h1', '¡Terminaste!');
        root.replaceChildren(UI.emoji('🎉'), h,
          UI.line('p', 'Acertaste ' + first + ' de ' + ROUND + ' a la primera.'), row);
        again.focus();
      }
      start();
    }
    if (sets.length === 1) play(sets[0]); else choose();
  } };
