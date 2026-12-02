// Mezclado: one practice round mixing every kind of question of a topic (Recordar questions,
// Clasificar examples and Ordenar sequences together), with the usual round rules.
window.ACTIVITIES = window.ACTIVITIES || {};
window.ACTIVITIES.mezclado = { title: 'Mezclado', emoji: '🔀',
  has: function (t) {
    var kinds = {};
    Quiz.pool(t).forEach(function (e) { kinds[e.kind] = true; });
    return Object.keys(kinds).length >= 2;
  },
  render: function (root, topic) {
    Practice.rounds(root, Quiz.pool(topic), Practice.showEntry, {
      size: 8,
      end: function (first, size) { return 'Acertaste ' + first + ' de ' + size + ' a la primera.'; }
    });
  } };
