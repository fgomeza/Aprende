// "Hoy" at the top of the home screen: one suggested next step (Plan.next), the review count
// and the optional exam goal. It only suggests: every topic, activity and exam stays one tap away.
// Also "Repaso de hoy" (#/repaso): up to 10 questions due today, mixed, some as "Piensa y revela".
window.SCREENS = window.SCREENS || {};
window.Hoy = (function () {
  var el = UI.el, REVIEW_SIZE = 10;

  function allTopicIds() {
    var out = [];
    CURRICULUM.forEach(function (g) { g.subjects.forEach(function (s) { out = out.concat(s.topics); }); });
    return out;
  }
  function subName(t, id) { var s = (t.subs || []).filter(function (x) { return x.id === id; })[0]; return s ? s.name : id; }

  // The questions for today's review: the mission's topics first, then the rest.
  function dueList(today, idx) {
    var mt = Mision.get().topics, list = Repaso.due(today, idx, mt.length ? mt : null);
    if (mt.length) list = list.concat(Repaso.due(today, idx).filter(function (p) { return list.indexOf(p) < 0; }));
    return list;
  }

  function facts(today) {
    var all = allTopicIds(), topics = Mision.topics(all).filter(function (id) { return all.indexOf(id) >= 0; });
    topics.sort(function (a, b) { return all.indexOf(a) - all.indexOf(b); });
    var idx = Quiz.index(), mastery = Stats.mastery(Historial.events(), idx), sizes = Stats.sizes(idx);
    var lessons = [];
    topics.forEach(function (id) {
      var t = TOPICS[id];
      (t.subs || []).forEach(function (s) {
        if (!t.lessons.some(function (l) { return l.sub === s.id; })) return;
        lessons.push({ topic: id, sub: s.id, status: Stats.status(mastery, id, s.id, sizes[id + '/' + s.id]) });
      });
    });
    var sum = Stats.summarize(Historial.events(), idx), weakest = null, low = 101;
    topics.forEach(function (id) {
      var p = sum.topics[id] && sum.topics[id].total >= 3 ? Stats.pct(sum.topics[id]) : null;
      if (p !== null && p < low) { low = p; weakest = id; }
    });
    return { due: dueList(today, idx).length, daysLeft: Mision.daysLeft(today), lessons: lessons, weakest: weakest,
      topics: topics, examToday: Historial.exams().some(function (x) { return x.date === today; }) };
  }

  function goLesson(topic, sub) {
    return function () {
      ACTIVITIES.conocer.open = { topic: topic, sub: sub };
      var target = '#/' + topic + '/conocer';
      if (location.hash === target) dispatchEvent(new HashChangeEvent('hashchange'));
      else location.hash = target;
    };
  }

  // The section shown on the home screen.
  function section() {
    var today = Historial.today(), f = facts(today), next = Plan.next(f), box = el('section', { class: 'hoy', 'aria-label': 'Hoy' });
    var tile, why;
    if (next.kind === 'repaso') {
      tile = UI.tile('#/repaso', '🔁', 'Repaso de hoy: ' + next.count + ' preguntas');
      why = 'Repasar a tiempo ayuda a no olvidar.';
    } else if (next.kind === 'examen') {
      tile = UI.tile('#/examen', '📝', 'Examen de práctica');
      why = next.soon ? (f.daysLeft === 0 ? '¡Tu examen es hoy! Pruébate una vez más.' : 'Tu examen es pronto. ¡Pruébate!')
        : '¡Ya dominas todas las lecciones! Pruébate con un examen.';
    } else if (next.kind === 'leccion') {
      var t = TOPICS[next.topic];
      tile = UI.tile(goLesson(next.topic, next.sub), t.emoji, 'Lección: ' + subName(t, next.sub));
      why = t.title + (next.status === 'aprendiendo' ? ' · Ya empezaste: ¡sigue hasta dominarla!' : ' · Algo nuevo para aprender.');
    } else {
      tile = UI.tile('#/' + next.topic + '/mezclado', '🔀', 'Mezclado: ' + TOPICS[next.topic].title);
      why = f.examToday ? 'Ya hiciste un examen hoy. Practica lo que más te cuesta.' : 'Practica lo que más te cuesta.';
    }
    tile.classList.add('hoy-main');
    box.append(UI.line('h2', 'Hoy te toca'), tile, el('p', { class: 'small hoy-why', text: why }));
    if (next.kind !== 'repaso' && f.due > 0) {
      box.append(el('a', { class: 'hoy-link', href: '#/repaso', text: '🔁 Repaso de hoy (' + f.due + (f.due === 1 ? ' pregunta)' : ' preguntas)') }));
    }
    box.append(missionCard(today));
    return box;
  }

  function missionCard(today) {
    var m = Mision.get(), left = Mision.daysLeft(today), card = el('div', { class: 'mision-card' });
    if (!m.date && !m.topics.length) {
      card.append(el('a', { class: 'hoy-link', href: '#/mision', text: '📅 Mi examen (opcional): agregar fecha' }));
      return card;
    }
    var text = !m.date ? 'Mi examen: sin fecha' : left > 1 ? 'Mi examen: en ' + left + ' días (' + Examen.fmtDate(m.date) + ')'
      : left === 1 ? 'Mi examen: ¡mañana!' : left === 0 ? 'Mi examen: ¡hoy!' : 'Mi examen ya pasó (' + Examen.fmtDate(m.date) + ')';
    card.append(el('p', { class: 'mision-text', text: '📅 ' + text }));
    if (m.topics.length) card.append(el('p', { class: 'small', text: 'Temas: ' + m.topics.map(function (id) { return TOPICS[id].title; }).join(', ') }));
    card.append(el('a', { class: 'hoy-link', href: '#/mision', text: 'Cambiar' }));
    return card;
  }

  // "Repaso de hoy"
  function review(root) {
    var today = Historial.today(), idx = Quiz.index();
    var list = dueList(today, idx).slice(0, REVIEW_SIZE).map(function (p) { return idx[p]; });
    if (!list.length) {
      var h = UI.line('h1', 'Nada para repasar hoy');
      root.replaceChildren(UI.emoji('🌙'), h, UI.line('p', '¡Vuelve mañana! Mientras, puedes aprender algo nuevo.'),
        el('a', { class: 'big', href: '#/', text: 'Volver al inicio' }));
      h.firstChild.focus();
      return;
    }
    Practice.rounds(root, list, function (host, e, opts) {
      // Questions answered right before (box 2+) sometimes come as recall, without options.
      var recall = e.kind === 'quiz' && !e.q.vf && !e.q.cat && Repaso.box(e.pid) >= 2 && Math.random() < 1 / 3;
      if (recall) Ask.recall(host, e.item, opts); else Practice.showEntry(host, e, opts);
    }, {
      size: list.length, again: false, doneTitle: '¡Repaso listo!',
      end: function (first, size) { return 'Recordaste ' + first + ' de ' + size + ' a la primera.'; },
      extra: function (row) { row.append(el('a', { class: 'big', href: '#/', text: 'Volver al inicio' })); }
    });
  }

  return { section: section, facts: facts, review: review, dueList: dueList };
})();
window.SCREENS.repaso = { title: 'Repaso de hoy', emoji: '🔁', render: function (root) { Hoy.review(root); } };
