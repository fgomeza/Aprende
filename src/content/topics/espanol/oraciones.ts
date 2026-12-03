import { Q } from '../../q';
import type { Choice, Topic } from '../../types';

// Las palabras y las oraciones (contenido/espanol.html#u5).
const PC: Choice[] = [['propio', 'Propio'], ['comun', 'Común']];
const SP: Choice[] = [['singular', 'Singular'], ['plural', 'Plural']];
const ART: Choice[] = [['el', 'El'], ['la', 'La'], ['los', 'Los']];
const PT: Choice[] = [['seguido', 'Punto y seguido'], ['aparte', 'Punto y aparte'], ['final', 'Punto final']];

export const oraciones: Topic = {
  id: 'oraciones', title: 'Palabras y oraciones', emoji: '📝', source: 'u5',
  lessons: [
    { sub: 'sustantivos', emoji: '🏷️', title: 'El sustantivo', lines: ['Los sustantivos son nombres.', 'Nombran personas, animales, lugares y cosas.'] },
    { sub: 'sustantivos', emoji: '👧', title: 'Sustantivo propio', lines: ['Es el nombre de uno en especial.', 'Siempre empieza con mayúscula: Ana, Cartago.'] },
    { sub: 'sustantivos', emoji: '🪑', title: 'Sustantivo común', lines: ['Es el nombre de cualquiera de su tipo.', 'Va con minúscula: mesa, perro, casa.'] },
    { sub: 'sustantivos', emoji: '🐕', title: 'Perro y Firulais', lines: ['perro es un sustantivo común.', 'Si tu perro se llama Firulais, ese nombre es propio.'] },
    { sub: 'numero', emoji: '☝️', title: 'Singular', lines: ['Singular es uno solo: playa, lápiz.'] },
    { sub: 'numero', emoji: '👟', title: 'Plural', lines: ['Plural es dos o más: zapatos, nubes.', 'Casi siempre termina en -s o -es.'] },
    { sub: 'numero', emoji: '✏️', title: 'El lápiz', lines: ['lápiz termina en z y es singular.', 'Su plural es lápices.'] },
    { sub: 'concordancia', emoji: '🧩', title: 'Palabras que combinan', lines: ['En una oración, las palabras deben combinar.', 'Eso se llama concordancia.'] },
    { sub: 'concordancia', emoji: '👦', title: 'Género', lines: ['Masculino y femenino:', 'El niño alto. La niña alta.'] },
    { sub: 'concordancia', emoji: '🐶', title: 'Número', lines: ['Singular y plural:', 'El perro corre. Los perros corren.'] },
    { sub: 'concordancia', emoji: '🐦', title: 'Fíjate bien', lines: ['Se dice la golondrina, no el golondrina.', 'Y la catedral, no el catedral.'] },
    { sub: 'mayuscula', emoji: '🔠', title: '¿Cuándo uso mayúscula?', lines: ['Al inicio de una oración.', 'Después de un punto.', 'En los sustantivos propios: Costa Rica.'] },
    { sub: 'puntos', emoji: '⏺️', title: 'El punto', lines: ['El punto dice que una oración terminó.', 'Hay tres tipos de punto.'] },
    { sub: 'puntos', emoji: '➡️', title: 'Punto y seguido', lines: ['Termina una oración.', 'La siguiente sigue en el mismo renglón.'] },
    { sub: 'puntos', emoji: '↩️', title: 'Punto y aparte', lines: ['Termina un párrafo.', 'Lo que sigue empieza en otro renglón.'] },
    { sub: 'puntos', emoji: '🏁', title: 'Punto final', lines: ['Termina todo el texto.'] },
    { sub: 'coma', emoji: '📝', title: 'La coma en las listas', lines: ['La coma separa las cosas de una lista.', 'Antes de la última cosa va y, sin coma.'] },
    { sub: 'coma', emoji: '🍉', title: 'Un ejemplo', lines: ['Mis frutas favoritas son la uva, el melón, la sandía y las fresas.'] },
    { sub: 'coma', emoji: '❌', title: 'Sin lista, sin comas', lines: ['Si no hay lista, las comas sobran.', 'Mal: Mi mamá, me, compró, un helado.'] },
    { sub: 'escribir', emoji: '✅', title: 'Revisa tu oración', lines: ['¿Empieza con mayúscula?', '¿Tiene sentido?', '¿Dejé espacio entre las palabras?'] },
    { sub: 'escribir', emoji: '🔚', title: 'Y también', lines: ['¿Termina con punto?', '¿Mi letra es clara?', '¿Usé la palabra que me pidieron?'] },
    { sub: 'escribir', emoji: '🦀', title: 'Un ejemplo', lines: ['Con la palabra cangrejo:', 'El cangrejo rojo camina en la arena.'] }
  ],
  quiz: [
    Q.mc('sustantivo', '¿Qué es un sustantivo?', 'nombre',
      [['nombre', 'Una palabra que nombra'], ['como', 'Una palabra que dice cómo es'], ['signo', 'Un signo para terminar'], ['silaba', 'Un golpe de voz']],
      'Los sustantivos nombran personas, animales, lugares y cosas.'),
    Q.cat('cartago', 'Cartago es un sustantivo…', 'propio', PC, 'Cartago es el nombre de un lugar en especial: propio, con mayúscula.'),
    Q.cat('helado', 'helado es un sustantivo…', 'comun', PC, 'helado nombra cualquier helado: es común.'),
    Q.cat('firulais', 'Tu perro se llama Firulais. Firulais es un sustantivo…', 'propio', PC, 'Es el nombre de una mascota en especial: propio.'),
    Q.vf('propio-mayuscula', [['Los sustantivos propios empiezan con mayúscula.', true], ['Los sustantivos comunes empiezan con mayúscula.', false]],
      'Propio: con mayúscula. Común: con minúscula.'),
    Q.vf('mesa', [['mesa es un sustantivo común.', true], ['mesa es un sustantivo propio.', false]],
      'mesa nombra cualquier mesa: es común.'),
    Q.cat('lapiz', 'lápiz está en…', 'singular', SP, 'lápiz es uno solo, aunque termine en z.'),
    Q.cat('nubes', 'nubes está en…', 'plural', SP, 'nubes son dos o más: plural.'),
    Q.cat('papeles', 'papeles está en…', 'plural', SP, 'papeles termina en -es: plural.'),
    Q.cat('playa', 'playa está en…', 'singular', SP, 'playa es una sola: singular.'),
    Q.mc('plural-lapiz', '¿Cuál es el plural de lápiz?', 'lapices',
      [['lapices', 'lápices'], ['lapizs', 'lápizs'], ['lapizes', 'lápizes'], ['lapiz', 'lápiz']],
      'El plural de lápiz es lápices.'),
    Q.vf('plural-es', [['Plural quiere decir dos o más.', true], ['Plural quiere decir uno solo.', false]],
      'Singular es uno; plural es dos o más.'),
    Q.mc('concordancia', '¿Qué oración tiene las palabras bien combinadas?', 'mariposas',
      [['mariposas', 'Las mariposas vuelan en el jardín.'], ['tigres', 'El tigres ruge cuando está enojado.'],
        ['vestido', 'Claudia compró unos vestido nuevos.'], ['perro', 'Los perro corre en el parque.']],
      'Las mariposas vuelan: todas las palabras están en plural.'),
    Q.cat('golondrina', '¿Qué palabra falta? … golondrina es de color blanco.', 'la', ART, 'Se dice la golondrina.'),
    Q.cat('catedral', '¿Qué palabra falta? … catedral es muy grande.', 'la', ART, 'Se dice la catedral.'),
    Q.cat('perros', '¿Qué palabra falta? … perros corren.', 'los', ART, 'perros es plural: los perros.'),
    Q.mc('concordancia-es', '¿Qué es la concordancia?', 'combinan',
      [['combinan', 'Que las palabras combinen'], ['mayuscula', 'Empezar con mayúscula'], ['punto', 'Terminar con punto'], ['coma', 'Separar con comas']],
      'Las palabras combinan en género y número.'),
    Q.mc('cuando-mayuscula', '¿Cuándo usamos mayúscula?', 'inicio',
      [['inicio', 'Al inicio de una oración'], ['final', 'Al final de una oración'], ['coma', 'Después de una coma'], ['comun', 'En un sustantivo común']],
      'Mayúscula al inicio, después de un punto y en los nombres propios.'),
    Q.vf('despues-punto', [['Después de un punto va mayúscula.', true], ['Después de un punto va minúscula.', false]],
      'Después de un punto empieza otra oración, con mayúscula.'),
    Q.cat('punto-final', 'El punto que termina todo el texto es el…', 'final', PT, 'El punto final termina todo el texto.'),
    Q.cat('punto-seguido', 'La oración siguiente sigue en el mismo renglón. ¿Qué punto es?', 'seguido', PT, 'Es punto y seguido.'),
    Q.cat('punto-aparte', 'Termina un párrafo y sigue en otro renglón. ¿Qué punto es?', 'aparte', PT, 'Es punto y aparte.'),
    Q.mc('coma-uso', '¿En qué oración está bien usada la coma?', 'frutas',
      [['frutas', 'Me gustan la uva, el melón y las fresas.'], ['mama', 'Mi mamá, me, compró, un helado de menta.'],
        ['perro', 'El, perro ladra, mucho en la noche.'], ['casa', 'Mi casa, es, muy grande y bonita.']],
      'La coma separa las cosas de una lista.'),
    Q.vf('coma-lista', [['La coma separa las cosas de una lista.', true], ['La coma va al final de la oración.', false]],
      'Al final de la oración va el punto.'),
    Q.mc('antes-ultima', 'En una lista, ¿qué va antes de la última cosa?', 'y',
      [['y', 'La palabra y'], ['coma', 'Una coma'], ['punto', 'Un punto'], ['mayus', 'Una mayúscula']],
      'la sandía y las fresas: antes de la última cosa va y, sin coma.'),
    Q.mc('buena-oracion', '¿Qué oración está bien escrita?', 'bien',
      [['bien', 'El frasco de vidrio tiene galletas.'], ['minus', 'el frasco de vidrio tiene galletas.'],
        ['sinpunto', 'El frasco de vidrio tiene galletas'], ['pegadas', 'El frasco devidrio tienegalletas.']],
      'Mayúscula al inicio, espacio entre palabras y punto al final.'),
    Q.vf('oracion-mayuscula', [['Una oración empieza con mayúscula.', true], ['Una oración termina con coma.', false]],
      'Mayúscula al inicio, punto al final.'),
    Q.mc('revisar', 'Escribiste una oración. ¿Qué revisas?', 'mayuscula',
      [['mayuscula', 'Mayúscula al inicio y punto final'], ['colores', 'Que tenga muchos colores bonitos'],
        ['larga', 'Que sea muy larga y con muchas palabras'], ['comas', 'Que tenga muchas comas y rayas']],
      'Revisa la mayúscula, el sentido, los espacios y el punto.')
  ],
  sort: [
    { id: 'propio-comun', title: 'Sustantivo propio o común', emoji: '🏷️', groups: PC, items: [
      ['daniel', 'Daniel', 'propio'], ['paris', 'París', 'propio'], ['olivia', 'Olivia', 'propio'], ['costa-rica', 'Costa Rica', 'propio'], ['bruno', 'Bruno', 'propio'],
      ['carro', 'carro', 'comun'], ['zapato', 'zapato', 'comun'], ['arbol', 'árbol', 'comun'], ['gato', 'gato', 'comun'], ['pais', 'país', 'comun']
    ] },
    { id: 'numero', title: 'Singular o plural', emoji: '👟', groups: SP, items: [
      ['playa', 'playa', 'singular'], ['piscina', 'piscina', 'singular'], ['lampara', 'lámpara', 'singular'], ['piso', 'piso', 'singular'], ['lapiz', 'lápiz', 'singular'], ['telefono', 'teléfono', 'singular'],
      ['personas', 'personas', 'plural'], ['zapatos', 'zapatos', 'plural'], ['maletas', 'maletas', 'plural'], ['papeles', 'papeles', 'plural'], ['montanas', 'montañas', 'plural'], ['nubes', 'nubes', 'plural']
    ] }
  ]
};

