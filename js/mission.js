// The optional exam goal ("Mi examen"): a date and the topics it covers.
//   aprende.mision.v1  { v: 1, date: 'YYYY-MM-DD' or '', topics: [topic ids] }
// Everything works without it: no date means no countdown, and no topics means all topics.
// Invalid data is ignored; blocked storage → memory.
window.Mision = (function () {
  var KEY = 'aprende.mision.v1', DATE = /^\d{4}-\d\d-\d\d$/;

  function clean(x) {
    var date = x && DATE.test(x.date) ? x.date : '';
    var topics = x && Array.isArray(x.topics) ? x.topics.filter(function (id, i, all) {
      return typeof id === 'string' && window.TOPICS && TOPICS[id] && all.indexOf(id) === i;
    }) : [];
    return { date: date, topics: topics };
  }
  function create(store) {
    var m = { date: '', topics: [] };
    try {
      var raw = store ? JSON.parse(store.getItem(KEY)) : null;
      if (raw && raw.v === 1) m = clean(raw);
    } catch (e) { m = { date: '', topics: [] }; }
    function save() { try { if (store) store.setItem(KEY, JSON.stringify({ v: 1, date: m.date, topics: m.topics })); } catch (e) { /* memory only */ } }

    return {
      get: function () { return { date: m.date, topics: m.topics.slice() }; },
      set: function (x) { m = clean(x); save(); return this.get(); },
      clear: function () { m = { date: '', topics: [] }; save(); },
      // Days from `today` to the exam: 0 = today, negative = already passed, null = no date.
      daysLeft: function (today) {
        if (!m.date) return null;
        var a = new Date(today + 'T12:00:00'), b = new Date(m.date + 'T12:00:00');
        return Math.round((b - a) / 86400000);
      },
      // The topics to aim at: the chosen ones, or every topic.
      topics: function (all) { return m.topics.length ? m.topics.slice() : all.slice(); }
    };
  }

  var store = null;
  try { store = window.localStorage; } catch (e) { store = null; }
  var api = create(store);
  api.create = create;
  return api;
})();
