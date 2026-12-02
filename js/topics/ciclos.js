// Ciclos de vida (contenido/ciencias.html#u4).
(function () {
  var GRUPO = [['insecto', 'Insecto', '🐞'], ['anfibio', 'Anfibio', '🐸'], ['reptil', 'Reptil', '🐢'],
    ['ave', 'Ave', '🐦'], ['mamifero', 'Mamífero', '🦌']];

  window.TOPICS.ciclos = {
    id: 'ciclos', title: 'Ciclos de vida', emoji: '🌱', source: 'u4',
    lessons: [
      { emoji: '🔄', title: 'El ciclo de vida', lines: ['Los seres vivos cambian durante su vida.', 'Esos cambios son su ciclo de vida.'] },
      { emoji: '🌰', title: 'Las semillas', lines: ['Muchas plantas nacen de semillas.', 'Como el maíz, el frijol, la lenteja y la guayaba.'] },
      { emoji: '🌱', title: 'La germinación', lines: ['La semilla cae al suelo y recibe agua.', 'Sale una pequeña raíz.', 'Esto se llama germinación.'] },
      { emoji: '🌿', title: 'Tallo y hojas', lines: ['La raíz crece.', 'Sale un tallo pequeño.', 'Del tallo crecen las hojas.'] },
      { emoji: '🌸', title: 'Flores y frutos', lines: ['Luego aparecen las flores.', 'Insectos o el viento ayudan a formar frutos.', 'Los frutos tienen semillas.'] },
      { emoji: '🥀', title: 'La planta se marchita', lines: ['Con el tiempo, la planta se marchita.', 'También si el ambiente no es bueno.'] },
      { emoji: '🐞', title: 'Los insectos', lines: ['Tienen un esqueleto duro por fuera.', 'Tienen seis patas.', 'Muchos pueden volar.'] },
      { emoji: '🦋', title: 'La metamorfosis', lines: ['Algunos insectos cambian muchísimo.', 'Ese gran cambio se llama metamorfosis.', 'Pasa en mariposas y escarabajos.'] },
      { emoji: '🥚', title: 'La mariquita', lines: ['Nace de un huevo.', 'La larva come muchísimo.', 'En la pupa sigue creciendo hasta ser adulta.'] },
      { emoji: '🐟', title: 'Los peces', lines: ['Viven toda su vida en el agua.', 'Huevo, larva, alevino y pez adulto.', 'Un alevino es un pez joven.'] },
      { emoji: '🐸', title: 'Los anfibios', lines: ['Los sapos y las ranas son anfibios.', 'También pasan por la metamorfosis.'] },
      { emoji: '〰️', title: 'La rana', lines: ['Nace de huevos puestos en el agua.', 'El renacuajo tiene cola y no tiene patas.', 'La rana adulta vive en agua y tierra.'] },
      { emoji: '🐢', title: 'Los reptiles', lines: ['Serpientes, lagartijas y tortugas nacen de huevos.', 'Muchos crecen sin el cuidado de sus padres.'] },
      { emoji: '🐦', title: 'Las aves', lines: ['Nacen de huevos.', 'Los padres cuidan los huevos.', 'Alimentan a los polluelos hasta que vuelan.'] },
      { emoji: '🦌', title: 'Los mamíferos', lines: ['Crecen en el vientre de su madre.', 'Al nacer toman leche materna.', 'Venados, zorros, jaguares y ballenas.'] }
    ],
    quiz: [
      Q.mc('def', '🔄', '¿Qué es el ciclo de vida?', 'cambios',
        [['cambios', 'Los cambios de un ser vivo en su vida', '🔄'], ['agua', 'El camino del agua', '💧'], ['estaciones', 'Las estaciones del año', '🍂']],
        'Es el conjunto de cambios de un ser vivo.'),
      Q.mc('germinacion', '🌱', 'De la semilla sale una raíz. ¿Cómo se llama?', 'germinacion',
        [['germinacion', 'Germinación', '🌱'], ['metamorfosis', 'Metamorfosis', '🦋'], ['evaporacion', 'Evaporación', '☀️']],
        'Se llama germinación.'),
      Q.mc('semilla', '🌰', '¿Qué necesita la semilla para germinar?', 'agua',
        [['agua', 'Agua', '💧'], ['hielo', 'Hielo', '🧊'], ['arena', 'Arena seca', '🏜️']],
        'Si recibe suficiente agua, sale la raíz.'),
      Q.mc('frutos', '🍎', '¿Qué tienen adentro los frutos?', 'semillas',
        [['semillas', 'Semillas', '🌰'], ['raices', 'Raíces', '🫚'], ['hojas', 'Hojas', '🍃']],
        'Los frutos contienen las semillas.'),
      Q.mc('ayudan', '🐝', '¿Qué ayuda a que las flores den frutos?', 'insectos',
        [['insectos', 'Los insectos o el viento', '🐝'], ['piedras', 'Las piedras', '🪨'], ['luna', 'La Luna', '🌙']],
        'Los insectos o el viento ayudan.'),
      Q.mc('patas', '🐞', '¿Cuántas patas tiene un insecto?', 'seis',
        [['seis', 'Seis patas', '🐞'], ['ocho', 'Ocho patas', '🕷️'], ['cuatro', 'Cuatro patas', '🐕']],
        'Los insectos tienen seis patas.'),
      Q.mc('metamorfosis', '🦋', '¿Cómo se llama el gran cambio de la mariposa?', 'metamorfosis',
        [['metamorfosis', 'Metamorfosis', '🦋'], ['germinacion', 'Germinación', '🌱'], ['condensacion', 'Condensación', '☁️']],
        'Se llama metamorfosis.'),
      Q.mc('pupa', '🟡', '¿Cómo se llama el capullo de la larva?', 'pupa',
        [['pupa', 'Pupa', '🟡'], ['huevo', 'Huevo', '🥚'], ['alevino', 'Alevino', '🐠']],
        'La larva se encierra en una pupa.'),
      Q.vf('larva', '🐛', 'La larva come muy poco.', false, 'La larva come gran cantidad de alimento.'),
      Q.mc('alevino', '🐠', '¿Qué es un alevino?', 'pez',
        [['pez', 'Un pez joven', '🐠'], ['rana', 'Una rana joven', '🐸'], ['huevo', 'Un huevo de ave', '🥚']],
        'Los alevinos son peces todavía no maduros.'),
      Q.mc('renacuajo', '〰️', '¿Cómo es un renacuajo?', 'cola',
        [['cola', 'Tiene cola y no tiene patas', '〰️'], ['patas', 'Tiene patas y no tiene cola', '🐸'], ['alas', 'Tiene alas', '🪽']],
        'El renacuajo tiene cola y no tiene patas.'),
      Q.vf('rana', '🐸', 'La rana adulta vive en el agua y en la tierra.', true, 'Puede vivir en el agua y en tierra firme.'),
      Q.vf('peces', '🐟', 'Los peces viven toda su vida en el agua.', true, 'Los peces habitan únicamente en el agua.'),
      Q.vf('sapos', '🐸', 'Los sapos y las mariposas son insectos.', false, 'El sapo es un anfibio. La mariposa sí es un insecto.'),
      Q.mc('polluelos', '🐣', '¿Cómo se llaman las crías de las aves?', 'polluelos',
        [['polluelos', 'Polluelos', '🐣'], ['renacuajos', 'Renacuajos', '〰️'], ['alevinos', 'Alevinos', '🐠']],
        'Las crías de las aves son polluelos.'),
      Q.mc('mamiferos', '🍼', '¿Qué toman los mamíferos al nacer?', 'leche',
        [['leche', 'Leche materna', '🍼'], ['semillas', 'Semillas', '🌰'], ['agua', 'Solo agua', '💧']],
        'Se alimentan de la leche materna.'),
      Q.vf('reptiles', '🐢', 'Muchos reptiles crecen sin el cuidado de sus padres.', true, 'Muchos crecen sin sus progenitores.')
    ],
    sort: [
      { id: 'nacimiento', title: '¿Cómo nace?', emoji: '🥚',
        groups: [['huevo', 'Nace de un huevo', '🥚'], ['vientre', 'Crece en el vientre de su madre', '🤰']],
        items: [['serpiente', 'La serpiente', '🐍', 'huevo'], ['tortuga', 'La tortuga', '🐢', 'huevo'],
          ['lagartija', 'La lagartija', '🦎', 'huevo'], ['pajaro', 'El pájaro', '🐦', 'huevo'],
          ['rana', 'La rana', '🐸', 'huevo'], ['pez', 'El pez', '🐟', 'huevo'], ['mariquita', 'La mariquita', '🐞', 'huevo'],
          ['venado', 'El venado', '🦌', 'vientre'], ['zorro', 'El zorro', '🦊', 'vientre'],
          ['jaguar', 'El jaguar', '🐆', 'vientre'], ['ballena', 'La ballena', '🐋', 'vientre']] },
      { id: 'grupos', title: '¿Qué tipo de animal es?', emoji: '🐾', groups: GRUPO,
        items: [['mariquita', 'La mariquita', '🐞', 'insecto'], ['mariposa', 'La mariposa', '🦋', 'insecto'],
          ['escarabajo', 'El escarabajo', '🪲', 'insecto'], ['rana', 'La rana', '🐸', 'anfibio'],
          ['sapo', 'El sapo', '🐸', 'anfibio'], ['serpiente', 'La serpiente', '🐍', 'reptil'],
          ['tortuga', 'La tortuga', '🐢', 'reptil'], ['lagartija', 'La lagartija', '🦎', 'reptil'],
          ['pajaro', 'El pájaro', '🐦', 'ave'], ['gallina', 'La gallina', '🐔', 'ave'],
          ['venado', 'El venado', '🦌', 'mamifero'], ['zorro', 'El zorro', '🦊', 'mamifero'],
          ['ballena', 'La ballena', '🐋', 'mamifero']] }
    ],
    order: [
      { id: 'planta', title: 'La planta con flor', emoji: '🌸', steps: [
        ['La semilla germina y sale la raíz.', '🌰'], ['Sale el tallo y crecen las hojas.', '🌿'],
        ['Aparecen las flores.', '🌸'], ['Salen los frutos con semillas.', '🍎'], ['La planta se marchita.', '🥀']] },
      { id: 'mariquita', title: 'La mariquita', emoji: '🐞', steps: [
        ['Huevo', '🥚'], ['Larva', '🐛'], ['Pupa', '🟡'], ['Mariquita adulta', '🐞']] },
      { id: 'pez', title: 'El pez', emoji: '🐟', steps: [
        ['Huevo', '🥚'], ['Larva', '🫧'], ['Alevino', '🐠'], ['Pez adulto', '🐟']] },
      { id: 'rana', title: 'La rana', emoji: '🐸', steps: [
        ['Huevo', '🥚'], ['Renacuajo', '〰️'], ['Rana joven', '🐸'], ['Rana adulta', '🪷']] }
    ]
  };
})();