Q.subs(oraciones, [
  ['sustantivos', 'El sustantivo: propio y común', ['sustantivo', 'cartago', 'helado', 'firulais', 'propio-mayuscula', 'mesa'], 'oracion-sustantivos'],
  ['numero', 'Singular y plural', ['lapiz', 'nubes', 'papeles', 'playa', 'plural-lapiz', 'plural-es'], 'oracion-numero'],
  ['concordancia', 'Concordancia: palabras que combinan', ['concordancia', 'golondrina', 'catedral', 'perros', 'concordancia-es'], 'oracion-concordancia'],
  ['mayuscula', '¿Cuándo uso mayúscula?', ['cuando-mayuscula', 'despues-punto'], 'oracion-mayuscula'],
  ['puntos', 'El punto: seguido, aparte y final', ['punto-final', 'punto-seguido', 'punto-aparte'], 'oracion-puntos'],
  ['coma', 'La coma en las listas', ['coma-uso', 'coma-lista', 'antes-ultima'], 'oracion-coma'],
  ['escribir', 'Cómo escribir una buena oración', ['buena-oracion', 'oracion-mayuscula', 'revisar'], 'oracion-escribir']
], { 'propio-comun': 'sustantivos', numero: 'numero' });

Q.terms(oraciones, [
  ['sustantivo', 'Sustantivo', 'Palabra que nombra personas, animales, lugares o cosas.', ['sustantivo']],
  ['propio', 'Sustantivo propio', 'Nombre especial de una persona, mascota o lugar. Con mayúscula: Ana.', ['cartago', 'firulais', 'propio-mayuscula']],
  ['comun', 'Sustantivo común', 'Nombre de cualquiera de su tipo. Con minúscula: mesa.', ['helado', 'mesa']],
  ['singular', 'Singular', 'Uno solo: perro.', ['lapiz', 'playa']],
  ['plural', 'Plural', 'Dos o más: perros.', ['nubes', 'papeles', 'plural-es']],
  ['concordancia', 'Concordancia', 'Las palabras de una oración combinan en género y número.', ['concordancia', 'concordancia-es', 'golondrina']],
  ['seguido', 'Punto y seguido', 'La siguiente oración sigue en el mismo renglón.', ['punto-seguido']],
  ['aparte', 'Punto y aparte', 'Termina un párrafo; se sigue en otro renglón.', ['punto-aparte']],
  ['final', 'Punto final', 'Termina todo el texto.', ['punto-final']],
  ['coma', 'Coma', 'Separa las cosas de una lista.', ['coma-uso', 'coma-lista']]
]);
