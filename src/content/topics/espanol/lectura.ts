import { Q } from '../../q';
import type { Choice, Topic } from '../../types';

// Leer y entender (contenido/espanol.html#u9). The four readings are short retellings of the
// texts in the material's "Lecturas para practicar"; their questions use Q.read so the text
// shows with them wherever they come up.
const SCC: Choice[] = [['subrayado', 'Subrayado'], ['comentario', 'Comentario'], ['coherencia', 'Coherencia']];

export const lectura: Topic = {
  id: 'lectura', title: 'Leer y entender', emoji: '🔍', source: 'u9',
  lessons: [
    { sub: 'estrategias', emoji: '✏️', title: 'El subrayado', lines: ['Es pasar una línea debajo de las ideas importantes.', 'Con lápiz o marcador.'] },
    { sub: 'estrategias', emoji: '💭', title: 'El comentario', lines: ['Es dar mi opinión sobre un tema.', 'Hablando o por escrito.'] },
    { sub: 'estrategias', emoji: '🧩', title: 'La coherencia', lines: ['Las ideas tienen sentido juntas.', 'No se contradicen.'] },
    { sub: 'estrategias', emoji: '👩', title: 'Un ejemplo', lines: ['Ana es tierna y amable.', 'Coherente: sus amigos la quieren mucho.', 'No coherente: pelea mucho con los demás.'] },
    { sub: 'estrategias', emoji: '🔎', title: 'Para contestar', lines: ['Lee la pregunta.', 'Busca la respuesta en el texto. ¡Está ahí!', 'Contesta con mayúscula al inicio y punto al final.'] }
  ],
  readings: [
    { id: 'luly', sub: 'luly', emoji: '🐛', title: 'Luly, la luciérnaga', text: [
      'Una noche muy oscura, la luna no salió.',
      'Las luciérnagas decidieron iluminar el camino.',
      'Pero la luz de una luciérnaga, llamada Luly, no encendió.',
      'Luly se puso a llorar.',
      'Las otras luciérnagas fueron a ayudarla.',
      'Su bombillo estaba mal acomodado.',
      'Lo acomodaron y juntas iluminaron el camino.'
    ] },
    { id: 'semaforo', sub: 'semaforo', emoji: '🚦', title: 'El semáforo', text: [
      'Cuando salgo a pasear, pongo atención a los semáforos.',
      'Hay dos tipos de semáforo.',
      'El semáforo peatonal es para las personas.',
      'Tiene 2 colores: rojo, no cruces; verde, puedes cruzar.',
      'El semáforo vehicular es para los carros.',
      'Tiene 3 colores: rojo, amarillo y verde.',
      'Rojo: el conductor se detiene.',
      'Amarillo: cuidado, más despacio.',
      'Verde: el conductor puede pasar.'
    ] },
    { id: 'fresas', sub: 'fresas', emoji: '🍓', title: 'El jardín de las fresas', text: [
      'Había un jardín lleno de plantas verdes.',
      'Un día empezaron a salir unos frutos rojos, como corazones.',
      'Una niña los vio y no sabía qué eran.',
      'Le preguntó a su hermano, que sabía mucho de plantas.',
      '"¡Es un jardín de fresas!", dijo él.',
      '"Cuando estén maduras, las recogeremos y nos las comeremos."',
      'La niña se puso muy feliz y cuidó el jardín.'
    ] },
    { id: 'perezosos', sub: 'perezosos', emoji: '🦥', title: 'Los osos perezosos de tres dedos', text: [
      'Los osos perezosos de tres dedos son mamíferos.',
      'Viven en las selvas de América Central y América del Sur.',
      'Pesan entre 3 y 6 kilogramos.',
      'Su pelaje es áspero, de color gris o café.',
      'Su pelaje les ayuda a esconderse en la selva.',
      'Son lentos y comen plantas.',
      'Duermen de día y están activos de noche.'
    ] }
  ],
  quiz: [
    Q.cat('subrayado', 'Pasar una línea debajo de las ideas importantes es…', 'subrayado', SCC, 'Eso es el subrayado.'),
    Q.cat('comentario', 'Dar mi opinión sobre un tema es…', 'comentario', SCC, 'Eso es un comentario.'),
    Q.cat('coherencia', 'Que las ideas tengan sentido juntas es…', 'coherencia', SCC, 'Eso es la coherencia.'),
    Q.mc('ana', 'Ana es tierna y amable. ¿Qué oración sigue con coherencia?', 'quieren',
      [['quieren', 'Sus amigos la quieren mucho.'], ['pelea', 'Pelea mucho con los demás.'], ['grosera', 'Siempre responde grosera.'], ['nadie', 'No ayuda nunca a nadie.']],
      'Si Ana es amable, tiene sentido que sus amigos la quieran.'),
    Q.vf('contradicen', [['En un texto coherente, las ideas no se contradicen.', true], ['En un texto coherente, las ideas se contradicen.', false]],
      'Coherencia: las ideas tienen sentido juntas.'),
    Q.mc('buscar', 'Para contestar una pregunta de una lectura, ¿dónde buscas?', 'texto',
      [['texto', 'En el texto'], ['invento', 'Me la invento'], ['dibujo', 'En otro dibujo'], ['adivino', 'La adivino']],
      'La respuesta está en el texto.'),
    ...Q.read('luly', [
      Q.mc('luly-quien', '¿Quién es Luly?', 'luciernaga',
        [['luciernaga', 'Una luciérnaga'], ['nina', 'Una niña'], ['luna', 'La luna'], ['mariposa', 'Una mariposa']],
        'Luly es una luciérnaga.'),
      Q.mc('luly-paso', '¿Qué le pasó a Luly?', 'luz',
        [['luz', 'Su luz no encendió'], ['perdio', 'Se perdió en el camino'], ['durmio', 'Se quedó dormida'], ['luna', 'Encontró la luna']],
        'La luz de Luly no encendió.'),
      Q.mc('luly-ayuda', '¿Quién ayudó a Luly?', 'otras',
        [['otras', 'Las otras luciérnagas'], ['luna', 'La luna'], ['nina', 'Una niña'], ['nadie', 'Nadie la ayudó']],
        'Las otras luciérnagas fueron a ayudarla.'),
      Q.mc('luly-bombillo', '¿Qué tenía mal Luly?', 'bombillo',
        [['bombillo', 'El bombillo mal acomodado'], ['ala', 'Un ala rota'], ['ojos', 'Los ojos cerrados'], ['patas', 'Las patas cansadas']],
        'Su bombillo estaba mal acomodado.'),
      Q.vf('luly-luna', [['Esa noche la luna no salió.', true], ['Esa noche había una luna muy grande.', false]],
        'Era una noche muy oscura, sin luna.')
    ]),
    ...Q.read('semaforo', [
      Q.mc('sem-peatonal-colores', '¿Cuántos colores tiene el semáforo peatonal?', '2',
        [['2', '2 colores'], ['3', '3 colores'], ['1', '1 color'], ['4', '4 colores']],
        'El peatonal tiene rojo y verde.'),
      Q.mc('sem-vehicular-colores', '¿Cuántos colores tiene el semáforo vehicular?', '3',
        [['3', '3 colores'], ['2', '2 colores'], ['1', '1 color'], ['4', '4 colores']],
        'El vehicular tiene rojo, amarillo y verde.'),
      Q.mc('sem-amarillo', '¿Qué dice el amarillo del semáforo vehicular?', 'cuidado',
        [['cuidado', 'Cuidado, más despacio'], ['alto', 'Alto, deténgase'], ['pasar', 'Puede pasar'], ['cruzar', 'Cruce corriendo']],
        'Amarillo: cuidado, más despacio.'),
      Q.mc('sem-rojo', 'El semáforo de los carros está en rojo. ¿Qué hace el conductor?', 'detiene',
        [['detiene', 'Se detiene'], ['pasa', 'Pasa rápido'], ['despacio', 'Pasa despacio'], ['vuelta', 'Da la vuelta']],
        'Rojo: el conductor se detiene.'),
      Q.mc('sem-cruzar', '¿De qué color está el semáforo peatonal cuando puedes cruzar?', 'verde',
        [['verde', 'Verde'], ['rojo', 'Rojo'], ['amarillo', 'Amarillo'], ['azul', 'Azul']],
        'Verde: puedes cruzar.'),
      Q.vf('sem-peatonal', [['El semáforo peatonal es para las personas.', true], ['El semáforo peatonal es para los carros.', false]],
        'El peatonal es para las personas; el vehicular, para los carros.')
    ]),
    ...Q.read('fresas', [
      Q.mc('fresas-que', '¿De qué era el jardín?', 'fresas',
        [['fresas', 'De fresas'], ['flores', 'De flores'], ['manzanas', 'De manzanas'], ['lechugas', 'De lechugas']],
        '¡Era un jardín de fresas!'),
      Q.mc('fresas-pregunta', '¿A quién le preguntó la niña?', 'hermano',
        [['hermano', 'A su hermano'], ['mama', 'A su mamá'], ['maestra', 'A su maestra'], ['amiga', 'A su amiga']],
        'Le preguntó a su hermano, que sabía de plantas.'),
      Q.mc('fresas-maduras', '¿Qué harán cuando las fresas estén maduras?', 'comer',
        [['comer', 'Las recogerán y se las comerán'], ['vender', 'Las venderán en la feria'], ['regalar', 'Se las regalarán a todos'], ['dejar', 'Las dejarán en la planta']],
        'Las recogerán y se las comerán.'),
      Q.mc('fresas-como', '¿Cómo eran los frutos?', 'corazones',
        [['corazones', 'Rojos, como corazones'], ['verdes', 'Verdes y pequeños'], ['amarillos', 'Amarillos y grandes'], ['azules', 'Azules, como el cielo']],
        'Eran frutos rojos, como corazones.'),
      Q.vf('fresas-feliz', [['La niña se puso feliz y cuidó el jardín.', true], ['La niña se puso triste y se fue del jardín.', false]],
        'Se puso muy feliz y cuidó el jardín.')
    ]),
    ...Q.read('perezosos', [
      Q.mc('pere-come', '¿Qué come el oso perezoso?', 'plantas',
        [['plantas', 'Plantas'], ['carne', 'Carne'], ['peces', 'Peces'], ['insectos', 'Insectos']],
        'Los perezosos comen plantas.'),
      Q.mc('pere-duerme', '¿Cuándo duerme el oso perezoso?', 'dia',
        [['dia', 'De día'], ['noche', 'De noche'], ['nunca', 'Nunca duerme'], ['tarde', 'Solo en la tarde']],
        'Duerme de día y está activo de noche.'),
      Q.mc('pere-pesa', '¿Cuánto pesa?', '3-6',
        [['3-6', 'Entre 3 y 6 kilogramos'], ['50', 'Unos 50 kilogramos'], ['1', 'Menos de 1 kilogramo'], ['100', 'Más de 100 kilogramos']],
        'Pesa entre 3 y 6 kilogramos.'),
      Q.mc('pere-pelaje', '¿Para qué le sirve su pelaje?', 'esconderse',
        [['esconderse', 'Para esconderse en la selva'], ['nadar', 'Para nadar más rápido'], ['volar', 'Para volar entre árboles'], ['brillar', 'Para brillar de noche']],
        'Su pelaje gris o café le ayuda a esconderse.'),
      Q.vf('pere-personajes', [['El texto de los perezosos da información.', true], ['El texto de los perezosos cuenta una historia con personajes.', false]],
        'No tiene personajes: da información sobre un animal.'),
      Q.vf('pere-lento', [['Los perezosos son lentos.', true], ['Los perezosos son muy rápidos.', false]],
        'Son lentos y comen plantas.')
    ])
  ],
  order: [
    { id: 'fresas', title: 'El jardín de las fresas', emoji: '🍓', reading: 'fresas', steps: [
      'Hay un jardín de plantas verdes.', 'Salen unos frutos rojos.', 'La niña le pregunta a su hermano.', 'El hermano dice que son fresas.', 'La niña cuida el jardín.'
    ] }
  ]
};

