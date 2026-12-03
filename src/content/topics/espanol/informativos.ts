import { Q } from '../../q';
import type { Choice, Topic } from '../../types';

// Los textos informativos (contenido/espanol.html#u7).
const CUAL: Choice[] = [
  ['enciclopedia', 'La enciclopedia'], ['periodico', 'El periódico'], ['revista', 'La revista'], ['internet', 'Internet'],
];

export const informativos: Topic = {
  id: 'informativos', title: 'Textos informativos', emoji: '📰', source: 'u7',
  lessons: [
    { sub: 'que-son', emoji: '📰', title: 'Textos informativos', lines: ['Nos cuentan cosas del mundo real.', 'No tienen personajes.', 'Su meta es informar.'] },
    { sub: 'que-son', emoji: '📚', title: 'Algunos ejemplos', lines: ['Periódicos, revistas, enciclopedias y diccionarios.', 'También libros educativos e internet.'] },
    { sub: 'que-son', emoji: '🧚', title: 'Estos no son', lines: ['Cuentos, fábulas, leyendas y poemas', 'no son textos informativos.'] },
    { sub: 'periodico', emoji: '🗞️', title: 'El periódico', lines: ['Cuenta las noticias: lo que pasa ahora.', 'Puede ser impreso o digital.'] },
    { sub: 'periodico', emoji: '📑', title: 'Sus secciones', lines: ['Noticias del país y del mundo.', 'Anuncios, deportes y pasatiempos.', 'Y el tiempo: si va a llover o a hacer sol.'] },
    { sub: 'revista', emoji: '📖', title: 'La revista', lines: ['Se parece al periódico.', 'Pero habla de temas específicos.', 'Salud, mascotas, ciencia y tecnología.'] },
    { sub: 'enciclopedia', emoji: '📚', title: 'La enciclopedia', lines: ['Quiere juntar todo el conocimiento.', 'Puede ser uno o varios libros.', 'Los temas van en orden alfabético.'] },
    { sub: 'internet', emoji: '🌐', title: 'Internet', lines: ['Millones de computadoras conectadas entre sí.', 'Como una telaraña.'] },
    { sub: 'internet', emoji: '📱', title: 'Buscar información', lines: ['Con un celular o una computadora encontramos información.', 'Pero no todo está en internet.', 'Las bibliotecas siguen siendo muy útiles.'] },
    { sub: 'internet', emoji: '🧑‍🤝‍🧑', title: 'Con un adulto', lines: ['Usa internet siempre con un adulto.'] }
  ],
  quiz: [
    Q.vf('personajes', [['Los textos informativos no tienen personajes.', true], ['Los textos informativos tienen personajes.', false]],
      'Cuentan cosas del mundo real, sin personajes.'),
    Q.vf('cuentos', [['Los cuentos no son textos informativos.', true], ['Los cuentos son textos informativos.', false]],
      'Cuentos, fábulas, leyendas y poemas no son informativos.'),
    Q.mc('meta', '¿Para qué sirve un texto informativo?', 'informar',
      [['informar', 'Para informar'], ['jugar', 'Para jugar'], ['cantar', 'Para cantar'], ['adivinar', 'Para adivinar']],
      'Su meta es informar algo al lector.'),
    Q.cat('enciclopedia', 'Quiere juntar todo el conocimiento y va en orden alfabético. ¿Qué es?', 'enciclopedia', CUAL,
      'La enciclopedia junta todo el conocimiento, en orden alfabético.'),
    Q.cat('periodico', 'Tiene noticias, deportes, anuncios y pasatiempos. ¿Qué es?', 'periodico', CUAL,
      'El periódico tiene esas secciones.'),
    Q.cat('revista', 'Habla de temas específicos, como salud o mascotas. ¿Qué es?', 'revista', CUAL,
      'La revista habla de temas específicos.'),
    Q.cat('internet', 'Millones de computadoras conectadas como una telaraña. ¿Qué es?', 'internet', CUAL,
      'Internet es una red de millones de computadoras.'),
    Q.mc('que-cuenta', '¿Qué cuenta el periódico?', 'noticias',
      [['noticias', 'Las noticias de ahora'], ['cuentos', 'Cuentos inventados'], ['recetas', 'Recetas de cocina'], ['poemas', 'Poemas con rima']],
      'El periódico cuenta lo que está pasando ahora.'),
    Q.mc('enciclopedia-orden', '¿Cómo van los temas en la enciclopedia?', 'alfabetico',
      [['alfabetico', 'En orden alfabético'], ['paginas', 'Por número de páginas'], ['nuevo', 'Del más nuevo al más viejo'], ['color', 'Por el color del libro']],
      'Los temas van en orden alfabético.'),
    Q.vf('impreso', [['El periódico puede ser impreso o digital.', true], ['El periódico solo existe en papel.', false]],
      'Hay periódicos en papel y en internet.'),
    Q.mc('tiempo', '¿En qué sección del periódico ves si va a llover?', 'tiempo',
      [['tiempo', 'Tiempo atmosférico'], ['deportes', 'Deportes'], ['anuncios', 'Anuncios'], ['pasatiempos', 'Pasatiempos']],
      'El tiempo atmosférico dice si va a llover o a hacer sol.'),
    Q.vf('adulto', [['Los niños deben usar internet con un adulto.', true], ['Los niños deben usar internet siempre solos.', false]],
      'Usa internet con un adulto que te acompañe.'),
    Q.vf('todo-internet', [['No todo está en internet: algunos libros no son digitales.', true], ['Todo lo que existe está en internet.', false]],
      'Por eso las bibliotecas siguen siendo muy útiles.')
  ],
  sort: [
    { id: 'informativo', title: 'Informativo o no', emoji: '📰', groups: [['si', 'Informativo'], ['no', 'No informativo']], items: [
      ['periodico', 'periódico', 'si'], ['revista', 'revista', 'si'], ['enciclopedia', 'enciclopedia', 'si'], ['diccionario', 'diccionario', 'si'], ['internet', 'internet', 'si'],
      ['cuento', 'cuento', 'no'], ['fabula', 'fábula', 'no'], ['leyenda', 'leyenda', 'no'], ['poema', 'poema', 'no']
    ] }
  ]
};

Q.subs(informativos, [
  ['que-son', '¿Qué son los textos informativos?', ['personajes', 'cuentos', 'meta'], 'info-que-son'],
  ['periodico', 'El periódico', ['periodico', 'que-cuenta', 'impreso', 'tiempo'], 'info-periodico'],
  ['revista', 'La revista', ['revista'], 'info-revista'],
  ['enciclopedia', 'La enciclopedia', ['enciclopedia', 'enciclopedia-orden'], 'info-enciclopedia'],
  ['internet', 'Internet', ['internet', 'adulto', 'todo-internet'], 'info-internet']
], { informativo: 'que-son' });

Q.terms(informativos, [
  ['informativo', 'Texto informativo', 'No tiene personajes; su meta es informar. Periódico, revista, enciclopedia.', ['personajes', 'meta']],
  ['periodico', 'Periódico', 'Cuenta las noticias. Puede ser impreso o digital.', ['periodico', 'que-cuenta']],
  ['revista', 'Revista', 'Habla de temas específicos: salud, mascotas, tecnología.', ['revista']],
  ['enciclopedia', 'Enciclopedia', 'Libros que juntan todo el conocimiento, en orden alfabético.', ['enciclopedia', 'enciclopedia-orden']],
  ['internet', 'Internet', 'Millones de computadoras conectadas, como una telaraña.', ['internet', 'adulto']]
]);
