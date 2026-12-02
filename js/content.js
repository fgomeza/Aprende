// Shorthands for writing topic files. All facts come from contenido/ciencias.html.
// Choices and examples are [id, text, emoji].
window.TOPICS = window.TOPICS || {};
window.Q = {
  // Multiple choice: the answer plus two random distractors are shown.
  mc: function (id, emoji, q, answer, choices, why) {
    return { id: id, emoji: emoji, q: q, answer: answer, choices: choices, why: why };
  },
  // Verdadero / falso.
  vf: function (id, emoji, q, isTrue, why) {
    return { id: id, emoji: emoji, q: q, vf: isTrue, why: why };
  }
};
