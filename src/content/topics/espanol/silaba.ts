import { Q } from '../../q';
import type { Choice, Topic } from '../../types';

// La sílaba (contenido/espanol.html#u2).
const CUANTAS: Choice[] = [['mono', 'Monosílaba'], ['bi', 'Bisílaba'], ['tri', 'Trisílaba'], ['poli', 'Polisílaba']];
const NUM: Choice[] = [['1', '1 sílaba'], ['2', '2 sílabas'], ['3', '3 sílabas'], ['4', '4 sílabas o más']];

export const silaba: Topic = {
  id: 'silaba', title: 'La sílaba', emoji: '👏', source: 'u2',
  lessons: [
    { sub: 'que-es', emoji: '👏', title: '¿Qué es una sílaba?', lines: ['Una sílaba es cada golpe de voz de una palabra.', 'Di ca-mi-sa con palmadas: son 3 sílabas.'] },
    { sub: 'que-es', emoji: '🧩', title: 'Sílabas de muchas formas', lines: ['Muchas sílabas son consonante y vocal: ma, sa.', 'Hay sílabas de una vocal sola: a-bri-go.', 'Y sílabas más largas: sol, bra.'] },
    { sub: 'que-es', emoji: '🅰️', title: 'Siempre hay vocal', lines: ['Toda sílaba tiene por lo menos una vocal.'] },
    { sub: 'que-es', emoji: '👂', title: 'Primer y último sonido', lines: ['En sol, el primer sonido es s.', 'Y el último sonido es l.'] },
    { sub: 'cantidad', emoji: '1️⃣', title: 'Monosílabas', lines: ['Tienen 1 sílaba: sol, mar, pez.'] },
    { sub: 'cantidad', emoji: '2️⃣', title: 'Bisílabas', lines: ['Tienen 2 sílabas: me-sa, pe-rro, i-glú.'] },
    { sub: 'cantidad', emoji: '3️⃣', title: 'Trisílabas', lines: ['Tienen 3 sílabas: pá-ja-ro, cu-le-bra.'] },
    { sub: 'cantidad', emoji: '🔢', title: 'Polisílabas', lines: ['Tienen 4 sílabas o más: e-le-fan-te.', 'hi-po-pó-ta-mo también es polisílaba.'] },
    { sub: 'cantidad', emoji: '🚲', title: 'Un truco', lines: ['mono es uno. bi es dos, como la bicicleta.', 'tri es tres, como el triciclo.', 'poli es muchas.'] },
    { sub: 'tonica', emoji: '💪', title: 'La sílaba tónica', lines: ['La sílaba que decimos más fuerte es la tónica.', 'es-ca-LE-ra: la tónica es le.'] },
    { sub: 'tonica', emoji: '🤫', title: 'Las sílabas átonas', lines: ['Las otras sílabas suenan más suave.', 'Se llaman sílabas átonas.'] },
    { sub: 'tonica', emoji: '✍️', title: 'La tilde', lines: ['La tilde es una rayita sobre una vocal.', 'A veces va en la sílaba tónica: co-ra-ZÓN.'] },
    { sub: 'tonica', emoji: '⚠️', title: 'No siempre hay tilde', lines: ['La sílaba tónica no siempre lleva tilde.', 'En es-cue-la, la tónica es cue, sin tilde.'] }
  ],
  quiz: [
    Q.mc('que-es', '¿Qué es una sílaba?', 'golpe',
      [['golpe', 'Cada golpe de voz'], ['letra', 'Cada letra de la palabra'], ['vocal', 'Cada vocal escrita'], ['palabra', 'Una palabra corta']],
      'Una sílaba es cada golpe de voz de una palabra.'),
    Q.vf('vocal', [['Toda sílaba tiene por lo menos una vocal.', true], ['Hay sílabas sin ninguna vocal.', false]],
      'Toda sílaba tiene por lo menos una vocal.'),
    Q.vf('una-vocal', [['Una sílaba puede ser una vocal sola, como la a de abrigo.', true], ['Toda sílaba tiene una consonante.', false]],
      'a-bri-go: la primera sílaba es solo una vocal.'),
    Q.mc('camisa', '¿Cuántas sílabas tiene camisa?', '3',
      [['3', '3 sílabas'], ['2', '2 sílabas'], ['4', '4 sílabas'], ['1', '1 sílaba']],
      'ca-mi-sa: 3 palmadas, 3 sílabas.'),
    Q.mc('primer-sonido', '¿Cuál es el primer sonido de mar?', 'm',
      [['m', 'm'], ['a', 'a'], ['r', 'r'], ['ma', 'ma']],
      'mar empieza con el sonido m.'),
    Q.mc('ultimo-sonido', '¿Cuál es el último sonido de sol?', 'l',
      [['l', 'l'], ['s', 's'], ['o', 'o'], ['so', 'so']],
      'sol termina con el sonido l.'),
    Q.cat('sol', 'sol es una palabra…', 'mono', CUANTAS, 'sol tiene 1 sílaba: es monosílaba.'),
    Q.cat('iglu', 'iglú es una palabra…', 'bi', CUANTAS, 'i-glú tiene 2 sílabas: es bisílaba.'),
    Q.cat('culebra', 'culebra es una palabra…', 'tri', CUANTAS, 'cu-le-bra tiene 3 sílabas: es trisílaba.'),
    Q.cat('hipopotamo', 'hipopótamo es una palabra…', 'poli', CUANTAS, 'hi-po-pó-ta-mo tiene 5 sílabas: es polisílaba.'),
    Q.cat('almuerzo', 'almuerzo es una palabra…', 'tri', CUANTAS, 'al-muer-zo tiene 3 sílabas: es trisílaba.'),
    Q.cat('mono-es', '¿Cuántas sílabas tiene una palabra monosílaba?', '1', NUM, 'mono es uno: 1 sílaba.'),
    Q.cat('poli-es', '¿Cuántas sílabas tiene una palabra polisílaba?', '4', NUM, 'poli es muchas: 4 sílabas o más.'),
    Q.cat('bi-es', 'Una palabra de 2 sílabas es…', 'bi', CUANTAS, 'bi es dos, como la bicicleta.'),
    Q.mc('tonica-es', '¿Qué es la sílaba tónica?', 'fuerte',
      [['fuerte', 'La que suena más fuerte'], ['suave', 'La que suena más suave'], ['primera', 'La primera de la palabra'], ['ultima', 'La última de la palabra']],
      'La sílaba tónica es la que decimos más fuerte.'),
    Q.vf('atona', [['Las sílabas átonas suenan más suave.', true], ['La sílaba átona es la que suena más fuerte.', false]],
      'Las átonas suenan suave; la tónica suena fuerte.'),
    Q.spell(Q.mc('escalera', '¿Cuál es la sílaba tónica de es-ca-le-ra?', 'le',
      [['le', 'le'], ['es', 'es'], ['ca', 'ca'], ['ra', 'ra']],
      'es-ca-LE-ra: la que suena más fuerte es le.'), '¿Cuál es la sílaba tónica de escalera?'),
    Q.spell(Q.mc('corazon', '¿Cuál es la sílaba tónica de co-ra-zón?', 'zon',
      [['zon', 'zón'], ['co', 'co'], ['ra', 'ra'], ['cora', 'co-ra']],
      'co-ra-ZÓN: la tónica es zón, y lleva tilde.'), '¿Cuál es la sílaba tónica de corazón?'),
    Q.spell(Q.mc('abrigo', '¿Cuál es la sílaba tónica de a-bri-go?', 'bri',
      [['bri', 'bri'], ['a', 'a'], ['go', 'go'], ['abri', 'a-bri']],
      'a-BRI-go: la tónica es bri.'), '¿Cuál es la sílaba tónica de abrigo?'),
    Q.vf('siempre-tilde', [['La sílaba tónica no siempre lleva tilde.', true], ['La sílaba tónica siempre lleva tilde.', false]],
      'En es-cue-la la tónica es cue, y no lleva tilde.'),
    Q.vf('escuela', [['En escuela, la sílaba tónica no lleva tilde.', true], ['escuela lleva tilde en la sílaba cue.', false]],
      'es-CUE-la suena fuerte en cue, pero no lleva tilde.'),
    Q.mc('tilde-es', '¿Qué es la tilde?', 'rayita',
      [['rayita', 'Una rayita sobre una vocal'], ['puntos', 'Dos puntitos sobre la u'], ['punto', 'Un punto al final'], ['raya', 'Una raya debajo de la palabra']],
      'La tilde es una rayita inclinada sobre una vocal: á, é, í, ó, ú.'),
    Q.vf('tilde-vocal', [['La tilde se escribe sobre una vocal.', true], ['La tilde son dos puntitos sobre la u.', false]],
      'Los dos puntitos son la diéresis. La tilde es una rayita.'),
    Q.vf('atona-tilde', [['Las sílabas átonas nunca llevan tilde.', true], ['Las sílabas átonas siempre llevan tilde.', false]],
      'Solo la sílaba tónica puede llevar tilde.')
  ],
  sort: [
    { id: 'cuantas', title: '¿Cuántas sílabas?', emoji: '🔢', groups: CUANTAS, items: [
      ['pez', 'pez', 'mono'], ['sal', 'sal', 'mono'], ['mar', 'mar', 'mono'],
      ['mesa', 'mesa', 'bi', 'me-sa'], ['bota', 'bota', 'bi', 'bo-ta'], ['perro', 'perro', 'bi', 'pe-rro'],
      ['pajaro', 'pájaro', 'tri', 'pá-ja-ro'], ['gotera', 'gotera', 'tri', 'go-te-ra'], ['botella', 'botella', 'tri', 'bo-te-lla'],
      ['medicina', 'medicina', 'poli', 'me-di-ci-na'], ['elefante', 'elefante', 'poli', 'e-le-fan-te'], ['margarita', 'margarita', 'poli', 'mar-ga-ri-ta']
    ] },
    { id: 'tilde', title: 'Tónica con tilde o sin tilde', emoji: '✍️', groups: [['con', 'Con tilde'], ['sin', 'Sin tilde']], items: [
      ['saco', 'sacó', 'con'], ['llego', 'llegó', 'con'], ['tambien', 'también', 'con'], ['maiz', 'maíz', 'con'], ['cerro', 'cerró', 'con'],
      ['granja', 'granja', 'sin'], ['fiesta', 'fiesta', 'sin'], ['gallina', 'gallina', 'sin'], ['gato', 'gato', 'sin'], ['galletas', 'galletas', 'sin']
    ] }
  ]
};

