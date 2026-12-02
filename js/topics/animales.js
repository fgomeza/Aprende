// Animales que nos pueden hacer daño (contenido/ciencias.html#u5).
(function () {
  var ENF = [['dengue', 'Dengue, zika y chikungunya'], ['malaria', 'Malaria'], ['chagas', 'Mal de Chagas'],
    ['lepto', 'Leptospirosis'], ['lyme', 'Enfermedad de Lyme'], ['tifus', 'Tifus'], ['alergias', 'Alergias']];
  var ANI = [['aedes', 'El mosquito Aedes aegypti'], ['anopheles', 'El mosquito Anopheles'], ['chinche', 'La chinche'],
    ['raton', 'El ratón'], ['garrapata', 'La garrapata'], ['pulga', 'La pulga'], ['cucaracha', 'La cucaracha']];
  window.TOPICS.animales = {
    id: 'animales', title: 'Animales que hacen daño', emoji: '🦟', source: 'u5',
    lessons: [
      { emoji: '🐄', title: 'Animales que ayudan', lines: ['La mayoría de los animales nos ayudan.', 'Nos dan alimentos y materias primas.'] },
      { emoji: '⚠️', title: 'Animales que dañan', lines: ['Algunos animales afectan nuestra salud.', 'Pasan enfermedades con picaduras o mordeduras.', 'O con alimentos contaminados.'] },
      { emoji: '🦟', title: 'El mosquito Aedes aegypti', lines: ['También se llama mosquito momia.', 'Transmite dengue, zika y chikungunya.', 'Pone sus huevos en agua estancada.'] },
      { emoji: '🦟', title: 'El mosquito Anopheles', lines: ['Transmite un parásito llamado Plasmodium.', 'Ese parásito causa la malaria.'] },
      { emoji: '🪳', title: 'La chinche', lines: ['Una chinche se llama Triatoma dimidiata.', 'Transmite el mal de Chagas.'] },
      { emoji: '🐜', title: 'La pulga', lines: ['La pulga puede transmitir tifus.', 'Las pulgas de las ratas llevan la peste bubónica.', 'Vive en animales domésticos y de corral.'] },
      { emoji: '🕷️', title: 'La garrapata', lines: ['Puede transmitir la enfermedad de Lyme.', 'Vive en animales domésticos y de corral.'] },
      { emoji: '🐭', title: 'El ratón', lines: ['Transmite leptospirosis con sus orines.', 'Vive en basureros, calles y jardines.'] },
      { emoji: '🪰', title: 'Mosca, cucaracha y piojo', lines: ['La mosca pasa parásitos que enferman la panza.', 'La cucaracha produce alergias.', 'El piojo puede infectar el cuero cabelludo.'] },
      { emoji: '🍖', title: 'Cuidado con la comida', lines: ['La carne mal cocinada puede tener parásitos.', 'La orina de rata puede contaminar alimentos.'] },
      { emoji: '🌽', title: 'Plagas en los cultivos', lines: ['Hormigas, chinches, langostas y mapaches dañan cultivos.', 'Pueden arruinar las cosechas.'] },
      { emoji: '🧹', title: 'Mantén todo limpio', lines: ['Limpia la casa, la escuela y la comunidad.', 'Báñate y lávate las manos.'] },
      { emoji: '🪣', title: 'Nada de agua estancada', lines: ['No dejes agua en recipientes sin tapa.', 'Ni en canoas ni en llantas viejas.', 'Así no se crían mosquitos.'] },
      { emoji: '🗑️', title: 'Basura con tapa', lines: ['Usa basureros con tapa.', 'No desperdicies frutas ni verduras.'] },
      { emoji: '🐶', title: 'Cuida a tu mascota', lines: ['Báñala seguido.', 'Ponle todas sus vacunas.', 'Llévala al veterinario cada año.'] }
    ],
    quiz: [
      Q.mc('aedes', '¿Qué transmite el mosquito Aedes aegypti?', 'dengue', ENF, 'Transmite dengue, zika y chikungunya.'),
      Q.mc('anopheles', '¿Qué enfermedad causa el parásito del mosquito Anopheles?', 'malaria', ENF, 'Causa la malaria.'),
      Q.mc('chinche', '¿Qué transmite la chinche Triatoma dimidiata?', 'chagas', ENF, 'Transmite el mal de Chagas.'),
      Q.mc('raton', '¿Qué transmite el ratón con sus orines?', 'lepto', ENF, 'Transmite leptospirosis.'),
      Q.mc('garrapata', '¿Qué puede transmitir la garrapata?', 'lyme', ENF, 'La enfermedad de Lyme.'),
      Q.mc('pulga', '¿Qué puede transmitir la pulga?', 'tifus', ENF, 'La pulga puede transmitir tifus.'),
      Q.mc('cucaracha', '¿Qué produce la cucaracha?', 'alergias', ENF, 'La cucaracha produce alergias.'),
      Q.mc('quien-dengue', '¿Qué animal transmite el dengue?', 'aedes', ANI, 'El mosquito Aedes aegypti.'),
      Q.mc('quien-malaria', '¿Qué animal transmite la malaria?', 'anopheles', ANI, 'El mosquito Anopheles.'),
      Q.mc('quien-chagas', '¿Qué animal transmite el mal de Chagas?', 'chinche', ANI, 'La chinche Triatoma dimidiata.'),
      Q.mc('quien-lepto', '¿Qué animal transmite la leptospirosis?', 'raton', ANI, 'El ratón, por medio de sus orines.'),
      Q.mc('quien-lyme', '¿Qué animal transmite la enfermedad de Lyme?', 'garrapata', ANI, 'La garrapata.'),
      Q.mc('estancada', '¿Dónde pone sus huevos el Aedes aegypti?', 'agua',
        [['agua', 'En agua estancada'], ['arena', 'En la arena seca'], ['hojas', 'En las hojas de los árboles'], ['nieve', 'En la nieve']],
        'Los pone en recipientes con agua estancada.'),
      Q.mc('mosca', '¿Dónde se reproduce la mosca?', 'basura',
        [['basura', 'En la basura y los excrementos'], ['flores', 'En las flores'], ['limpia', 'En el agua limpia'], ['nubes', 'En las nubes']],
        'Se reproduce en la basura y los excrementos.'),
      Q.mc('piojo', '¿Dónde vive el piojo?', 'cabeza',
        [['cabeza', 'En la cabeza de algunas personas'], ['agua', 'En el agua'], ['arboles', 'En los árboles'], ['arena', 'En la arena']],
        'El piojo vive en la cabeza.'),
      Q.mc('carne', '¿Cómo se puede transmitir la toxoplasmosis?', 'carne',
        [['carne', 'Comiendo carne mal cocinada'], ['agua', 'Tomando agua limpia'], ['fruta', 'Comiendo frutas lavadas'], ['dormir', 'Durmiendo mucho']],
        'Por comer carne mal cocinada.'),
      Q.mc('veterinario', '¿Cada cuánto llevas a tu mascota al veterinario?', 'ano',
        [['ano', 'Al menos una vez al año'], ['nunca', 'Nunca'], ['diez', 'Cada diez años'], ['perdida', 'Solo si se pierde']],
        'Al menos una vez al año.'),
      Q.vf('cultivos', [['Las hormigas y las langostas pueden dañar los cultivos.', true],
        ['Las langostas ayudan a que crezcan las cosechas.', false]], 'Algunos animales dañan la planta, la raíz o el fruto.'),
      Q.vf('todos', [['La mayoría de los animales nos ayudan.', true], ['Todos los animales son dañinos para las personas.', false]],
        'Muchos animales nos dan alimentos y materias primas.'),
      Q.vf('llantas', [['Las llantas viejas con agua son criaderos de mosquitos.', true],
        ['Dejar llantas viejas con agua ayuda a evitar mosquitos.', false]], 'Los mosquitos ponen huevos en agua estancada.'),
      Q.vf('tapa', [['La basura debe ir en basureros con tapa.', true], ['Es mejor dejar la basura destapada.', false]],
        'Así no se crían animales dañinos.')
    ],
    sort: [
      { id: 'evitar', title: '¿Los evita o los atrae?', emoji: '🦟',
        groups: [['evita', 'Evita animales dañinos'], ['atrae', 'Atrae animales dañinos']],
        items: [['tapa', 'Basurero con tapa', '🗑️', 'evita'], ['limpiar', 'Limpiar la casa', '🧹', 'evita'],
          ['vacunar', 'Vacunar a la mascota', '💉', 'evita'], ['lavar', 'Lavar frutas y verduras', '🥦', 'evita'],
          ['congelar', 'Guardar la carne en el congelador', '🧊', 'evita'],
          ['llantas', 'Llantas viejas con agua', '🛞', 'atrae'], ['balde', 'Un balde con agua sin tapa', '🪣', 'atrae'],
          ['basura', 'Basura tirada en el suelo', '🚯', 'atrae'], ['desperdicio', 'Frutas tiradas que se pudren', '🍌', 'atrae']] }
    ]
  };
  Q.subs(window.TOPICS.animales, [
    ['enfermedades', 'Qué enfermedades transmiten', ['aedes', 'anopheles', 'chinche', 'raton', 'garrapata', 'pulga', 'cucaracha',
      'quien-dengue', 'quien-malaria', 'quien-chagas', 'quien-lepto', 'quien-lyme']],
    ['donde', 'Dónde viven', ['estancada', 'mosca', 'piojo']],
    ['alimentos-cultivos', 'Alimentos y cultivos', ['carne', 'cultivos', 'todos']],
    ['prevenir', 'Cómo evitarlos', ['veterinario', 'llantas', 'tapa']]
  ], { evitar: 'prevenir' });
})();
