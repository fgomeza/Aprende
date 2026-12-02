// Quiz rounds. Answers are text only and shuffled. A missed question returns after at least
// two others, and missed items are favored in later rounds.
window.ACTIVITIES = window.ACTIVITIES || {};
window.ACTIVITIES.recordar = { title: 'Recordar', emoji: '🧠',
  has: function (t) { return !!(t.quiz && t.quiz.length); },
  render: function (root, topic) {
    Practice.rounds(root, Quiz.quizItems(topic), function (host, item, opts) { Ask.quiz(host, item, opts); }, {
      end: function (first, size) { return 'Recordaste ' + first + ' de ' + size + ' a la primera.'; }
    });
  } };
