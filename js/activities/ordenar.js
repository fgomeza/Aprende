// Sequences: the child taps the steps (text only, shuffled) in order. A wrong tap costs
// nothing; it only marks the set as "not right the first time" in the progress history.
window.ACTIVITIES = window.ACTIVITIES || {};
window.ACTIVITIES.ordenar = { title: 'Ordenar', emoji: '🔢',
  has: function (t) { return !!(t.order && t.order.length); },
  render: function (root, topic) {
    var el = UI.el, sets = topic.order;
    function choose() { UI.chooser(root, '¿Qué quieres ordenar?', sets, play); }

    function play(set) {
      Speech.stop();
      var host = el('div', { class: 'ask' });
      root.replaceChildren(host);
      Ask.order(host, set, { onAnswer: function (r) {
        Progress.record(Quiz.orderId(topic, set), r.ok);
        var again = el('button', { type: 'button', class: 'big', text: 'Otra vez', onclick: function () { play(set); } });
        var row = el('div', { class: 'row' }, again);
        if (sets.length > 1) row.append(el('button', { type: 'button', class: 'big plain', text: 'Elegir otro', onclick: choose }));
        var h = UI.line('h1', r.ok ? '¡Perfecto! A la primera.' : '¡Lo lograste!');
        root.replaceChildren(UI.emoji('🎉'), h, el('p', { class: 'small', text: set.title }), host.querySelector('.steps'), row,
          Ask.doubtButton({ topic: topic.id, sub: set.sub, pid: Quiz.orderId(topic, set), lesson: true }));
        h.firstChild.focus();
      } });
    }
    if (sets.length === 1) play(sets[0]); else choose();
  } };
