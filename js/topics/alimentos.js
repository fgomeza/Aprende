// Los alimentos (contenido/ciencias.html#u7).
(function () {
  var ORIGEN = [['vegetal', 'Vegetal'], ['animal', 'Animal'], ['mineral', 'Mineral']];
  var FUNCION = [['constructor', 'Constructor'], ['energetico', 'Energético'], ['regulador', 'Regulador']];
  var DAN = [['vitaminas', 'Vitaminas'], ['energia', 'Energía'], ['crecer', 'Ayudan a crecer'], ['huesos', 'Fortalecen los huesos'], ['fuerza', 'Fuerza']];
  var GRUPOS = [['frutas', 'Frutas y verduras'], ['cereales', 'Cereales'], ['animal', 'De origen animal'],
    ['lacteos', 'Lácteos'], ['leguminosas', 'Leguminosas']];
  window.TOPICS.alimentos = {
    id: 'alimentos', title: 'Los alimentos', emoji: '🍎', source: 'u7',
    lessons: [
      { sub: 'origen', emoji: '🍎', title: 'Los alimentos', lines: ['Nos dan energía para jugar y aprender.', 'Nos ayudan a crecer.', 'Nos mantienen sanos.'] },
      { sub: 'origen', emoji: '🥕', title: 'Origen vegetal', lines: ['Vienen de las plantas.', 'Verduras, frutas y granos.'] },
      { sub: 'origen', emoji: '🥚', title: 'Origen animal', lines: ['Vienen de los animales.', 'Huevos, leche, pescado y carne.'] },
      { sub: 'origen', emoji: '🧂', title: 'Origen mineral', lines: ['Vienen directo de la naturaleza.', 'El agua y la sal.'] },
      { sub: 'funcion', emoji: '💪', title: 'Alimentos constructores', lines: ['Construyen y reparan músculos y huesos.', 'Pollo, pescado, queso y leche.', 'También lentejas y frijoles.'] },
      { sub: 'funcion', emoji: '⚡', title: 'Alimentos energéticos', lines: ['Nos dan energía para el día.', 'Arroz, papa, yuca, plátano y avena.', 'También aguacate y nueces.'] },
      { sub: 'funcion', emoji: '🛡️', title: 'Alimentos reguladores', lines: ['También se llaman protectores.', 'Nos dan vitaminas y minerales.', 'Son las frutas y las verduras.'] },
      { sub: 'grupos', emoji: '🍽️', title: 'Los grupos alimenticios', lines: ['Frutas y verduras: nos dan vitaminas.', 'Cereales: nos dan energía.', 'Lácteos: fortalecen los huesos.'] },
      { sub: 'grupos', emoji: '🫘', title: 'Más grupos', lines: ['Origen animal: ayudan a crecer.', 'Leguminosas: nos dan fuerza.'] },
      { sub: 'calidad', emoji: '✅', title: 'Alimentación saludable', lines: ['Es comer las cantidades necesarias.', 'Los alimentos nos dan defensas.'] },
      { sub: 'calidad', emoji: '📋', title: 'La dieta', lines: ['Es lo que come una persona.', 'La cantidad y el tipo de alimentos.', 'Según lo que necesita.'] },
      { sub: 'calidad', emoji: '🦠', title: 'Alimentos en mal estado', lines: ['Nos pueden enfermar.', 'Se dañan en lugares sucios o muy húmedos.', 'También con agua sucia en las huertas.'] },
      { sub: 'calidad', emoji: '🧊', title: 'Cuida tus alimentos', lines: ['Lava las frutas y verduras.', 'Refrigera la carne, el pollo y la leche.', 'Ten la mesa y las manos limpias.'] }
    ],
    quiz: [
      Q.cat('frutas-origen', '¿De qué origen son las frutas?', 'vegetal', ORIGEN, 'Vienen de las plantas.'),
      Q.cat('sal', '¿De qué origen es la sal?', 'mineral', ORIGEN, 'La sal viene directo de la naturaleza.'),
      Q.cat('huevo', '¿De qué origen son los huevos?', 'animal', ORIGEN, 'Los huevos vienen de los animales.'),
      Q.mc('mineral-ej', '¿Cuál alimento es de origen mineral?', 'sal',
        [['sal', 'La sal'], ['leche', 'La leche'], ['manzana', 'La manzana'], ['arroz', 'El arroz']],
        'La sal y el agua son de origen mineral.'),
      Q.mc('animal-ej', '¿Cuál alimento es de origen animal?', 'huevo',
        [['huevo', 'El huevo'], ['agua', 'El agua'], ['papa', 'La papa'], ['sal', 'La sal']],
        'El huevo viene de un animal.'),
      Q.cat('constructores', '¿Qué alimentos construyen músculos y huesos?', 'constructor', FUNCION, 'Son los constructores.'),
      Q.cat('energeticos', '¿Qué alimentos nos dan energía para jugar?', 'energetico', FUNCION, 'Son los energéticos.'),
      Q.cat('reguladores', '¿Qué alimentos nos dan vitaminas y minerales?', 'regulador', FUNCION, 'Son los reguladores.'),
      Q.mc('reguladores-ej', '¿Qué alimentos son reguladores?', 'frutas',
        [['frutas', 'Las frutas y las verduras'], ['arroz', 'El arroz y la papa'], ['pollo', 'El pollo y el queso'], ['frijoles', 'Los frijoles y las lentejas']],
        'Las frutas y verduras son reguladores.'),
      Q.mc('protectores', '¿Qué otro nombre tienen los alimentos reguladores?', 'protectores',
        [['protectores', 'Protectores'], ['constructores', 'Constructores'], ['energeticos', 'Energéticos'], ['harinosos', 'Harinosos']],
        'También se llaman protectores.'),
      Q.cat('arroz', 'El arroz y la papa son alimentos…', 'energetico', FUNCION, 'Nos dan energía.'),
      Q.cat('frijoles', 'Los frijoles y las lentejas son alimentos…', 'constructor', FUNCION, 'Ayudan a construir músculos y huesos.'),
      Q.mc('frutas', '¿Qué nos dan las frutas y verduras?', 'vitaminas', DAN, 'Nos dan vitaminas.'),
      Q.mc('cereales', '¿Qué nos dan los cereales?', 'energia', DAN, 'Los cereales nos dan energía.'),
      Q.mc('lacteos', '¿Qué hacen los lácteos?', 'huesos', DAN, 'Los lácteos fortalecen los huesos.'),
      Q.mc('leguminosas', '¿Qué nos dan las leguminosas?', 'fuerza', DAN, 'Las leguminosas nos dan fuerza.'),
      Q.mc('fortalecen', '¿Qué grupo fortalece los huesos?', 'lacteos', GRUPOS, 'Los lácteos fortalecen los huesos.'),
      Q.mc('vitaminas', '¿Qué grupo nos da vitaminas?', 'frutas', GRUPOS, 'Las frutas y verduras nos dan vitaminas.'),
      Q.mc('dieta', '¿Qué es la dieta?', 'tipo',
        [['tipo', 'El tipo y la cantidad de comida'], ['nada', 'Dejar de comer todo el día'],
          ['dulces', 'Comer solo dulces y helados'], ['rapido', 'Comer muy rápido sin masticar']],
        'Es la cantidad y el tipo de alimentos según lo que necesita.'),
      Q.vf('saludable', [['Alimentación saludable es comer las cantidades necesarias.', true],
        ['Alimentación saludable es comer todo lo que quiera.', false]], 'Hay que comer las cantidades necesarias.'),
      Q.vf('refrigerar', [['La carne, el pollo y la leche se deben refrigerar.', true],
        ['La carne y la leche no necesitan refrigerarse.', false]], 'Si no se refrigeran, pierden calidad.'),
      Q.vf('regar', [['Hay que regar las huertas con agua limpia.', true], ['Regar las huertas con agua sucia está bien.', false]],
        'El agua sucia daña los alimentos.'),
      Q.vf('humedo', [['Guardar alimentos en lugares muy húmedos los daña.', true],
        ['Los lugares sucios y húmedos cuidan los alimentos.', false]], 'Pierden calidad en lugares sucios o húmedos.')
    ],
    sort: [
      { id: 'origen', title: '¿De dónde viene?', emoji: '🥕', groups: ORIGEN,
        items: [['fruta', 'Las frutas', 'vegetal'], ['verdura', 'Las verduras', 'vegetal'], ['granos', 'Los granos', 'vegetal'],
          ['huevo', 'Los huevos', 'animal'], ['leche', 'La leche', 'animal'], ['pescado', 'El pescado', 'animal'],
          ['carne', 'La carne', 'animal'], ['agua', 'El agua', 'mineral'], ['sal', 'La sal', 'mineral']] },
      { id: 'funcion', title: '¿Constructor, energético o regulador?', emoji: '🍽️', groups: FUNCION,
        items: [['pollo', 'El pollo', 'constructor'], ['queso', 'El queso', 'constructor'],
          ['frijoles', 'Los frijoles', 'constructor'], ['pescado', 'El pescado', 'constructor'],
          ['arroz', 'El arroz', 'energetico'], ['papa', 'La papa', 'energetico'], ['avena', 'La avena', 'energetico'],
          ['aguacate', 'El aguacate', 'energetico'], ['platano', 'El plátano', 'energetico'],
          ['fresa', 'Las frutas', 'regulador'], ['lechuga', 'Las verduras', 'regulador']] }
    ]
  };
  Q.subs(window.TOPICS.alimentos, [
    ['origen', 'Origen de los alimentos', ['frutas-origen', 'sal', 'huevo', 'mineral-ej', 'animal-ej'], 'alimentos-origen'],
    ['funcion', 'Constructores, energéticos y reguladores', ['constructores', 'energeticos', 'reguladores', 'reguladores-ej', 'protectores', 'arroz', 'frijoles'], 'alimentos-funcion'],
    ['grupos', 'Grupos alimenticios', ['frutas', 'cereales', 'lacteos', 'leguminosas', 'fortalecen', 'vitaminas'], 'alimentos-grupos'],
    ['calidad', 'Dieta y calidad de los alimentos', ['dieta', 'saludable', 'refrigerar', 'regar', 'humedo'], 'alimentos-calidad']
  ], { origen: 'origen', funcion: 'funcion' });
  Q.terms(window.TOPICS.alimentos, [
    ['vegetal', 'Origen vegetal', 'Alimentos que vienen de las plantas.', ['frutas-origen']],
    ['animal', 'Origen animal', 'Alimentos que vienen de los animales.', ['huevo', 'animal-ej']],
    ['mineral', 'Origen mineral', 'Lo que viene directo de la naturaleza, como el agua y la sal.', ['sal', 'mineral-ej']],
    ['constructores', 'Alimentos constructores', 'Construyen y reparan músculos y huesos.', ['constructores', 'frijoles']],
    ['energeticos', 'Alimentos energéticos', 'Nos dan energía para jugar y aprender.', ['energeticos', 'arroz']],
    ['reguladores', 'Alimentos reguladores', 'Nos dan vitaminas y minerales.', ['reguladores', 'reguladores-ej', 'protectores'], 'También se llaman protectores.'],
    ['leguminosas', 'Leguminosas', 'Frijoles y lentejas. Nos dan fuerza.', ['leguminosas']],
    ['lacteos', 'Lácteos', 'La leche y el queso. Fortalecen los huesos.', ['lacteos', 'fortalecen']],
    ['dieta', 'Dieta', 'El tipo y la cantidad de comida que come una persona.', ['dieta']]
  ]);
})();
