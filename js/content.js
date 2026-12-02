// Shorthands for writing topic quizzes. All facts come from contenido/ciencias.html.
// Choices are [id, text]. Answers are text only: no pictures, so a drawing can't give the answer away.
window.TOPICS = window.TOPICS || {};
window.Q = {
  // Multiple choice: the answer plus two random others from at least 4 choices, so the trio changes.
  mc: function (id, q, answer, choices, why) {
    return { id: id, q: q, answer: answer, choices: choices, why: why };
  },
  // A closed set of categories (e.g. sólido / líquido / gaseoso): all of them are shown, shuffled.
  cat: function (id, q, answer, categories, why) {
    return { id: id, q: q, answer: answer, choices: categories, cat: true, why: why };
  },
  // Verdadero / falso with at least one true and one false wording of the same fact.
  // One wording is picked each time, so a sentence can't be remembered as "always true".
  vf: function (id, variants, why) {
    return { id: id, vf: variants, why: why };
  }
};
