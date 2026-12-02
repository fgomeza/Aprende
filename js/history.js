// Dated answer log and saved exams, for Mis resultados. Separate from progress.js, whose
// per-item totals only decide what comes up in practice rounds.
//   aprende.log.v1       { v: 1, e: [[date, pid, ok, src, given?, exam?], …] }  date YYYY-MM-DD, ok 0/1, src 'p' | 'e',
//                        given = id of the option picked (optional; only on wrong answers; '' when absent but exam is set),
//                        exam = id of the exam the answer belongs to (optional; older exam answers have none)
//   aprende.examenes.v1  { v: 1, exams: [{ id?, date, topics, points, max, nota, answers: [...] }] }
//   aprende.dudas.v1     { v: 1, d: [[date, topic, sub, pid], …] }  "No entendí" taps (pid '' on lesson cards)
// Invalid data is ignored; if storage is blocked, everything lives in memory for the visit.
window.Historial = (function () {
  var LOG = 'aprende.log.v1', EXAMS = 'aprende.examenes.v1', DOUBTS = 'aprende.dudas.v1';
  var MAX_EVENTS = 20000, MAX_EXAMS = 50, MAX_DOUBTS = 500;
  var DATE = /^\d{4}-\d\d-\d\d$/;

  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function validEvent(e) {
    return Array.isArray(e) && e.length >= 4 && e.length <= 6 && DATE.test(e[0]) && typeof e[1] === 'string' &&
      (e[2] === 0 || e[2] === 1) && (e[3] === 'p' || e[3] === 'e') && e.slice(4).every(function (x) { return typeof x === 'string'; });
  }
  function validExam(x) {
    var n = function (v) { return typeof v === 'number' && v >= 0; };
    return x && typeof x === 'object' && (x.id === undefined || (typeof x.id === 'string' && x.id.length > 0)) && DATE.test(x.date) && Array.isArray(x.topics) && n(x.points) && n(x.max) &&
      x.points <= x.max && n(x.nota) && Array.isArray(x.answers) && x.answers.every(function (a) {
        return a && typeof a.pid === 'string' && n(a.pts) && n(a.max) && a.pts <= a.max;
      });
  }

  function validDoubt(d) {
    return Array.isArray(d) && d.length === 4 && DATE.test(d[0]) && d.slice(1).every(function (x) { return typeof x === 'string'; }) &&
      d[1].length > 0 && d[2].length > 0;
  }

  // `store` is localStorage or anything with getItem/setItem (null = memory only).
  function create(store) {
    var events = [], exams = [], doubts = [];
    function read(key) {
      try { return store ? JSON.parse(store.getItem(key)) : null; } catch (e) { return null; }
    }
    function write(key, value) {
      try { if (store) store.setItem(key, JSON.stringify(value)); } catch (e) { /* memory only */ }
    }
    var rawLog = read(LOG), rawExams = read(EXAMS), rawDoubts = read(DOUBTS);
    if (rawLog && rawLog.v === 1 && Array.isArray(rawLog.e)) events = rawLog.e.filter(validEvent).slice(-MAX_EVENTS);
    if (rawExams && rawExams.v === 1 && Array.isArray(rawExams.exams)) exams = rawExams.exams.filter(validExam).slice(-MAX_EXAMS);
    if (rawDoubts && rawDoubts.v === 1 && Array.isArray(rawDoubts.d)) doubts = rawDoubts.d.filter(validDoubt).slice(-MAX_DOUBTS);

    return {
      today: today,
      // `exam` (optional) is the id of the exam this answer belongs to, so deleting the exam removes it.
      log: function (pid, ok, src, given, exam) {
        var e = [today(), pid, ok ? 1 : 0, src === 'e' ? 'e' : 'p'];
        var g = !ok && typeof given === 'string' && given ? given : '';
        if (typeof exam === 'string' && exam) e.push(g, exam);
        else if (g) e.push(g);
        events.push(e);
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
      exams: function () { return exams.slice(); },
      // Removes one saved exam and its answers from the log, so results no longer count it.
      // Exams saved before ids existed: each answer removes the latest untagged exam event of
      // that day with the same question and result.
      deleteExam: function (x) {
        var i = x && x.id ? exams.findIndex(function (y) { return y.id === x.id; }) : exams.indexOf(x);
        if (i < 0) return false;
        x = exams[i];
        exams.splice(i, 1);
        if (x.id) {
          events = events.filter(function (e) { return e[5] !== x.id; });
        } else {
          var drop = {};
          x.answers.forEach(function (a) {
            var ok = a.pts === a.max ? 1 : 0;
            for (var k = events.length - 1; k >= 0; k--) {
              var e = events[k];
              if (!drop[k] && !e[5] && e[3] === 'e' && e[0] === x.date && e[1] === a.pid && e[2] === ok) { drop[k] = true; break; }
            }
          });
          events = events.filter(function (e, k) { return !drop[k]; });
        }
        write(EXAMS, { v: 1, exams: exams });
        write(LOG, { v: 1, e: events });
        return true;
      },
      // "No entendí": which subtopic (and question, if any) the child didn't understand.
      saveDoubt: function (x) {
        var d = [today(), String(x.topic || ''), String(x.sub || ''), String(x.pid || '')];
        if (!validDoubt(d)) return false;
        doubts.push(d);
        if (doubts.length > MAX_DOUBTS) doubts = doubts.slice(-MAX_DOUBTS);
        write(DOUBTS, { v: 1, d: doubts });
        return true;
      },
      doubts: function () { return doubts.slice(); }
    };
  }

  var store = null;
  try { store = window.localStorage; } catch (e) { store = null; }
  var api = create(store);
  api.create = create;
  api.limits = { events: MAX_EVENTS, exams: MAX_EXAMS, doubts: MAX_DOUBTS };
  return api;
})();
