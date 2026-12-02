// "Hoy": what to do next. Pure: the screen gathers the facts, this decides.
// Order: a review when 5+ questions are due → a practice exam when the exam is 0-3 days away
// (unless one was already taken today) →
// the next lesson not yet mastered (in the mission's topics, in order) → once every lesson is
// mastered, a practice exam (if none was taken today) → otherwise mixed practice on the weakest topic.
// Without an exam date, the date rule simply never applies.
window.Plan = {
  REVIEW_MIN: 5, EXAM_SOON: 3,
  // facts: { due, daysLeft (number|null), lessons: [{ topic, sub, status }] in order,
  //          weakest: topic id or null, topics: [mission topic ids], examToday: boolean }
  next: function (f) {
    if (f.due >= Plan.REVIEW_MIN) return { kind: 'repaso', count: f.due };
    if (f.daysLeft !== null && f.daysLeft >= 0 && f.daysLeft <= Plan.EXAM_SOON && !f.examToday) return { kind: 'examen', soon: true };
    var lesson = f.lessons.filter(function (l) { return l.status !== 'dominado'; })[0];
    if (lesson) return { kind: 'leccion', topic: lesson.topic, sub: lesson.sub, status: lesson.status };
    if (f.lessons.length && !f.examToday) return { kind: 'examen', soon: false };
    return { kind: 'mezclado', topic: f.weakest || f.topics[0] };
  }
};
