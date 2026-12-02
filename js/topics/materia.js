// La materia (contenido/ciencias.html#u3). `states`, `changes` and `heat` also drive
// Cambios and Explorar. `name` is what is shown; `aliases` are other names for a change.
// Ids are part of saved progress (materia.nombre.fusion, materia.estado.hielo): don't rename them.
(function () {
  var ESTADOS = [['solido', 'Sólido'], ['liquido', 'Líquido'], ['gas', 'Gaseoso']];
  var t = window.TOPICS.materia = {
    id: 'materia', title: 'La materia', emoji: '💧', source: 'u3',
    extras: ['cambios', 'explorar'],
    states: {
      solido: { name: 'Sólido', emoji: '🧊', rule: 'Tiene forma propia.',
        examples: [['hielo', 'El hielo', '🧊'], ['piedra', 'La piedra', '🪨'], ['lapiz', 'El lápiz', '✏️'],
          ['cubeta', 'La cubeta de plástico', '🪣'], ['oso', 'El oso de peluche', '🧸']] },
      liquido: { name: 'Líquido', emoji: '💧', rule: 'Toma la forma del recipiente.',
        examples: [['agua', 'El agua', '💧'], ['leche', 'La leche', '🥛'], ['jugo', 'El jugo', '🧃'],
          ['aceite', 'El aceite', '🫗'], ['miel', 'La miel', '🍯']] },
      gas: { name: 'Gaseoso', emoji: '💨', rule: 'Llena todo el espacio.',
        examples: [['aire', 'El aire', '🌬️'], ['vapor', 'El vapor de agua', '♨️'], ['helio', 'El helio de un globo', '🎈'],
          ['humo', 'El humo de las fábricas', '🏭']] }
    },
    changes: [
      { id: 'fusion', name: 'Fusión', aliases: [], from: 'solido', to: 'liquido', heat: 'gana',
        emoji: '🍦', example: 'Un helado se derrite.' },
      { id: 'solidificacion', name: 'Solidificación', aliases: [], from: 'liquido', to: 'solido', heat: 'pierde',
        emoji: '🧊', example: 'El agua se congela.' },
      { id: 'evaporacion', name: 'Evaporación', aliases: [], from: 'liquido', to: 'gas', heat: 'gana',
        emoji: '☀️', example: 'Un charco se seca al sol.' },
      { id: 'condensacion', name: 'Condensación', aliases: [], from: 'gas', to: 'liquido', heat: 'pierde',
        emoji: '🥤', example: 'Salen gotitas en un vaso frío.' },
      { id: 'sublimacion', name: 'Sublimación', aliases: [], from: 'solido', to: 'gas', heat: 'gana',
        emoji: '🌫️', example: 'El hielo seco se vuelve gas.' },
      { id: 'deposicion', name: 'Sublimación inversa', aliases: ['Deposición'], from: 'gas', to: 'solido', heat: 'pierde',
        emoji: '❄️', example: 'El vapor se vuelve escarcha.' }
    ],
    heat: { gana: ['🔥', 'Gana calor'], pierde: ['❄️', 'Pierde calor'] },
    steamNote: 'La nube blanca son gotitas. El vapor no se ve.',

    lessons: [
      { emoji: '🧸', title: 'La materia', lines: ['Todo lo que nos rodea es materia.', 'La materia ocupa un espacio.', 'Tus juguetes, tu ropa y el aire son materia.'] },
      { emoji: '🔢', title: 'Tres estados', lines: ['Los objetos pueden estar en tres estados.', 'Sólido, líquido o gaseoso.'] },
      { emoji: '🧸', title: 'Los sólidos', lines: ['Tienen forma propia.', 'Siempre ocupan el mismo espacio.', 'Ejemplos: una cubeta y un oso de peluche.'] },
      { emoji: '🥛', title: 'Los líquidos', lines: ['No tienen forma propia.', 'Toman la forma del recipiente.', 'Ejemplos: agua, leche, aceite y miel.'] },
      { emoji: '🎈', title: 'Los gases', lines: ['No tienen forma propia.', 'Ocupan todo el espacio que tienen.', 'Ejemplos: el aire y el vapor de agua.'] },
      { emoji: '🌡️', title: 'La temperatura', lines: ['Nos dice qué tan caliente o frío está algo.', 'Si cambia la temperatura, cambia el estado.'] },
      { emoji: '🔥', title: 'Al calentar', lines: ['El hielo se vuelve agua líquida.', 'Si sigue calentando, se vuelve vapor.'] },
      { emoji: '❄️', title: 'Al enfriar', lines: ['El vapor se vuelve agua líquida.', 'Si se enfría más, se vuelve hielo.'] },
      { emoji: '🌊', title: 'El ciclo del agua', lines: ['En la naturaleza, el agua cambia de estado siempre.', 'Se llama ciclo del agua o ciclo hidrológico.'] },
      { emoji: '☀️', title: 'Evaporación', lines: ['El Sol calienta el agua del mar.', 'El agua se vuelve vapor y sube.'] },
      { emoji: '☁️', title: 'Condensación', lines: ['Arriba, el vapor se enfría.', 'Se vuelve agua líquida otra vez.'] },
      { emoji: '🌧️', title: 'Precipitación', lines: ['El agua cae de las nubes.', 'Cae como lluvia, granizo o nieve.'] },
      { emoji: '🏔️', title: 'Solidificación y fusión', lines: ['En las montañas altas, el agua se congela.', 'Con el calor, el hielo se derrite.', 'El agua baja por los ríos.'] },
      { emoji: '🌫️', title: 'Sublimación', lines: ['A veces el hielo se vuelve gas directamente.', 'Al revés se llama sublimación inversa.'] },
      { emoji: '🚰', title: 'Cuidemos el agua', lines: ['Todos los seres vivos necesitamos agua.', 'Hay que usarla con responsabilidad.'] }
    ],

    quiz: [
      Q.mc('def', '¿Qué es la materia?', 'espacio',
        [['espacio', 'Todo lo que ocupa un espacio'], ['vivos', 'Solo los seres vivos'], ['agua', 'Solo el agua'], ['juguetes', 'Solo los juguetes']],
        'La materia es todo lo que nos rodea y ocupa un espacio.'),
      Q.mc('estados', '¿Cuáles son los estados de la materia?', 'sls',
        [['sls', 'Sólido, líquido y gaseoso'], ['temp', 'Frío, tibio y caliente'], ['tamano', 'Grande, mediano y pequeño'], ['tacto', 'Duro, suave y áspero']],
        'Los objetos pueden estar en estado sólido, líquido o gaseoso.'),
      Q.cat('forma-propia', '¿Qué estado tiene forma propia?', 'solido', ESTADOS, 'Los sólidos tienen forma definida.'),
      Q.cat('recipiente', '¿Qué estado toma la forma del recipiente?', 'liquido', ESTADOS, 'Los líquidos toman la forma del recipiente.'),
      Q.cat('todo-espacio', '¿Qué estado ocupa todo el espacio que tiene?', 'gas', ESTADOS, 'Los gases ocupan todo el espacio disponible.'),
      Q.mc('temperatura', '¿Qué nos dice la temperatura?', 'calor',
        [['calor', 'Qué tan caliente o frío está algo'], ['peso', 'Cuánto pesa algo'], ['forma', 'Qué forma tiene algo'], ['tamano', 'Qué tan grande es algo']],
        'La temperatura dice qué tan caliente o frío está algo.'),
      Q.mc('precipitacion', 'El agua cae como lluvia, granizo o nieve. ¿Cómo se llama?', 'precipitacion',
        [['precipitacion', 'Precipitación'], ['evaporacion', 'Evaporación'], ['fusion', 'Fusión'], ['condensacion', 'Condensación']],
        'Cuando el agua cae, se llama precipitación.'),
      Q.mc('ciclo', '¿Qué otro nombre tiene el ciclo del agua?', 'hidrologico',
        [['hidrologico', 'Ciclo hidrológico'], ['vida', 'Ciclo de vida'], ['solar', 'Ciclo solar'], ['lunar', 'Ciclo lunar']],
        'También se llama ciclo hidrológico.'),
      Q.mc('sol', '¿Qué calienta el agua del mar para que se evapore?', 'sol',
        [['sol', 'El Sol'], ['luna', 'La Luna'], ['viento', 'El viento'], ['nubes', 'Las nubes']],
        'El Sol calienta el agua y se evapora.'),
      Q.mc('montanas', '¿Dónde se congela el agua en la naturaleza?', 'montanas',
        [['montanas', 'En lo alto de las montañas'], ['mar', 'En el mar'], ['rios', 'En los ríos'], ['desierto', 'En el desierto']],
        'En lo alto de las montañas el agua se enfría mucho.'),
      Q.vf('liquido', [['Los líquidos toman la forma del recipiente.', true], ['Los líquidos tienen forma propia.', false]],
        'Los líquidos no tienen forma propia.'),
      Q.vf('gas', [['Los gases ocupan todo el espacio que tienen.', true], ['Los gases tienen forma definida.', false]],
        'Los gases no tienen forma definida y llenan todo el espacio.'),
      Q.vf('solido', [['Los sólidos tienen forma propia.', true], ['Los sólidos no tienen forma propia.', false]],
        'Los sólidos tienen forma definida.'),
      Q.vf('calentar', [['Si calentamos el hielo, se vuelve agua líquida.', true], ['Si enfriamos el hielo, se vuelve agua líquida.', false]],
        'Al aumentar la temperatura, el sólido pasa a líquido.'),
      Q.vf('enfriar', [['Si el vapor se enfría, se vuelve agua líquida.', true], ['Si el vapor se calienta, se vuelve hielo.', false]],
        'Al bajar la temperatura, el gas pasa a líquido.')
    ],

    order: [
      { id: 'ciclo-agua', title: 'El ciclo del agua', emoji: '🌊', steps: [
        'El Sol calienta el agua del mar.', 'El agua se evapora y sube.',
        'El vapor se enfría y se condensa.', 'El agua cae como lluvia.'] },
      { id: 'calentar', title: 'Calentamos el hielo', emoji: '🔥', steps: [
        'Hielo (sólido)', 'Agua (líquido)', 'Vapor de agua (gas)'] }
    ]
  };

  // Generated questions. `nombre.*` and `calor.*` keep the ids saved before this file had a quiz list.
  var low = { solido: 'sólido', liquido: 'líquido', gas: 'gas' };
  var HEAT = [['gana', 'Gana calor'], ['pierde', 'Pierde calor'], ['igual', 'No cambia']];
  var PATHS = t.changes.map(function (x) { return [x.id, 'De ' + low[x.from] + ' a ' + low[x.to]]; });
  t.changes.forEach(function (c) {
    t.quiz.push(Q.mc('nombre.' + c.id, c.example + ' ¿Cómo se llama?', c.id,
      t.changes.map(function (x) { return [x.id, x.name]; }), 'Se llama ' + c.name.toLowerCase() + '.'));
    t.quiz.push(Q.cat('calor.' + c.id, c.name + ': ¿qué pasa con el calor?', c.heat, HEAT,
      'En la ' + c.name.toLowerCase() + ' ' + t.heat[c.heat][1].toLowerCase() + '.'));
    t.quiz.push(Q.mc('camino.' + c.id, '¿Qué pasa en la ' + c.name.toLowerCase() + '?', c.id, PATHS,
      'En la ' + c.name.toLowerCase() + ' pasa de ' + low[c.from] + ' a ' + low[c.to] + '.'));
  });

  // The states sort keeps the old quiz ids (materia.estado.<example>).
  t.sort = [{ id: 'estados', prefix: 'estado', title: '¿En qué estado está?', emoji: '🧊', groups: ESTADOS, items: [] }];
  Object.keys(t.states).forEach(function (k) {
    t.states[k].examples.forEach(function (e) {
      t.sort[0].items.push([e[0], e[1], e[2], k, t.states[k].rule]);
    });
  });

  var generated = t.quiz.filter(function (q) { return /^(nombre|calor|camino)\./.test(q.id); }).map(function (q) { return q.id; });
  Q.subs(t, [
    ['estados', 'Los estados de la materia', ['def', 'estados', 'forma-propia', 'recipiente', 'todo-espacio', 'liquido', 'gas', 'solido']],
    ['cambios', 'Cambios de estado y temperatura', ['temperatura', 'calentar', 'enfriar'].concat(generated)],
    ['ciclo', 'El ciclo del agua', ['precipitacion', 'ciclo', 'sol', 'montanas']]
  ], { estados: 'estados', 'ciclo-agua': 'ciclo', calentar: 'cambios' });
})();
