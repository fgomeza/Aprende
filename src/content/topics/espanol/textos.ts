import { Q } from '../../q';
import type { Choice, Topic } from '../../types';

// Los textos (contenido/espanol.html#u6).
const TIPO: Choice[] = [['narrativo', 'Narrativo'], ['expositivo', 'Expositivo'], ['descriptivo', 'Descriptivo']];

export const textos: Topic = {
  id: 'textos', title: 'Los textos', emoji: '📚', source: 'u6',
  lessons: [
    { sub: 'que-es', emoji: '📄', title: '¿Qué es un texto?', lines: ['Un texto es un grupo de oraciones.', 'Juntas dicen algo.'] },
    { sub: 'que-es', emoji: '📚', title: 'Muchos textos', lines: ['Rimas, cuentos, fábulas, noticias, recetas…', 'Unos cuentan, otros explican o describen.'] },
    { sub: 'narrativo', emoji: '🐰', title: 'Texto narrativo', lines: ['Cuenta una historia con personajes.', 'El cuento y la fábula son narrativos.'] },
    { sub: 'narrativo', emoji: '1️⃣', title: 'Introducción', lines: ['Presenta a los personajes.', 'Dice dónde y cuándo pasa la historia.'] },
    { sub: 'narrativo', emoji: '2️⃣', title: 'Desarrollo', lines: ['Es donde suceden los hechos.'] },
    { sub: 'narrativo', emoji: '3️⃣', title: 'Conclusión', lines: ['Es el final de la historia.'] },
    { sub: 'expositivo', emoji: '🐝', title: 'Texto expositivo', lines: ['Explica o da información sobre un tema.', 'Por ejemplo: los animales o las plantas.'] },
    { sub: 'expositivo', emoji: '🍯', title: 'Un ejemplo', lines: ['Las abejas viven en colmenas.', 'Trabajan juntas para hacer miel.'] },
    { sub: 'descriptivo', emoji: '🐱', title: 'Texto descriptivo', lines: ['Dice cómo es algo o alguien.', 'Una persona, un animal, un lugar o un objeto.'] },
    { sub: 'descriptivo', emoji: '🎨', title: 'Los adjetivos', lines: ['Usa muchos adjetivos.', 'Dicen cómo es algo: suave, grande, verde.'] },
    { sub: 'descriptivo', emoji: '❓', title: 'Pregúntate', lines: ['¿Cuenta algo que pasó? Narrativo.', '¿Explica un tema? Expositivo.', '¿Dice cómo es? Descriptivo.'] },
    { sub: 'literarios', emoji: '🦊', title: 'Textos literarios', lines: ['Se escriben para disfrutar, imaginar y sentir.', 'Cuentos, fábulas, leyendas y poemas.'] },
    { sub: 'literarios', emoji: '🐢', title: 'La fábula', lines: ['Es un cuento corto, casi siempre con animales.', 'Deja una enseñanza.'] },
    { sub: 'literarios', emoji: '🌙', title: 'Leyendas y más', lines: ['La leyenda se cuenta desde hace mucho tiempo.', 'También hay trabalenguas y adivinanzas.'] },
    { sub: 'literarios', emoji: '📰', title: 'Textos no literarios', lines: ['Sirven para informar o para hacer algo.', 'Noticia, receta, instrucciones y anuncio.'] }
  ],
  quiz: [
    Q.mc('texto-es', '¿Qué es un texto?', 'oraciones',
      [['oraciones', 'Un grupo de oraciones'], ['letra', 'Una letra sola'], ['palabra', 'Una palabra sola'], ['silaba', 'Una sílaba']],
      'Un texto es un grupo de oraciones que juntas dicen algo.'),
    Q.cat('topito', 'Había una vez un conejo llamado Topito… ¿Qué texto es?', 'narrativo', TIPO, 'Cuenta una historia con un personaje: es narrativo.'),
    Q.cat('abejas', 'Las abejas viven en colmenas y hacen miel. ¿Qué texto es?', 'expositivo', TIPO, 'Explica un tema: es expositivo.'),
    Q.cat('gato', 'Mi gato es suave, gris y de ojos verdes. ¿Qué texto es?', 'descriptivo', TIPO, 'Dice cómo es el gato: es descriptivo.'),
    Q.cat('maestra', 'Mi maestra es pequeña y su sonrisa es contagiosa. ¿Qué texto es?', 'descriptivo', TIPO, 'Dice cómo es ella: es descriptivo.'),
    Q.cat('partes', '¿Qué texto tiene introducción, desarrollo y conclusión?', 'narrativo', TIPO, 'El texto narrativo tiene esas tres partes.'),
    Q.cat('adjetivos', '¿Qué texto usa muchos adjetivos para decir cómo es algo?', 'descriptivo', TIPO, 'El descriptivo usa adjetivos: suave, grande, verde.'),
    Q.cat('explica', '¿Qué texto explica o da información sobre un tema?', 'expositivo', TIPO, 'El expositivo explica un tema.'),
    Q.mc('introduccion', '¿Qué pasa en la introducción?', 'presenta',
      [['presenta', 'Se presentan los personajes'], ['final', 'Se cuenta el final'], ['hechos', 'Suceden los hechos'], ['opinion', 'Se da una opinión']],
      'La introducción presenta a los personajes, dónde y cuándo.'),
    Q.mc('conclusion', '¿Qué es la conclusión?', 'final',
      [['final', 'El final de la historia'], ['inicio', 'El inicio de la historia'], ['personajes', 'La lista de personajes'], ['titulo', 'El título del cuento']],
      'La conclusión es el final.'),
    Q.mc('adjetivo', '¿Qué palabra es un adjetivo?', 'suave',
      [['suave', 'suave'], ['gato', 'gato'], ['mesa', 'mesa'], ['ana', 'Ana']],
      'suave dice cómo es algo: es un adjetivo.'),
    Q.mc('fabula', 'La liebre y la tortuga es una…', 'fabula',
      [['fabula', 'Fábula'], ['noticia', 'Noticia'], ['receta', 'Receta'], ['enciclopedia', 'Enciclopedia']],
      'Es un cuento corto con animales que deja una enseñanza.'),
    Q.vf('fabula-ensena', [['La fábula deja una enseñanza.', true], ['La fábula cuenta algo real que pasó.', false]],
      'La fábula es inventada y deja una enseñanza.'),
    Q.mc('leyenda', '¿Qué es una leyenda?', 'antigua',
      [['antigua', 'Una historia de hace mucho'], ['receta', 'Una lista para cocinar'], ['noticia', 'Algo real que pasó ayer'], ['anuncio', 'Un texto para comprar algo']],
      'La leyenda se cuenta desde hace mucho tiempo, como La Llorona.'),
    Q.vf('receta', [['La receta es un texto no literario.', true], ['La receta es un texto literario.', false]],
      'La receta sirve para hacer algo: es no literaria.'),
    Q.mc('adivinanza', 'Roja y jugosa, crezco en arbustos pequeños… ¿Qué texto es?', 'adivinanza',
      [['adivinanza', 'Una adivinanza'], ['noticia', 'Una noticia'], ['receta', 'Una receta'], ['instrucciones', 'Unas instrucciones']],
      'Da pistas para adivinar algo: la fresa.')
  ],
  sort: [
    { id: 'literario', title: 'Literario o no literario', emoji: '📚', groups: [['lit', 'Literario'], ['nolit', 'No literario']], items: [
      ['cuento', 'cuento', 'lit'], ['fabula', 'fábula', 'lit'], ['leyenda', 'leyenda', 'lit'], ['poema', 'poema', 'lit'], ['trabalenguas', 'trabalenguas', 'lit'], ['adivinanza', 'adivinanza', 'lit'],
      ['noticia', 'noticia', 'nolit'], ['receta', 'receta de cocina', 'nolit'], ['instrucciones', 'instrucciones', 'nolit'], ['anuncio', 'anuncio publicitario', 'nolit']
    ] }
  ],
  order: [
    { id: 'partes', title: 'Las partes del texto narrativo', emoji: '📖', steps: ['Introducción', 'Desarrollo', 'Conclusión'] },
    { id: 'topito', title: 'La historia de Topito', emoji: '🐰', steps: [
      'Topito quiere la zanahoria más grande.', 'Está muy alta: salta con todas sus fuerzas.', 'Cae sobre un cojín de hojas.', 'Se come su zanahoria y se va a dormir.'
    ] }
  ]
};

