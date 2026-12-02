// Dated answer log and saved exams, for Mis resultados. Separate from progress.js, whose
// per-item totals only decide what comes up in practice rounds.
//   aprende.log.v1       { v: 1, e: [[date, pid, ok, src], …] }  date YYYY-MM-DD, ok 0/1, src 'p' | 'e'
//   aprende.examenes.v1  { v: 1, exams: [{ date, topics, points, max, nota, answers: [...] }] }
// Invalid data is ignored; if storage is blocked, everything lives in memory for the visit.
window.Historial = (function () {
  var LOG = 'aprende.log.v1', EXAMS = 'aprende.examenes.v1', MAX_EVENTS = 20000, MAX_EXAMS = 50;
  var DATE = /^\d{4}-\d\d-\d\d$/;

  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function validEvent(e) {
    return Array.isArray(e) && DATE.test(e[0]) && typeof e[1] === 'string' && (e[2] === 0 || e[2] === 1) &&
      (e[3] === 'p' || e[3] === 'e');
  }
  function validExam(x) {
    var n = function (v) { return typeof v === 'number' && v >= 0; };
    return x && typeof x === 'object' && DATE.test(x.date) && Array.isArray(x.topics) && n(x.points) && n(x.max) &&
      x.points <= x.max && n(x.nota) && Array.isArray(x.answers) && x.answers.every(function (a) {
        return a && typeof a.pid === 'string' && n(a.pts) && n(a.max) && a.pts <= a.max;
      });
  }

  // `store` is localStorage or anything with getItem/setItem (null = memory only).
  function create(store) {
    var events = [], exams = [];
    function read(key) {
      try { return store ? JSON.parse(store.getItem(key)) : null; } catch (e) { return null; }
    }
    function write(key, value) {
      try { if (store) store.setItem(key, JSON.stringify(value)); } catch (e) { /* memory only */ }
    }
    var rawLog = read(LOG), rawExams = read(EXAMS);
    if (rawLog && rawLog.v === 1 && Array.isArray(rawLog.e)) events = rawLog.e.filter(validEvent).slice(-MAX_EVENTS);
    if (rawExams && rawExams.v === 1 && Array.isArray(rawExams.exams)) exams = rawExams.exams.filter(validExam).slice(-MAX_EXAMS);

    return {
      today: today,
      log: function (pid, ok, src) {
        events.push([today(), pid, ok ? 1 : 0, src === 'e' ? 'e' : 'p']);
        if (events.length > MAX_EVENTS) events = events.slice(-MAX_EVENTS);
        write(LOG, { v: 1, e: events });
      },
      events: function () { return events.slice(); },
      saveExam: function (x) {
        x = Object.assign({ date: today() }, x);
        if (!validExam(x)) return false;
        exams.push(x);
        if (exams.length > MAX_EXAMS) exams = exams.slice(-MAX_EXAMS);
        write(EXAMS, { v: 1, exams: exams });
        return true;
      },
      exams: function () { return exams.slice(); }
    };
  }

  var store = null;
  try { store = window.localStorage; } catch (e) { store = null; }
  var api = create(store);
  api.create = create;
  api.limits = { events: MAX_EVENTS, exams: MAX_EXAMS };
  return api;
})();
