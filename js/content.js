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
  },
  // Subtopics for Mis resultados, named after the headings in contenido/ciencias.html.
  // `list` is [[id, name, [quiz ids…], anchor], …]; `anchor` is the id of the section in
  // contenido/ciencias.html that teaches it. `sets` maps each sort/order set id to a subtopic id.
  // Lesson cards name their subtopic with `sub`; a subtopic's cards form one micro-lesson.
  // "Mis palabras": [[id, word, definition, [quiz ids], alias?], …]. A word unlocks when one of its
  // questions is answered right. Same words as contenido/ciencias.html › Palabras clave.
  terms: function (topic, list) {
    topic.terms = list.map(function (t) { return { id: t[0], word: t[1], def: t[2], quiz: t[3], alias: t[4] || '' }; });
  },
  subs: function (topic, list, sets) {
    topic.subs = list.map(function (s) { return { id: s[0], name: s[1], quiz: s[2], source: s[3] }; });
    (topic.sort || []).concat(topic.order || []).forEach(function (set) { set.sub = sets[set.id]; });
  }
};
