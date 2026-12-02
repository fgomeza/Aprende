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

    // Mastery per subtopic ("topic/sub" → { seen, lastRight, days }), from all events in order.
    // Counts each question once, by its latest answer; `days` = dates with a right answer.
    mastery: function (events, index) {
      var per = {}, out = {};
      events.forEach(function (e) {
        var x = index[e[1]];
        if (!x) return;
        var p = per[e[1]] = per[e[1]] || { key: x.topic + '/' + x.sub, last: 0, days: {} };
        p.last = e[2];
        if (e[2] === 1) p.days[e[0]] = true;
      });
      Object.keys(per).forEach(function (pid) {
        var p = per[pid], s = out[p.key] = out[p.key] || { seen: 0, lastRight: 0, days: {} };
        s.seen++;
        if (p.last === 1) s.lastRight++;
        Object.keys(p.days).forEach(function (d) { s.days[d] = true; });
      });
      return out;
    },
    // 'dominado' needs proof that lasts: at least min(3, questions in the subtopic) questions seen,
    // 80 % of them right the last time, and right answers on 2 or more different days.
    // 'aprendiendo' once anything was answered; otherwise 'nuevo'.
    status: function (mastery, topicId, subId, size) {
      var s = mastery[topicId + '/' + subId];
      if (!s || !s.seen) return 'nuevo';
      var days = Object.keys(s.days).length;
      return s.seen >= Math.min(3, size || 3) && s.lastRight / s.seen >= 0.8 && days >= 2 ? 'dominado' : 'aprendiendo';
    },
    STATUS: { nuevo: ['○', 'Nuevo'], aprendiendo: ['◐', 'Aprendiendo'], dominado: ['●', 'Dominado'] },
    // Questions per subtopic ("topic/sub" → count), for `status`.
    sizes: function (index) {
      var out = {};
      Object.keys(index).forEach(function (pid) { var x = index[pid], k = x.topic + '/' + x.sub; out[k] = (out[k] || 0) + 1; });
      return out;
    },

    // "Confunde A con B": wrong answers that picked option B when the answer was A, grouped by
    // topic and pair of names across questions (e.g. Evaporación / Condensación). Needs the
    // optional 5th log field; only multiple choice and sorting (not V/F or Ordenar). `min` times.
    confusions: function (events, index, min) {
      var out = {};
      function name(list, id) { var c = list.filter(function (x) { return x[0] === id; })[0]; return c ? c[1] : null; }
      events.forEach(function (e) {
        if (e[2] !== 0 || !e[4]) return;
        var x = index[e[1]], right = null, picked = null;
        if (!x) return;
        if (x.kind === 'quiz' && x.q && Array.isArray(x.q.choices)) { right = name(x.q.choices, x.q.answer); picked = name(x.q.choices, e[4]); }
        else if (x.kind === 'sort') { right = name(x.set.groups, x.item.group); picked = name(x.set.groups, e[4]); }
        if (!right || !picked || right === picked) return;
        var k = x.topic + '|' + right + '|' + picked;
        var c = out[k] = out[k] || { topic: x.topic, right: right, picked: picked, n: 0, pids: [], last: '' };
        c.n++;
        if (c.pids.indexOf(e[1]) < 0) c.pids.push(e[1]);
        if (e[0] > c.last) c.last = e[0];
      });
      return Object.keys(out).map(function (k) { return out[k]; })
        .filter(function (c) { return c.n >= (min || 2); })
        .sort(function (a, b) { return b.n - a.n || (a.last < b.last ? 1 : -1); });
    },

    // Questions of a topic missed at least once, most missed first.
    mostMissed: function (summary, topicId) {
      return Object.keys(summary.items).map(function (k) { return summary.items[k]; })
        .filter(function (i) { return i.topic === topicId && i.right < i.total; })
        .sort(function (a, b) { return (b.total - b.right) - (a.total - a.right) || Stats.pct(a) - Stats.pct(b); });
    }
  };
})();