Q.subs(silaba, [
  ['que-es', '¿Qué es una sílaba?', ['que-es', 'vocal', 'una-vocal', 'camisa', 'primer-sonido', 'ultimo-sonido'], 'silaba-que-es'],
  ['cantidad', 'Palabras según su número de sílabas', ['sol', 'iglu', 'culebra', 'hipopotamo', 'almuerzo', 'mono-es', 'poli-es', 'bi-es'], 'silaba-cantidad'],
  ['tonica', 'Sílaba tónica, sílaba átona y la tilde', ['tonica-es', 'atona', 'escalera', 'corazon', 'abrigo', 'siempre-tilde', 'escuela', 'tilde-es', 'tilde-vocal', 'atona-tilde'], 'silaba-tonica']
], { cuantas: 'cantidad', tilde: 'tonica' });

Q.terms(silaba, [
  ['silaba', 'Sílaba', 'Cada golpe de voz de una palabra. Siempre tiene una vocal.', ['que-es', 'vocal']],
  ['monosilaba', 'Monosílaba', 'Palabra de 1 sílaba: sol.', ['sol', 'mono-es']],
  ['bisilaba', 'Bisílaba', 'Palabra de 2 sílabas: me-sa.', ['iglu', 'bi-es']],
  ['trisilaba', 'Trisílaba', 'Palabra de 3 sílabas: pá-ja-ro.', ['culebra', 'almuerzo']],
  ['polisilaba', 'Polisílaba', 'Palabra de 4 sílabas o más: me-di-ci-na.', ['hipopotamo', 'poli-es']],
  ['tonica', 'Sílaba tónica', 'La sílaba que suena más fuerte.', ['tonica-es', 'escalera']],
  ['atona', 'Sílaba átona', 'Las sílabas que suenan más suave.', ['atona', 'atona-tilde']],
  ['tilde', 'Tilde', 'Rayita inclinada sobre una vocal: á, é, í, ó, ú.', ['tilde-es', 'tilde-vocal']]
]);
