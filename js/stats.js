// Aggregation for Mis resultados. No DOM. Events are [date, pid, ok, src] from Historial;
// `index` is Quiz.index() (pid → { topic, sub, kind, label }). Unknown pids are skipped.
window.Stats = (function () {
  var ACTIVITY = { quiz: 'recordar', sort: 'clasificar', order: 'ordenar' };
  function tally() { return { right: 0, total: 0 }; }
  function add(t, ok) { t.total++; if (ok) t.right++; }

  return {
    // Date string `days` days before `today` (YYYY-MM-DD), for the "Últimas 2 semanas" filter.
    since: function (days, today) {
      var d = today ? new Date(today + 'T12:00:00') : new Date();
      d.setDate(d.getDate() - days);
      return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    },
    filterEvents: function (events, since) {
      return since ? events.filter(function (e) { return e[0] >= since; }) : events;
    },
    filterExams: function (exams, since) {
      return since ? exams.filter(function (x) { return x.date >= since; }) : exams;
    },
    // Where an answer came from: 'examen' or the practice activity.
    activity: function (e, entry) { return e[3] === 'e' ? 'examen' : ACTIVITY[entry.kind]; },

    summarize: function (events, index) {
      var out = { all: tally(), topics: {}, subs: {}, items: {}, activities: {} };
      events.forEach(function (e) {
        var x = index[e[1]];
        if (!x) return;
        var ok = e[2] === 1, src = e[3], act = Stats.activity(e, x);
        var t = out.topics[x.topic] = out.topics[x.topic] || { id: x.topic, right: 0, total: 0, activities: {} };
        var key = x.topic + '/' + x.sub;
        var s = out.subs[key] = out.subs[key] || { topic: x.topic, sub: x.sub, right: 0, total: 0, p: tally(), e: tally() };
        var it = out.items[e[1]] = out.items[e[1]] || { pid: e[1], topic: x.topic, sub: x.sub, label: x.label, right: 0, total: 0, last: '' };
        add(out.all, ok); add(t, ok); add(s, ok); add(s[src], ok); add(it, ok);
        add(t.activities[act] = t.activities[act] || tally(), ok);
        add(out.activities[act] = out.activities[act] || tally(), ok);
        if (e[0] > it.last) it.last = e[0];
      });
      return out;
    },
    pct: function (t) { return t && t.total ? Math.round(100 * t.right / t.total) : null; },
    stars: function (pct) { return pct === null ? 0 : pct >= 90 ? 3 : pct >= 65 ? 2 : pct >= 40 ? 1 : 0; },

    // Subtopics with at least `min` answers, weakest first.
    weakest: function (summary, min) {
      return Object.keys(summary.subs).map(function (k) { return summary.subs[k]; })
        .filter(function (s) { return s.total >= (min || 3); })
        .sort(function (a, b) { return Stats.pct(a) - Stats.pct(b) || b.total - a.total; });
    },
    strongest: function (summary, min) { return Stats.weakest(summary, min).reverse(); },

    // Questions of a topic missed at least once, most missed first.
    mostMissed: function (summary, topicId) {
      return Object.keys(summary.items).map(function (k) { return summary.items[k]; })
        .filter(function (i) { return i.topic === topicId && i.right < i.total; })
        .sort(function (a, b) { return (b.total - b.right) - (a.total - a.right) || Stats.pct(a) - Stats.pct(b); });
    }
  };
})();
