// Fuerza, trabajo y máquinas (contenido/ciencias.html#u2).
(function () {
  var MAT = [['elastico', 'Elástico', '🌈'], ['plastico', 'Plástico', '🟡'], ['rigido', 'Rígido', '🔩']];
  var MAQ = [['palanca', 'Palanca', '⚖️'], ['plano', 'Plano inclinado', '📐'], ['polea', 'Polea', '🏗️'],
    ['rueda', 'Rueda', '🛞'], ['cuna', 'Cuña', '🪓']];
  var EFECTO = [['doblar', 'Dobla', '📄'], ['moldear', 'Moldea', '🟡'], ['mover', 'Mueve', '📦'], ['detener', 'Detiene', '🧤']];

  window.TOPICS.fuerza = {
    id: 'fuerza', title: 'Fuerza y máquinas', emoji: '💪', source: 'u2',
    lessons: [
      { emoji: '💪', title: '¿Qué es la fuerza?', lines: ['La fuerza es una acción.', 'Puede producir cambios en un objeto.'] },
      { emoji: '📄', title: 'Doblar y moldear', lines: ['Con fuerza doblamos papel o ropa.', 'Con fuerza moldeamos la plasticina.'] },
      { emoji: '📦', title: 'Mover y detener', lines: ['Empujar o jalar mueve un objeto.', 'Un portero detiene la bola con sus manos.'] },
      { emoji: '🌈', title: 'Objetos elásticos', lines: ['Recuperan su forma al dejar de hacer fuerza.', 'Ejemplos: una liga y un resorte.'] },
      { emoji: '🟡', title: 'Objetos plásticos', lines: ['No recuperan su forma.', 'Ejemplos: la plasticina y la arcilla.'] },
      { emoji: '🔩', title: 'Objetos rígidos', lines: ['Solo cambian con una fuerza muy grande.', 'Ejemplos: el acero y el hierro.'] },
      { emoji: '♻️', title: 'Reutilizar', lines: ['Algunas cosas se usan una sola vez.', 'Como botellas de refresco y bolsas.', 'Pide ayuda a un adulto para reutilizarlas.'] },
      { emoji: '📦', title: 'El trabajo', lines: ['En ciencias, el trabajo es otra cosa.', 'Hay trabajo si una fuerza mueve un objeto.'] },
      { emoji: '🪨', title: 'Sin movimiento, no hay trabajo', lines: ['Empujo una caja y se mueve: hay trabajo.', 'Empujo una roca y no se mueve: no hay trabajo.'] },
      { emoji: '⚙️', title: 'Las máquinas', lines: ['Tienen una o varias piezas.', 'Nos ahorran esfuerzo y tiempo.', 'Necesitan energía para funcionar.'] },
      { emoji: '⚡', title: 'Energía de las máquinas', lines: ['Puede venir de personas o animales.', 'O de la electricidad, un combustible o el viento.'] },
      { emoji: '✂️', title: 'Ejemplos de máquinas', lines: ['La tijera corta papel y tela.', 'La bicicleta nos lleva a lugares cercanos.', 'La retroexcavadora usa gasolina y mueve tierra.'] },
      { emoji: '⚖️', title: 'Máquinas simples', lines: ['Tienen pocas piezas.', 'Funcionan con la energía de nuestro cuerpo.', 'Palanca, plano inclinado, polea, rueda y cuña.'] },
      { emoji: '📐', title: 'Palanca y plano inclinado', lines: ['La palanca es una barra apoyada en un punto.', 'El plano inclinado es como una rampa.', 'Con ellos movemos cosas con menos esfuerzo.'] },
      { emoji: '🏗️', title: 'Polea, rueda y cuña', lines: ['La polea es una rueda con una cuerda.', 'La rueda gira sobre un eje.', 'La cuña sirve para apretar o partir.'] },
      { emoji: '🚜', title: 'Máquinas compuestas', lines: ['Unen dos o más máquinas simples.', 'Tractor, carro, lavadora y bicicleta.'] },
      { emoji: '🌳', title: 'Las máquinas y el ambiente', lines: ['Nos ayudan a cultivar y a hacer carreteras.', 'Pero algunas cortan árboles y secan ríos.', 'También dañan el suelo.'] }
    ],
    quiz: [
      Q.mc('def', '💪', '¿Qué es la fuerza?', 'accion',
        [['accion', 'Una acción que cambia un objeto', '💪'], ['maquina', 'Una máquina', '⚙️'], ['material', 'Un material', '🧱']],
        'La fuerza es cualquier acción que produce cambios en un objeto.'),
      Q.mc('portero', '🧤', 'Un portero atrapa la bola. ¿Qué hace la fuerza?', 'detener', EFECTO,
        'La fuerza detiene el movimiento de la bola.'),
      Q.mc('plasticina-forma', '🟡', 'Haces una figura con plasticina. ¿Qué hace la fuerza?', 'moldear', EFECTO,
        'La fuerza moldea la plasticina.'),
      Q.mc('origami', '📄', 'Haces un origami con papel. ¿Qué hace la fuerza?', 'doblar', EFECTO,
        'La fuerza dobla o pliega el papel.'),
      Q.mc('liga', '➰', 'Una liga recupera su forma. ¿Cómo es?', 'elastico', MAT, 'La liga es elástica.'),
      Q.mc('plasticina', '🟡', 'La plasticina no recupera su forma. ¿Cómo es?', 'plastico', MAT, 'La plasticina es plástica.'),
      Q.mc('hierro', '⛓️', 'El hierro solo cambia con mucha fuerza. ¿Cómo es?', 'rigido', MAT, 'El hierro es rígido.'),
      Q.mc('trabajo', '📦', 'En ciencias, ¿cuándo hay trabajo?', 'mueve',
        [['mueve', 'Cuando una fuerza mueve un objeto', '📦'], ['tarea', 'Cuando hacemos la tarea', '📚'], ['cansa', 'Cuando nos cansamos', '😓']],
        'Hay trabajo cuando el objeto se mueve de un lugar a otro.'),
      Q.vf('caja', '📦', 'El niño empuja una caja y la mueve. Hizo trabajo.', true, 'La caja se movió.'),
      Q.vf('roca', '🪨', 'El niño empuja una roca que no se mueve. Hizo trabajo.', false, 'Si el objeto no se mueve, no hay trabajo.'),
      Q.mc('maquina', '⚙️', '¿Para qué sirve una máquina?', 'ahorra',
        [['ahorra', 'Para ahorrar esfuerzo y tiempo', '⏱️'], ['ruido', 'Para hacer ruido', '📢'], ['gastar', 'Para cansarnos más', '😓']],
        'Las máquinas nos ayudan y ahorran esfuerzo y tiempo.'),
      Q.mc('palanca', '⚖️', 'Una barra apoyada en un punto. ¿Qué máquina es?', 'palanca', MAQ, 'Es la palanca.'),
      Q.mc('plano', '📐', 'Una rampa para subir cosas. ¿Qué máquina es?', 'plano', MAQ, 'Es el plano inclinado.'),
      Q.mc('polea', '🏗️', 'Una rueda con un canal y una cuerda. ¿Qué máquina es?', 'polea', MAQ, 'Es la polea.'),
      Q.mc('rueda', '🛞', 'Un disco que gira sobre un eje. ¿Qué máquina es?', 'rueda', MAQ, 'Es la rueda.'),
      Q.mc('cuna', '🪓', 'Sirve para apretar o partir objetos. ¿Qué máquina es?', 'cuna', MAQ, 'Es la cuña.'),
      Q.mc('compuesta', '🚜', '¿Qué es una máquina compuesta?', 'union',
        [['union', 'Dos o más máquinas simples juntas', '🚜'], ['pieza', 'Una máquina de una sola pieza', '🔩'], ['simple', 'Una palanca sola', '⚖️']],
        'Una máquina compuesta une dos o más máquinas simples.'),
      Q.mc('retro', '🚧', '¿Con qué funciona la retroexcavadora?', 'gasolina',
        [['gasolina', 'Con gasolina', '⛽'], ['viento', 'Con el viento', '🌬️'], ['cuerpo', 'Con la fuerza de una persona', '💪']],
        'La retroexcavadora funciona con gasolina.'),
      Q.vf('simples', '⚖️', 'Las máquinas simples suelen funcionar con la energía de nuestro cuerpo.', true, 'Por lo general, sí.'),
      Q.vf('ambiente', '🌳', 'Algunas máquinas cortan árboles y secan ríos.', true, 'Algunas máquinas dañan el ambiente.')
    ],
    sort: [
      { id: 'materiales', title: '¿Elástico, plástico o rígido?', emoji: '🌈', groups: MAT,
        items: [['liga', 'Una liga', '➰', 'elastico'], ['resorte', 'Un resorte', '🌀', 'elastico'],
          ['plasticina', 'La plasticina', '🟡', 'plastico'], ['arcilla', 'La arcilla para modelar', '🏺', 'plastico'],
          ['acero', 'El acero', '🔩', 'rigido'], ['hierro', 'El hierro', '⛓️', 'rigido']] },
      { id: 'trabajo', title: '¿Hay trabajo?', emoji: '📦', groups: [['si', 'Hay trabajo', '✅'], ['no', 'No hay trabajo', '❌']],
        items: [['caja', 'Empujo una caja y se mueve', '📦', 'si'], ['jalar', 'Jalo una caja y se mueve', '🧺', 'si'],
          ['bola', 'Pateo una bola y rueda', '⚽', 'si'], ['roca', 'Empujo una roca y no se mueve', '🪨', 'no'],
          ['pared', 'Empujo la pared y no se mueve', '🧱', 'no'], ['carro', 'Empujo un carro pesado y no se mueve', '🚗', 'no']] },
      { id: 'maquinas', title: '¿Máquina simple o compuesta?', emoji: '⚙️',
        groups: [['simple', 'Máquina simple', '⚖️'], ['compuesta', 'Máquina compuesta', '🚜']],
        items: MAQ.map(function (m) { return [m[0], m[1], m[2], 'simple']; }).concat([
          ['tractor', 'El tractor', '🚜', 'compuesta'], ['carro', 'El carro', '🚗', 'compuesta'],
          ['lavadora', 'La lavadora', '🫧', 'compuesta'], ['bicicleta', 'La bicicleta', '🚲', 'compuesta']]) }
    ]
  };
})();