Q.subs(textos, [
  ['que-es', '¿Qué es un texto?', ['texto-es'], 'texto-que-es'],
  ['narrativo', 'Texto narrativo: cuenta una historia', ['topito', 'partes', 'introduccion', 'conclusion'], 'texto-narrativo'],
  ['expositivo', 'Texto expositivo: explica un tema', ['abejas', 'explica'], 'texto-expositivo'],
  ['descriptivo', 'Texto descriptivo: dice cómo es algo', ['gato', 'maestra', 'adjetivos', 'adjetivo'], 'texto-descriptivo'],
  ['literarios', 'Textos literarios y no literarios', ['fabula', 'fabula-ensena', 'leyenda', 'receta', 'adivinanza'], 'texto-literarios']
], { literario: 'literarios', partes: 'narrativo', topito: 'narrativo' });

Q.terms(textos, [
  ['texto', 'Texto', 'Grupo de oraciones que juntas dicen algo.', ['texto-es']],
  ['narrativo', 'Texto narrativo', 'Cuenta una historia: introducción, desarrollo y conclusión.', ['topito', 'partes']],
  ['expositivo', 'Texto expositivo', 'Explica o da información sobre un tema.', ['abejas', 'explica']],
  ['descriptivo', 'Texto descriptivo', 'Describe personas, animales, lugares u objetos con adjetivos.', ['gato', 'maestra', 'adjetivos']],
  ['adjetivo', 'Adjetivo', 'Palabra que dice cómo es algo: suave, grande, verde.', ['adjetivo']],
  ['fabula', 'Fábula', 'Cuento corto, casi siempre con animales, que deja una enseñanza.', ['fabula', 'fabula-ensena']],
  ['leyenda', 'Leyenda', 'Historia que se cuenta desde hace mucho tiempo.', ['leyenda']]
]);
