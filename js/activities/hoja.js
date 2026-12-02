// Hoja de repaso: one printable page per topic, built from its data (the same as the
// lessons, which come from contenido/ciencias.html): key ideas per subtopic, the sorting tables,
// the sequences in order and the topic's words. "Imprimir" uses the browser's print dialog.
window.ACTIVITIES = window.ACTIVITIES || {};
window.ACTIVITIES.hoja = { title: 'Hoja de repaso', emoji: '🖨️',
  has: function (t) { return !!(t.lessons && t.lessons.length); },
  render: function (root, topic) {
    var el = UI.el, sheet = el('article', { class: 'sheet' });
    sheet.append(el('h1', { text: topic.emoji + ' ' + topic.title, tabindex: '-1' }), el('p', { class: 'small', text: 'Hoja de repaso' }));

    var ideas = el('section', { class: 'sheet-ideas' });
    (topic.subs || []).forEach(function (s) {
      var cards = topic.lessons.filter(function (l) { return l.sub === s.id; });
      if (!cards.length) return;
      var ul = el('ul');
      // One bullet per card: its title in bold (so "No tienen forma propia" keeps its subject), then its lines.
      cards.forEach(function (c) { ul.append(el('li', {}, el('strong', { text: c.title + ': ' }), el('span', { text: c.lines.join(' ') }))); });
      ideas.append(el('div', { class: 'sheet-block' }, el('h2', { text: s.name }), ul));
    });
    sheet.append(ideas);

    (topic.sort || []).forEach(function (set) {
      var tbl = el('table', { class: 'tbl sheet-table' }, el('caption', { text: set.title }));
      var head = el('tr'), row = el('tr');
      set.groups.forEach(function (g) {
        head.append(el('th', { text: g[1] }));
        row.append(el('td', { text: set.items.filter(function (i) { return i[2] === g[0]; }).map(function (i) { return i[1]; }).join(', ') }));
      });
      tbl.append(head, row);
      sheet.append(el('div', { class: 'sheet-block' }, tbl));
    });

    (topic.order || []).forEach(function (set) {
      var ol = el('ol', { class: 'sheet-seq' });
      set.steps.forEach(function (s) { ol.append(el('li', { text: s })); });
      sheet.append(el('div', { class: 'sheet-block' }, el('h2', { text: set.title }), ol));
    });

    if (topic.terms && topic.terms.length) {
      var dl = el('dl', { class: 'words sheet-words' });
      topic.terms.forEach(function (w) { dl.append(el('dt', { text: w.word }), el('dd', { text: w.def + (w.alias ? ' ' + w.alias : '') })); });
      sheet.append(el('div', { class: 'sheet-block' }, el('h2', { text: 'Palabras clave' }), dl));
    }

    var print = el('button', { type: 'button', class: 'big no-print', text: '🖨️ Imprimir', onclick: function () { window.print(); } });
    root.replaceChildren(print, sheet);
    sheet.querySelector('h1').focus();
  } };
