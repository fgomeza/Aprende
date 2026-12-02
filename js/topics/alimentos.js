// Los alimentos (contenido/ciencias.html#u7).
(function () {
  var ORIGEN = [['vegetal', 'Vegetal', '🥕'], ['animal', 'Animal', '🥚'], ['mineral', 'Mineral', '🧂']];
  var FUNCION = [['constructor', 'Constructor', '💪'], ['energetico', 'Energético', '⚡'], ['regulador', 'Regulador', '🛡️']];
  var DAN = [['vitaminas', 'Vitaminas', '🍓'], ['energia', 'Energía', '⚡'], ['crecer', 'Ayudan a crecer', '📏'],
    ['huesos', 'Fortalecen los huesos', '🦴'], ['fuerza', 'Fuerza', '💪']];

  window.TOPICS.alimentos = {
    id: 'alimentos', title: 'Los alimentos', emoji: '🍎', source: 'u7',
    lessons: [
      { emoji: '🍎', title: 'Los alimentos', lines: ['Nos dan energía para jugar y aprender.', 'Nos ayudan a crecer.', 'Nos mantienen sanos.'] },
      { emoji: '🥕', title: 'Origen vegetal', lines: ['Vienen de las plantas.', 'Verduras, frutas y granos.'] },
      { emoji: '🥚', title: 'Origen animal', lines: ['Vienen de los animales.', 'Huevos, leche, pescado y carne.'] },
      { emoji: '🧂', title: 'Origen mineral', lines: ['Vienen directo de la naturaleza.', 'El agua y la sal.'] },
      { emoji: '💪', title: 'Alimentos constructores', lines: ['Construyen y reparan músculos y huesos.', 'Pollo, pescado, queso y leche.', 'También lentejas y frijoles.'] },
      { emoji: '⚡', title: 'Alimentos energéticos', lines: ['Nos dan energía para el día.', 'Arroz, papa, yuca, plátano y avena.', 'También aguacate y nueces.'] },
      { emoji: '🛡️', title: 'Alimentos reguladores', lines: ['También se llaman protectores.', 'Nos dan vitaminas y minerales.', 'Son las frutas y las verduras.'] },
      { emoji: '🍽️', title: 'Los grupos alimenticios', lines: ['Frutas y verduras: nos dan vitaminas.', 'Cereales: nos dan energía.', 'Lácteos: fortalecen los huesos.'] },
      { emoji: '🫘', title: 'Más grupos', lines: ['Origen animal: ayudan a crecer.', 'Leguminosas: nos dan fuerza.'] },
      { emoji: '✅', title: 'Alimentación saludable', lines: ['Es comer las cantidades necesarias.', 'Los alimentos nos dan defensas.'] },
      { emoji: '📋', title: 'La dieta', lines: ['Es lo que come una persona.', 'La cantidad y el tipo de alimentos.', 'Según lo que necesita.'] },
      { emoji: '🦠', title: 'Alimentos en mal estado', lines: ['Nos pueden enfermar.', 'Se dañan en lugares sucios o muy húmedos.', 'También con agua sucia en las huertas.'] },
      { emoji: '🧊', title: 'Cuida tus alimentos', lines: ['Lava las frutas y verduras.', 'Refrigera la carne, el pollo y la leche.', 'Ten la mesa y las manos limpias.'] }
    ],
    quiz: [
      Q.mc('frutas-origen', '🍎', '¿De qué origen son las frutas?', 'vegetal', ORIGEN, 'Vienen de las plantas.'),
      Q.mc('sal', '🧂', '¿De qué origen es la sal?', 'mineral', ORIGEN, 'La sal viene directo de la naturaleza.'),
      Q.mc('huevo', '🥚', '¿De qué origen son los huevos?', 'animal', ORIGEN, 'Los huevos vienen de los animales.'),
      Q.mc('constructores', '💪', '¿Qué alimentos construyen músculos y huesos?', 'constructor', FUNCION, 'Son los constructores.'),
      Q.mc('energeticos', '⚡', '¿Qué alimentos nos dan energía para jugar?', 'energetico', FUNCION, 'Son los energéticos.'),
      Q.mc('reguladores', '🛡️', '¿Qué alimentos nos dan vitaminas y minerales?', 'regulador', FUNCION, 'Son los reguladores.'),
      Q.mc('protectores', '🛡️', '¿Qué otro nombre tienen los alimentos reguladores?', 'protectores',
        [['protectores', 'Protectores', '🛡️'], ['constructores', 'Constructores', '💪'], ['energeticos', 'Energéticos', '⚡']],
        'También se llaman protectores.'),
      Q.mc('arroz', '🍚', 'El arroz y la papa son alimentos…', 'energetico', FUNCION, 'Nos dan energía.'),
      Q.mc('frijoles', '🫘', 'Los frijoles y las lentejas son alimentos…', 'constructor', FUNCION, 'Ayudan a construir músculos y huesos.'),
      Q.mc('frutas', '🍓', '¿Qué nos dan las frutas y verduras?', 'vitaminas', DAN, 'Nos dan vitaminas.'),
      Q.mc('cereales', '🍞', '¿Qué nos dan los cereales?', 'energia', DAN, 'Los cereales nos dan energía.'),
      Q.mc('lacteos', '🧀', '¿Qué hacen los lácteos?', 'huesos', DAN, 'Los lácteos fortalecen los huesos.'),
      Q.mc('leguminosas', '🫘', '¿Qué nos dan las leguminosas?', 'fuerza', DAN, 'Las leguminosas nos dan fuerza.'),
      Q.mc('dieta', '📋', '¿Qué es la dieta?', 'tipo',
        [['tipo', 'La cantidad y el tipo de alimentos que come alguien', '📋'], ['nada', 'Dejar de comer', '🚫'], ['dulces', 'Comer solo dulces', '🍬']],
        'Es la cantidad y el tipo de alimentos según lo que necesita.'),
      Q.vf('refrigerar', '🥩', 'La carne, el pollo y la leche se deben refrigerar.', true, 'Si no, pierden calidad.'),
      Q.vf('regar', '🚱', 'Regar las huertas con agua sucia está bien.', false, 'El agua sucia daña los alimentos.'),
      Q.vf('humedo', '🦠', 'Guardar alimentos en lugares muy húmedos los daña.', true, 'Pierden calidad en lugares sucios o húmedos.')
    ],
    sort: [
      { id: 'origen', title: '¿De dónde viene?', emoji: '🥕', groups: ORIGEN,
        items: [['fruta', 'Las frutas', '🍎', 'vegetal'], ['verdura', 'Las verduras', '🥦', 'vegetal'], ['granos', 'Los granos', '🌾', 'vegetal'],
          ['huevo', 'Los huevos', '🥚', 'animal'], ['leche', 'La leche', '🥛', 'animal'], ['pescado', 'El pescado', '🐟', 'animal'],
          ['carne', 'La carne', '🥩', 'animal'], ['agua', 'El agua', '💧', 'mineral'], ['sal', 'La sal', '🧂', 'mineral']] },
      { id: 'funcion', title: '¿Constructor, energético o regulador?', emoji: '🍽️', groups: FUNCION,
        items: [['pollo', 'El pollo', '🍗', 'constructor'], ['queso', 'El queso', '🧀', 'constructor'],
          ['frijoles', 'Los frijoles', '🫘', 'constructor'], ['pescado', 'El pescado', '🐟', 'constructor'],
          ['arroz', 'El arroz', '🍚', 'energetico'], ['papa', 'La papa', '🥔', 'energetico'], ['avena', 'La avena', '🥣', 'energetico'],
          ['aguacate', 'El aguacate', '🥑', 'energetico'], ['platano', 'El plátano', '🍌', 'energetico'],
          ['fresa', 'Las frutas', '🍓', 'regulador'], ['lechuga', 'Las verduras', '🥬', 'regulador']] }
    ]
  };
})();
