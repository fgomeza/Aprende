// Sequences: the child taps the steps in order. A wrong tap costs nothing; it only
// marks the set as "not right the first time" in the progress history.
window.ACTIVITIES = window.ACTIVITIES || {};
window.ACTIVITIES.ordenar = { title: 'Ordenar', emoji: '🔢',
  has: function (t) { return !!(t.order && t.order.length); },
  render: function (root, topic) {
    var el = UI.el, sets = topic.order;
    function choose() { UI.chooser(root, '¿Qué quieres ordenar?', sets, play); }

    function play(set) {
      Speech.stop();
      var steps = set.steps.map(function (s, i) { return { i: i, text: s[0], emoji: s[1] }; });
      var nextIdx = 0, mistakes = 0;
      var doneList = el('ol', { class: 'steps' });
      var hint = UI.line('p', 'Toca lo que va primero.');
      var feedback = el('div', { class: 'feedback', 'aria-live': 'polite' });
      var list = el('div', { class: 'choices' });
      UI.shuffle(steps).forEach(function (s) {
        var b = el('button', { type: 'button', class: 'choice', onclick: function () { tap(s, b); } },
          UI.emoji(s.emoji), el('span', { text: s.text }));
        list.append(el('div', { class: 'line' }, b, UI.speak(s.text)));
      });
      var h = UI.line('h1', set.title);
      root.replaceChildren(h, doneList, hint, list, feedback);
      h.firstChild.focus();

      function tap(s, b) {
        if (s.i !== nextIdx) {
          mistakes++;
          list.querySelectorAll('.picked').forEach(function (x) { x.classList.remove('picked'); });
          b.classList.add('picked');
          var msg = nextIdx ? 'Casi. Eso va después. ¿Cuál sigue?' : 'Casi. Eso va después. ¿Cuál va primero?';
          feedback.replaceChildren(UI.line('p', msg));
          Speech.say(msg);
          return;
        }
        nextIdx++;
        doneList.append(el('li', {}, UI.emoji(s.emoji), el('span', { text: s.text })));
        b.parentNode.remove();
        if (nextIdx === steps.length) return finish();
        hint.firstChild.textContent = '¿Qué sigue?';
        feedback.replaceChildren(UI.line('p', '¡Bien!'));
        list.querySelectorAll('.picked').forEach(function (x) { x.classList.remove('picked'); });
        list.querySelector('.choice').focus();
      }
      function finish() {
        Progress.record(Quiz.orderId(topic, set), mistakes === 0);
        var again = el('button', { type: 'button', class: 'big', text: 'Otra vez', onclick: function () { play(set); } });
        var row = el('div', { class: 'row' }, again);
        if (sets.length > 1) row.append(el('button', { type: 'button', class: 'big plain', text: 'Elegir otro', onclick: choose }));
        var h2 = UI.line('h1', mistakes ? '¡Lo lograste!' : '¡Perfecto! A la primera.');
        root.replaceChildren(UI.emoji('🎉'), h2, el('p', { class: 'small', text: set.title }), doneList, row);
        h2.firstChild.focus();
      }
    }
    if (sets.length === 1) play(sets[0]); else choose();
  } };
