// Exam building and scoring. No DOM.
window.Exam = (function () {
  var MIN_QUESTIONS = 20, MIN_TOPICS = 2, MAX_QUESTIONS = 50, STEP = 5, PASS = 65;

  return {
    MIN_QUESTIONS: MIN_QUESTIONS, MIN_TOPICS: MIN_TOPICS, MAX_QUESTIONS: MAX_QUESTIONS, STEP: STEP, PASS: PASS,

    // Most questions an exam over these topics can have.
    maxFor: function (topicIds) {
      var total = topicIds.reduce(function (n, id) { return n + Quiz.pool(TOPICS[id]).length; }, 0);
      return Math.min(MAX_QUESTIONS, total);
    },

    // n questions split evenly across the topics (a topic with too few gives its share to
    // the others); inside each topic Quiz.pickRound favors items missed before. Shuffled.
    build: function (topicIds, n) {
      var pools = topicIds.map(function (id) { return Quiz.pool(TOPICS[id]); });
      var total = pools.reduce(function (s, p) { return s + p.length; }, 0);
      n = Math.min(n, total);
      var counts = pools.map(function () { return 0; }), order = UI.shuffle(pools.map(function (p, i) { return i; }));
      for (var k = 0, given = 0; given < n; k++) {
        var i = order[k % order.length];
        if (counts[i] < pools[i].length) { counts[i]++; given++; }
      }
      var picked = [];
      pools.forEach(function (p, i) { picked = picked.concat(Quiz.pickRound(p, counts[i])); });
      return UI.shuffle(picked);
    },

    // Rows and columns for the exam's circles (from 560px wide), fitted to the space:
    // as many rows as fit `height` (34px circle + 6px gap), as many columns as needed,
    // balanced (50 in 13 rows → 13/13/12/12). Columns may take at most 40 % of `width`;
    // past that, rows grow and the page has to scroll (only on very small windows).
    trackLayout: function (n, height, width) {
      var CELL = 40, GAP = 6;
      var rowsFit = Math.max(1, Math.floor((height + GAP) / CELL));
      var cols = Math.ceil(n / rowsFit);
      var maxCols = width ? Math.max(1, Math.floor((0.4 * width + GAP) / CELL)) : cols;
      cols = Math.max(1, Math.min(cols, maxCols));
      return { rows: Math.ceil(n / cols), cols: cols };
    },

    // Ordenar gives 2 points with no wrong taps, 1 with one, 0 with more (see Ask.order).
    score: function (answers) {
      var points = 0, max = 0;
      answers.forEach(function (a) { points += a.pts; max += a.max; });
      var nota = max ? Math.round(100 * points / max) : 0;
      return { points: points, max: max, nota: nota, pass: nota >= PASS };
    },

    message: function (nota) {
      if (nota >= 90) return '¡Excelente! Aprobaste.';
      if (nota >= PASS) return '¡Muy bien! Aprobaste.';
      return '¡Sigue practicando, tú puedes!';
    }
  };
})();
