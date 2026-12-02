// Question screens shared by practice (Recordar, Clasificar, Ordenar) and Examen, so a question
// looks the same everywhere. Each renders into `host`, gives feedback right away, then calls
// opts.onAnswer(result) with { ok, pts, max, q, given, answer, why }. With opts.onNext a
// "Seguir" button (or opts.nextLabel) is added. Answers are text only and shuffled.
// With opts.doubt = { topic, sub, pid, lesson } a small "No entendí" button is added too
// (Ask.doubtButton); `lesson: true` then offers to re-read that subtopic's lesson.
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
    if (opts.doubt) feedback.append(doubtButton(opts.doubt));
  }

  // Records a doubt in Historial; then, if asked, offers the subtopic's micro-lesson.
  function doubtButton(d) {
    var box = el('div', { class: 'doubt-box' });
    var b = el('button', { type: 'button', class: 'doubt', text: '🤔 No entendí', onclick: function () {
      Historial.saveDoubt(d);
      var parts = [el('p', { class: 'small', role: 'status', text: 'Anotado ✓. Lo vamos a repasar.' })];
      if (d.lesson) {
        parts.push(el('button', { type: 'button', class: 'big plain', text: '📖 Leer la lección', onclick: function () {
          ACTIVITIES.conocer.open = { topic: d.topic, sub: d.sub };
          var target = '#/' + d.topic + '/conocer';
          if (location.hash === target) dispatchEvent(new HashChangeEvent('hashchange'));
          else location.hash = target;
        } }));
      }
      box.replaceChildren.apply(box, parts);
    } });
    box.append(b);
    return box;
  }
  function mark(buttons, rightId, picked) {
    buttons.forEach(function (x) {
      x.disabled = true;
      if (x.dataset.id === rightId) { x.classList.add('right'); x.append('✅'); }
    });
    if (picked) picked.classList.add('picked');
  }

  return {
    doubtButton: doubtButton,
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
          { ok: right, pts: right ? 1 : 0, max: 1, q: shown.q, given: c.text, givenId: c.id, answer: rightText, why: shown.why });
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
          { ok: right, pts: right ? 1 : 0, max: 1, q: set.title + ' ' + it.text, given: names[g[0]], givenId: g[0],
            answer: names[it.group], why: it.why });
      }
    },

    // "Piensa y revela": recall without options, for a question the child has answered right
    // before. Question → think or say it → "Ver respuesta" → right answer and why → the child
    // says whether they knew it. That answer is recorded like any other.
    recall: function (host, item, opts) {
      var shown = item.ask();
      var right = shown.choices.filter(function (c) { return c.id === shown.answer; })[0].text;
      var h = UI.line('h1', shown.q), list = el('div', { class: 'choices' });
      var feedback = el('div', { class: 'feedback', 'aria-live': 'polite' });
      var reveal = el('button', { type: 'button', class: 'choice reveal', 'data-id': 'ver', onclick: show }, el('span', { text: '👀 Ver respuesta' }));
      list.append(reveal);
      host.append(el('p', { class: 'recall-tag', text: 'Piensa y revela' }), h,
        UI.line('p', 'Piénsalo o dilo en voz alta. Luego mira si acertaste.'), list, feedback);
      h.firstChild.focus();

      function show() {
        var card = el('div', { class: 'card answer' }, UI.line('p', right, 'big-answer'));
        if (shown.why) card.append(UI.line('p', shown.why, 'small'));
        var yes = el('button', { type: 'button', class: 'choice', 'data-id': 'si', onclick: function () { judge(true); } }, el('span', { text: '✓ Lo sabía' }));
        var no = el('button', { type: 'button', class: 'choice', 'data-id': 'no', onclick: function () { judge(false); } }, el('span', { text: 'No lo sabía' }));
        list.replaceChildren(card, el('div', { class: 'line' }, yes, UI.speak('Lo sabía')), el('div', { class: 'line' }, no, UI.speak('No lo sabía')));
        Speech.say(right);
        yes.focus();
      }
      function judge(knew) {
        list.querySelectorAll('.choice').forEach(function (x) { x.disabled = true; });
        respond(feedback, knew ? '¡Muy bien!' : 'Ahora ya lo sabes. Volverá pronto para repasar.', opts,
          { ok: knew, pts: knew ? 1 : 0, max: 1, q: shown.q, given: knew ? 'Lo sabía' : 'No lo sabía', answer: right, why: shown.why });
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
