// Mis resultados: how the child is doing. The top is for the child (stars per topic, what to
// practice, what they know); then exams (chart + list, each opens its report); then a
// collapsed detail for adults (per subtopic, practice vs exam, most-missed questions).
window.SCREENS = window.SCREENS || {};
window.Resultados = (function () {
  var el = UI.el, range = 'todo', SVG = 'http://www.w3.org/2000/svg';

  function allTopics() {
    var out = [];
    CURRICULUM.forEach(function (g) { g.subjects.forEach(function (s) { s.topics.forEach(function (id) { out.push(TOPICS[id]); }); }); });
    return out;
  }
  function subName(topicId, subId) {
    var s = (TOPICS[topicId].subs || []).filter(function (x) { return x.id === subId; })[0];
    return s ? s.name : 'Otros';
  }
  function starText(n) { return '★'.repeat(n) + '☆'.repeat(3 - n); }
  function pctText(t) { var p = Stats.pct(t); return p === null ? '—' : p + ' %'; }
  function ratio(t) { return t && t.total ? t.right + ' de ' + t.total + ' (' + Stats.pct(t) + ' %)' : '—'; }
  function bar(p) {
    return el('span', { class: 'bar', 'aria-hidden': 'true' }, el('span', { style: 'width:' + (p || 0) + '%' }));
  }

  // `notice` (optional) is a status line shown under the title, e.g. after deleting an exam.
  function render(root, notice) {
    Speech.stop();
    var idx = Quiz.index(), since = range === '2s' ? Stats.since(14, Historial.today()) : null;
    var events = Stats.filterEvents(Historial.events(), since);
    var exams = Stats.filterExams(Historial.exams(), since);
    var sum = Stats.summarize(events, idx);
    // Mastery is a state, so it always uses every answer, whatever the period filter says.
    var mastery = Stats.mastery(Historial.events(), idx), sizes = Stats.sizes(idx);
    var h = UI.line('h1', 'Mis resultados');

    var filter = el('div', { class: 'row filter', role: 'group', 'aria-label': 'Periodo' });
    [['todo', 'Todo'], ['2s', 'Últimas 2 semanas']].forEach(function (f) {
      filter.append(el('button', { type: 'button', class: 'big plain toggle-f', 'aria-pressed': range === f[0] ? 'true' : 'false',
        text: (range === f[0] ? '✓ ' : '') + f[1], onclick: function () { range = f[0]; render(root); } }));
    });
    var parts = [UI.emoji('📊'), h, filter];
    if (notice) parts.push(el('p', { role: 'status', class: 'notice', text: notice }));

    if (!sum.all.total && !exams.length) {
      parts.push(UI.line('p', range === '2s' ? 'No hay resultados en las últimas 2 semanas.' : 'Todavía no hay resultados. ¡Juega o haz un examen!'));
      root.replaceChildren.apply(root, parts);
      h.firstChild.focus();
      return;
    }

    // 1. For the child
    parts.push(UI.line('h2', '¿Cómo voy?'));
    var list = el('div', { class: 'how' });
    allTopics().forEach(function (t) {
      var ts = sum.topics[t.id], p = Stats.pct(ts), n = Stats.stars(p);
      list.append(el('a', { class: 'how-row', href: '#/' + t.id },
        UI.emoji(t.emoji), el('span', { class: 'how-title', text: t.title }),
        el('span', { class: 'stars', role: 'img', 'aria-label': p === null ? 'Sin datos' : n + ' de 3 estrellas', text: p === null ? '' : starText(n) }),
        el('span', { class: 'how-pct', text: p === null ? 'Sin datos' : p + ' %' })));
    });
    parts.push(list);

    var weak = Stats.weakest(sum, 3).filter(function (s) { return Stats.pct(s) < Exam.PASS; }).slice(0, 3);
    parts.push(UI.line('h2', 'Practica esto'));
    if (weak.length) {
      var nav = el('nav', { class: 'menu' });
      weak.forEach(function (s) {
        nav.append(UI.tile('#/' + s.topic, TOPICS[s.topic].emoji, TOPICS[s.topic].title + ': ' + subName(s.topic, s.sub) + ' · ' + Stats.pct(s) + ' %'));
      });
      parts.push(nav);
    } else {
      parts.push(UI.line('p', '¡Vas muy bien! No hay nada flojo por ahora.'));
    }
    var strong = Stats.strongest(sum, 3).filter(function (s) { return Stats.pct(s) >= Exam.PASS; }).slice(0, 3);
    if (strong.length) {
      var ul = el('ul', { class: 'know' });
      strong.forEach(function (s) { ul.append(el('li', { text: '⭐ ' + TOPICS[s.topic].title + ': ' + subName(s.topic, s.sub) + ' · ' + Stats.pct(s) + ' %' })); });
      parts.push(UI.line('h2', '¡Ya sabes!'), ul);
    }

    // Confusions: pairs the child mixes up, each with a short practice round
    var conf = Stats.confusions(events, idx, 2).slice(0, 4);
    if (conf.length) {
      parts.push(UI.line('h2', 'Lo que confundes'));
      var cl = el('div', { class: 'confusions' });
      conf.forEach(function (c) {
        var text = 'Confundes "' + c.right.toLowerCase() + '" con "' + c.picked.toLowerCase() + '"';
        cl.append(el('div', { class: 'confusion' },
          UI.line('p', text + ' (' + c.n + ' veces)'),
          el('button', { type: 'button', class: 'big plain', text: 'Practicar esto', onclick: function () { practice(root, c); } })));
      });
      parts.push(cl);
    }

    // 2. Exams
    parts.push(UI.line('h2', 'Exámenes'));
    if (!exams.length) {
      parts.push(el('p', {}, el('span', { text: 'Todavía no hay exámenes en este periodo. ' }), el('a', { href: '#/examen', text: 'Hacer un examen' })));
    } else {
      parts.push(chart(exams.slice(-12)));
      var ex = el('div', { class: 'exam-list' });
      exams.slice().reverse().forEach(function (x) {
        var pass = x.nota >= Exam.PASS;
        var names = x.topics.map(function (id) { return TOPICS[id] ? TOPICS[id].title : id; }).join(', ');
        ex.append(el('button', { type: 'button', class: 'exam-row ' + (pass ? 'pass' : 'fail'), onclick: function () {
          Examen.report(root, x, { back: function () { render(root); }, backLabel: '⬅ Mis resultados',
            onDelete: function () { render(root, 'Examen borrado.'); } });
        } }, el('span', { class: 'ex-date', text: Examen.fmtDate(x.date) }), el('span', { class: 'ex-topics', text: names }),
          el('span', { class: 'ex-nota', text: (pass ? '✓ ' : '✗ ') + x.nota })));
      });
      parts.push(ex);
    }

    // 3. Detail for adults
    var adult = el('details', { class: 'adult' }, el('summary', { text: 'Detalle para adultos' }));
    var acts = el('table', { class: 'tbl' }, el('caption', { text: 'Por actividad' }),
      el('tr', {}, el('th', { text: 'Actividad' }), el('th', { text: 'Aciertos' })));
    [['recordar', 'Recordar'], ['clasificar', 'Clasificar'], ['ordenar', 'Ordenar'], ['examen', 'Examen']].forEach(function (a) {
      acts.append(el('tr', {}, el('td', { text: a[1] }), el('td', { text: ratio(sum.activities[a[0]]) })));
    });
    adult.append(acts);

    // "No entendí": recent doubts, grouped by subtopic, newest first
    var groupsD = {}, doubts = Historial.doubts().filter(function (d) { return !since || d[0] >= since; });
    doubts.forEach(function (d) {
      if (!TOPICS[d[1]]) return;
      var k = d[1] + '/' + d[2], g = groupsD[k] = groupsD[k] || { topic: d[1], sub: d[2], n: 0, last: '', qs: {} };
      g.n++; if (d[0] > g.last) g.last = d[0];
      if (d[3] && idx[d[3]]) g.qs[idx[d[3]].label] = true;
    });
    var dl = Object.keys(groupsD).map(function (k) { return groupsD[k]; })
      .sort(function (a, b) { return a.last < b.last ? 1 : a.last > b.last ? -1 : b.n - a.n; }).slice(0, 8);
    adult.append(el('p', { class: 'caption', text: 'Dijo "No entendí"' }));
    if (!dl.length) adult.append(el('p', { class: 'small', text: 'Nada por ahora.' }));
    else {
      var dul = el('ul', { class: 'missed' });
      dl.forEach(function (g) {
        var qs = Object.keys(g.qs);
        dul.append(el('li', {}, el('strong', { text: TOPICS[g.topic].title + ': ' + subName(g.topic, g.sub) }),
          el('span', { class: 'small', text: ' — ' + g.n + (g.n === 1 ? ' vez' : ' veces') + ' · última ' + Examen.fmtDate(g.last) +
            (qs.length ? ' · ' + qs.slice(0, 2).join(' / ') : '') })));
      });
      adult.append(dul);
    }
    allTopics().forEach(function (t) {
      var ts = sum.topics[t.id];
      if (!ts) return;
      var d = el('details', { class: 'adult-topic' },
        el('summary', { text: t.emoji + ' ' + t.title + ' · ' + pctText(ts) + ' · ' + ts.total + ' respuestas' }));
      var tbl = el('table', { class: 'tbl' }, el('tr', {}, el('th', { text: 'Subtema' }), el('th', { text: 'Estado' }),
        el('th', { text: 'Práctica' }), el('th', { text: 'Examen' }), el('th', { text: 'Total' })));
      (t.subs || []).forEach(function (s) {
        var ss = sum.subs[t.id + '/' + s.id];
        if (!ss) return;
        var stt = Stats.status(mastery, t.id, s.id, sizes[t.id + '/' + s.id]), st = Stats.STATUS[stt];
        tbl.append(el('tr', {}, el('td', { text: s.name }), el('td', {}, el('span', { class: 'status ' + stt, text: st[0] + ' ' + st[1] })),
          el('td', { text: ratio(ss.p) }), el('td', { text: ratio(ss.e) }),
          el('td', {}, bar(Stats.pct(ss)), el('span', { text: ' ' + pctText(ss) }))));
      });
      d.append(tbl);
      var missed = Stats.mostMissed(sum, t.id).slice(0, 6);
      if (missed.length) {
        var ml = el('ul', { class: 'missed' });
        missed.forEach(function (i) {
          ml.append(el('li', {}, el('span', { text: i.label }),
            el('span', { class: 'small', text: ' — falló ' + (i.total - i.right) + ' de ' + i.total + ' · última vez ' + Examen.fmtDate(i.last) })));
        });
        d.append(el('p', { class: 'small', text: 'Preguntas más falladas:' }), ml);
      }
      adult.append(d);
    });
    parts.push(adult);

    root.replaceChildren.apply(root, parts);
    h.firstChild.focus();
  }

  // A short round on the questions behind one confusion, then back to Mis resultados.
  function practice(root, c) {
    var idx = Quiz.index(), entries = c.pids.map(function (p) { return idx[p]; }).filter(Boolean);
    Practice.rounds(root, entries, Practice.showEntry, {
      size: Math.min(6, entries.length), doneTitle: '¡Bien practicado!',
      end: function (first, size) { return 'Acertaste ' + first + ' de ' + size + ' a la primera.'; },
      extra: function (row) { row.append(el('button', { type: 'button', class: 'big plain', text: 'Volver a mis resultados', onclick: function () { render(root); } })); }
    });
  }

  // One series (the nota of each exam): one hue, rounded bar tops on a common baseline,
  // a dashed line at the pass mark, value labels, and a native tooltip per bar.
  function chart(exams) {
    // Width follows the number of exams so text stays readable when the chart shrinks on a phone.
    var W = Math.min(600, Math.max(340, 60 * exams.length + 40)), H = 220, top = 22, bottom = 30, left = 30, right = 10, ih = H - top - bottom;
    var slot = (W - left - right) / exams.length, bw = Math.min(40, slot - 8);
    var y = function (v) { return top + ih * (1 - v / 100); };
    var svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('class', 'chart');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Nota de cada examen: ' + exams.map(function (x) { return Examen.fmtDate(x.date) + ' ' + x.nota; }).join(', '));
    function node(tag, attrs, text) {
      var n = document.createElementNS(SVG, tag);
      Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
      if (text !== undefined) n.textContent = text;
      svg.append(n);
      return n;
    }
    [0, 50, 100].forEach(function (v) {
      node('line', { x1: left, x2: W - right, y1: y(v), y2: y(v), class: 'grid' });
      node('text', { x: left - 6, y: y(v) + 4, 'text-anchor': 'end', class: 'axis' }, v);
    });
    exams.forEach(function (x, i) {
      var cx = left + slot * i + slot / 2, x0 = cx - bw / 2, yv = y(x.nota), base = y(0), r = Math.min(4, (base - yv) / 2);
      var g = node('path', { class: 'bar-mark', d: 'M' + x0 + ',' + base + 'V' + (yv + r) + 'Q' + x0 + ',' + yv + ' ' + (x0 + r) + ',' + yv +
        'H' + (x0 + bw - r) + 'Q' + (x0 + bw) + ',' + yv + ' ' + (x0 + bw) + ',' + (yv + r) + 'V' + base + 'Z' });
      var tip = document.createElementNS(SVG, 'title');
      tip.textContent = Examen.fmtDate(x.date) + ': nota ' + x.nota + ' (' + x.points + ' de ' + x.max + ' puntos)';
      g.append(tip);
      node('text', { x: cx, y: yv - 6, 'text-anchor': 'middle', class: 'val' }, x.nota);
      node('text', { x: cx, y: H - 10, 'text-anchor': 'middle', class: 'axis' }, Examen.fmtDate(x.date).slice(0, 5));
    });
    node('line', { x1: left, x2: W - right, y1: y(Exam.PASS), y2: y(Exam.PASS), class: 'pass-line' });
    node('text', { x: W - right, y: y(Exam.PASS) - 5, 'text-anchor': 'end', class: 'axis' }, 'Aprobar: ' + Exam.PASS);
    return el('figure', { class: 'chart-box' }, el('figcaption', { text: 'Nota de cada examen' }), svg);
  }

  return { render: render, setRange: function (r) { range = r; } };
})();
window.SCREENS.resultados = { title: 'Mis resultados', emoji: '📊', render: function (root) { Resultados.render(root); } };
