// Per-item quiz history in localStorage; falls back to memory if unavailable.
window.Progress = (function () {
  var KEY = 'aprende.v1', data = {};
  var ok = function (n) { return Number.isInteger(n) && n >= 0; };
  try {
    var raw = JSON.parse(localStorage.getItem(KEY));
    if (raw && raw.v === 1 && raw.items && typeof raw.items === 'object') {
      Object.keys(raw.items).forEach(function (id) {
        var r = raw.items[id];
        if (r && ok(r.seen) && ok(r.missed) && r.missed <= r.seen) {
          data[id] = { seen: r.seen, missed: r.missed, last: String(r.last || '') };
        }
      });
    }
  } catch (e) { data = {}; }
  return {
    get: function (id) { return data[id] || { seen: 0, missed: 0, last: '' }; },
    // `src` is 'p' (practice, default) or 'e' (exam); both count here and in the dated log.
    // `given` is the id of the option picked, kept in the log to spot confusions.
    // `exam` is the id of the exam being taken, if any.
    record: function (id, correct, src, given, exam) {
      if (window.Historial) Historial.log(id, correct, src, given, exam);
      if (window.Repaso) Repaso.record(id, correct);
      var r = this.get(id), d = new Date();
      data[id] = { seen: r.seen + 1, missed: r.missed + (correct ? 0 : 1),
        last: d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) };
      try { localStorage.setItem(KEY, JSON.stringify({ v: 1, items: data })); } catch (e) { /* memory only */ }
    },
    clear: function () {
      data = {};
      try { localStorage.removeItem(KEY); } catch (e) { /* memory only */ }
    }
  };
})();
