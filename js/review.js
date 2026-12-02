// Spaced review (Leitner boxes), for "Repaso de hoy".
//   aprende.repaso.v1  { v: 1, items: { pid: { box: 1-4, due: 'YYYY-MM-DD' } } }
// A right answer moves a question up one box; it comes back after 1, 3, 7 or 14 days.
// A miss sends it to box 1, due tomorrow. Every recorded answer (practice, lessons, exam)
// updates it through Progress.record. Dates come from the device clock; a wrong clock only
// makes reviews come early or late. Invalid data is ignored; blocked storage → memory.
window.Repaso = (function () {
  var KEY = 'aprende.repaso.v1', DAYS = [1, 3, 7, 14], DATE = /^\d{4}-\d\d-\d\d$/;

  function addDays(day, n) {
    var d = new Date(day + 'T12:00:00');
    d.setDate(d.getDate() + n);
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function valid(r) { return r && [1, 2, 3, 4].indexOf(r.box) >= 0 && DATE.test(r.due); }

  function create(store) {
    var items = {};
    try {
      var raw = store ? JSON.parse(store.getItem(KEY)) : null;
      if (raw && raw.v === 1 && raw.items && typeof raw.items === 'object') {
        Object.keys(raw.items).forEach(function (pid) { if (valid(raw.items[pid])) items[pid] = { box: raw.items[pid].box, due: raw.items[pid].due }; });
      }
    } catch (e) { items = {}; }
    function save() { try { if (store) store.setItem(KEY, JSON.stringify({ v: 1, items: items })); } catch (e) { /* memory only */ } }

    return {
      DAYS: DAYS,
      addDays: addDays,
      // `today` is optional (tests pass a fixed date).
      record: function (pid, ok, today) {
        today = today || Historial.today();
        var own = Object.prototype.hasOwnProperty.call(items, pid) ? items[pid] : null;
        var box = ok ? Math.min(4, (own ? own.box : 0) + 1) : 1;
        items[pid] = { box: box, due: addDays(today, ok ? DAYS[box - 1] : 1) };
        save();
      },
      box: function (pid) { return Object.prototype.hasOwnProperty.call(items, pid) ? items[pid].box : 0; },
      // Questions due on or before `today` that still exist (`index`), optionally only from `topics`;
      // the most overdue first, then the lowest box.
      due: function (today, index, topics) {
        return Object.keys(items).filter(function (pid) {
          return items[pid].due <= today && index[pid] && (!topics || !topics.length || topics.indexOf(index[pid].topic) >= 0);
        }).sort(function (a, b) {
          return items[a].due < items[b].due ? -1 : items[a].due > items[b].due ? 1 : items[a].box - items[b].box;
        });
      },
      all: function () { return JSON.parse(JSON.stringify(items)); }
    };
  }

  var store = null;
  try { store = window.localStorage; } catch (e) { store = null; }
  var api = create(store);
  api.create = create;
  return api;
})();
