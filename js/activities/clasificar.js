// Sorting: one example at a time, the child taps the group it belongs in. Group buttons are
// text only and shuffled each round. Placed examples stay visible inside their group.
window.ACTIVITIES = window.ACTIVITIES || {};
window.ACTIVITIES.clasificar = { title: 'Clasificar', emoji: '🗂️',
  has: function (t) { return !!(t.sort && t.sort.length); },
  render: function (root, topic) {
    var el = UI.el, sets = topic.sort;
    function choose() { UI.chooser(root, '¿Qué quieres clasificar?', sets, play); }

    function play(set) {
      var groups, placed;
      Practice.rounds(root, Quiz.sortItems(topic, set), function (host, it, opts) {
        Ask.sort(host, set, it, groups, placed, opts);
      }, {
        onStart: function () { groups = UI.shuffle(set.groups); placed = Object.create(null); },
        end: function (first, size) { return 'Acertaste ' + first + ' de ' + size + ' a la primera.'; },
        extra: function (row) {
          if (sets.length > 1) row.append(el('button', { type: 'button', class: 'big plain', text: 'Elegir otro', onclick: choose }));
        }
      });
    }
    if (sets.length === 1) play(sets[0]); else choose();
  } };
