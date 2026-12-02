// Question screens shared by practice (Recordar, Clasificar, Ordenar) and Examen, so a question
// looks the same everywhere. Each renders into `host`, gives feedback right away, then calls
// opts.onAnswer(result) with { ok, pts, max, q, given, answer, why }. With opts.onNext a
// "Seguir" button (or opts.nextLabel) is added. Answers are text only and shuffled.
window.Ask = (function () {
  var el = UI.el;

  function respond(feedback, msg, opts, result) {
    feedback.replaceChildren(UI.line('p', msg.trim()));
    Speech.say(msg);
    if (opts.onAnswer) opts.onAnswer(result);
    if (opts.onNext) {
      var go = el('button', { type: 'button', class: 'big', text: opts.nextLabel || 'Seguir ➜', onclick: opts.onNext });
      feedback.append(go);
      go.focus();
    }
  }
  function mark(buttons, rightId, picked) {
    buttons.forEach(function (x) {
      x.disabled = true;
      if (x.dataset.id === rightId) { x.classList.add('right'); x.append('✅'); }
    });
    if (picked) picked.classList.add('picked');
  }

  return {
    // A Recordar question: an item from Quiz.quizItems.
    quiz: function (host, item, opts) {
      var shown = item.ask(), answered = false;
      var h = UI.line('h1', shown.q), list = el('div', { class: 'choices' });
      var feedback = el('div', { class: 'feedback', 'aria-live': 'polite' });
      shown.choices.forEach(function (c) {
        var b = el('button', { type: 'button', class: 'choice', 'data-id': c.id, onclick: function () { answer(c, b); } },
          el('span', { text: c.text }));
        list.append(el('div', { class: 'line' }, b, UI.speak(c.text)));
      });
      host.append(h, list, feedback);
      h.firstChild.focus();

      function answer(c, b) {
        if (answered) return;
        answered = true;
        var right = c.id === shown.answer;
        var rightText = shown.choices.filter(function (x) { return x.id === shown.answer; })[0].text;
        mark(list.querySelectorAll('.choice'), shown.answer, right ? null : b);
        respond(feedback, (right ? '¡Muy bien! ' : 'Casi. ') + shown.why, opts,
          { ok: right, pts: right ? 1 : 0, max: 1, q: shown.q, given: c.text, answer: rightText, why: shown.why });
      }
    },

    // A Clasificar example: `it` from Quiz.sortItems, `groups` in display order, `placed`
    // maps group id → examples already sorted this round, shown as words inside each group
    // (updated here on a right answer). No pictures: a drawing could contradict the answer.
    sort: function (host, set, it, groups, placed, opts) {
      var answered = false, names = Object.create(null);
      // Group ids like 'constructor' must not hit Object.prototype, so only own keys count.
      var own = function (k) { return Object.prototype.hasOwnProperty.call(placed, k) ? placed[k] : []; };
      var chips = function (k) {
        var box = el('span', { class: 'placed', 'aria-hidden': 'true' });
        own(k).forEach(function (t) { box.append(el('span', { class: 'chip', text: t })); });
        return box;
      };
      set.groups.forEach(function (g) { names[g[0]] = g[1]; });
      var feedback = el('div', { class: 'feedback', 'aria-live': 'polite' });
      var boxes = el('div', { class: 'groups' });
      groups.forEach(function (g) {
        var b = el('button', { type: 'button', class: 'group', 'data-id': g[0], onclick: function () { pick(g, b); } },
          el('span', { text: g[1] }),
          chips(g[0]));
        boxes.append(el('div', { class: 'line' }, b, UI.speak(g[1])));
      });
      var h = UI.line('h1', set.title);
      host.append(h, el('div', { class: 'card item' }, UI.line('p', it.text)), boxes, feedback);
      h.firstChild.focus();

      function pick(g, b) {
        if (answered) return;
        answered = true;
        var right = g[0] === it.group;
        if (right) {
          placed[g[0]] = own(g[0]).concat(it.text);
          b.querySelector('.placed').replaceWith(chips(g[0]));
        }
        mark(boxes.querySelectorAll('.group'), it.group, right ? null : b);
        respond(feedback, (right ? '¡Muy bien! ' : 'Casi. ') + it.text + ': ' + names[it.group] + '. ' + it.why, opts,
          { ok: right, pts: right ? 1 : 0, max: 1, q: set.title + ' ' + it.text, given: names[g[0]],
            answer: names[it.group], why: it.why });
      }
    },

    // An Ordenar sequence. A wrong tap shows a hint; the child finishes the sequence.
    // Points: 2 with no wrong taps, 1 with one, 0 with more.
    order: function (host, set, opts) {
      var steps = set.steps.map(function (s, i) { return { i: i, text: s }; });
      var nextIdx = 0, mistakes = 0;
      var doneList = el('ol', { class: 'steps' });
      var hint = UI.line('p', 'Toca lo que va primero.');
      var feedback = el('div', { class: 'feedback', 'aria-live': 'polite' });
      var list = el('div', { class: 'choices' });
      UI.shuffle(steps).forEach(function (s) {
        var b = el('button', { type: 'button', class: 'choice', onclick: function () { tap(s, b); } }, el('span', { text: s.text }));
        list.append(el('div', { class: 'line' }, b, UI.speak(s.text)));
      });
      var h = UI.line('h1', set.title);
      host.append(h, doneList, hint, list, feedback);
      h.firstChild.focus();

      function tap(s, b) {
        if (nextIdx === steps.length) return;
        list.querySelectorAll('.picked').forEach(function (x) { x.classList.remove('picked'); });
        if (s.i !== nextIdx) {
          mistakes++;
          b.classList.add('picked');
          var msg = nextIdx ? 'Casi. Eso va después. ¿Cuál sigue?' : 'Casi. Eso va después. ¿Cuál va primero?';
          feedback.replaceChildren(UI.line('p', msg));
          Speech.say(msg);
          return;
        }
        nextIdx++;
        doneList.append(el('li', { text: s.text }));
        b.parentNode.remove();
        if (nextIdx < steps.length) {
          hint.firstChild.textContent = '¿Qué sigue?';
          feedback.replaceChildren(UI.line('p', '¡Bien!'));
          list.querySelector('.choice').focus();
          return;
        }
        hint.remove();
        var pts = mistakes === 0 ? 2 : mistakes === 1 ? 1 : 0;
        respond(feedback, mistakes ? '¡Lo lograste! Este es el orden.' : '¡Perfecto! A la primera.', opts,
          { ok: mistakes === 0, mistakes: mistakes, pts: pts, max: 2, q: set.title,
            given: mistakes ? (mistakes === 1 ? 'Con 1 error' : 'Con ' + mistakes + ' errores') : 'Todo en orden',
            answer: set.steps.join(' → '), why: '' });
      }
    }
  };
})();