Q.subs(lectura, [
  ['estrategias', 'Tres ayudas para entender lo que leo', ['subrayado', 'comentario', 'coherencia', 'ana', 'contradicen', 'buscar'], 'leer-estrategias'],
  ['luly', 'Luly, la luciérnaga', ['luly-quien', 'luly-paso', 'luly-ayuda', 'luly-bombillo', 'luly-luna'], 'leer-lecturas'],
  ['semaforo', 'El semáforo', ['sem-peatonal-colores', 'sem-vehicular-colores', 'sem-amarillo', 'sem-rojo', 'sem-cruzar', 'sem-peatonal'], 'leer-lecturas'],
  ['fresas', 'El jardín de las fresas', ['fresas-que', 'fresas-pregunta', 'fresas-maduras', 'fresas-como', 'fresas-feliz'], 'leer-lecturas'],
  ['perezosos', 'Los osos perezosos de tres dedos', ['pere-come', 'pere-duerme', 'pere-pesa', 'pere-pelaje', 'pere-personajes', 'pere-lento'], 'leer-lecturas']
], { fresas: 'fresas' });

Q.terms(lectura, [
  ['subrayado', 'Subrayado', 'Línea debajo de las ideas más importantes.', ['subrayado']],
  ['comentario', 'Comentario', 'Mi opinión sobre un tema, hablada o escrita.', ['comentario']],
  ['coherencia', 'Coherencia', 'Las ideas tienen sentido juntas.', ['coherencia', 'ana', 'contradicen']]
]);
