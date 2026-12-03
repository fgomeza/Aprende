import { Q } from '../../q';
import type { Choice, Topic } from '../../types';

// La comunicación (contenido/espanol.html#u8).
const ERM: Choice[] = [['emisor', 'Emisor'], ['receptor', 'Receptor'], ['mensaje', 'Mensaje']];
const PR: Choice[] = [['informar', 'Informar'], ['entretener', 'Entretener'], ['instruir', 'Instruir'], ['interactuar', 'Interactuar']];
const FI: Choice[] = [['formal', 'Formal'], ['informal', 'Informal']];
const IN: Choice[] = [['enunciativa', 'Enunciativa'], ['interrogativa', 'Interrogativa'], ['exclamativa', 'Exclamativa'], ['imperativa', 'Imperativa']];

export const comunicacion: Topic = {
  id: 'comunicacion', title: 'La comunicación', emoji: '💬', source: 'u8',
  lessons: [
    { sub: 'elementos', emoji: '💬', title: 'Comunicarse', lines: ['Es decirle a otra persona lo que pensamos o sentimos.', 'También lo que queremos o necesitamos.'] },
    { sub: 'elementos', emoji: '🗣️', title: 'El emisor', lines: ['El emisor dice o escribe el mensaje.'] },
    { sub: 'elementos', emoji: '👂', title: 'El receptor', lines: ['El receptor escucha o lee el mensaje.', 'Y lo entiende.'] },
    { sub: 'elementos', emoji: '✉️', title: 'El mensaje', lines: ['El mensaje es lo que el emisor dice.'] },
    { sub: 'elementos', emoji: '👧', title: 'Sofía y Leo', lines: ['Sofía le habla a Leo: Sofía es el emisor.', 'Leo escucha: Leo es el receptor.', 'Lo que dice Sofía es el mensaje.'] },
    { sub: 'hablar', emoji: '🔉', title: 'Hablar y escuchar bien', lines: ['Usa un volumen adecuado: ni muy bajito ni gritando.', 'Usa un tono amable.', 'Espera tu turno y escucha a los demás.'] },
    { sub: 'proposito', emoji: '🎯', title: 'El propósito', lines: ['Todo texto se escribe por una razón.', 'Esa razón es su propósito.'] },
    { sub: 'proposito', emoji: '📰', title: 'Informar y entretener', lines: ['Informar: da datos, como las noticias.', 'Entretener: para disfrutar, como los cuentos.'] },
    { sub: 'proposito', emoji: '🍳', title: 'Instruir e interactuar', lines: ['Instruir: dice cómo hacer algo, como una receta.', 'Interactuar: para conversar, como una carta.'] },
    { sub: 'lenguaje', emoji: '👋', title: 'Lenguaje informal', lines: ['Con personas de confianza: familia y amigos.', '¡Hola Juan! ¿Todo bien?'] },
    { sub: 'lenguaje', emoji: '🎩', title: 'Lenguaje formal', lines: ['Con personas que no conocemos bien.', 'Usamos usted, por favor y disculpe.'] },
    { sub: 'lenguaje', emoji: '⚠️', title: 'No la contestes', lines: ['Si te preguntan qué lenguaje usa una oración,', 'solo di si es formal o informal.'] },
    { sub: 'intencion', emoji: '❓', title: 'Interrogativa', lines: ['Pregunta algo.', 'Va entre ¿ ?: ¿Cómo te llamas?'] },
    { sub: 'intencion', emoji: '❗', title: 'Exclamativa', lines: ['Muestra una emoción.', 'Va entre ¡ !: ¡Qué bonito dibujo!'] },
    { sub: 'intencion', emoji: '👉', title: 'Imperativa', lines: ['Da una orden, pide algo o prohíbe algo.', 'Guarda tus juguetes.'] },
    { sub: 'intencion', emoji: '📢', title: 'Enunciativa', lines: ['Dice algo que pasa, con sí o con no.', 'Hoy tengo una manzana. No me gusta el frío.'] },
    { sub: 'intencion', emoji: '🔍', title: 'Cuatro pasos', lines: ['Si tiene ¿ ?, es interrogativa. Si tiene ¡ !, es exclamativa.', 'Si dice qué hacer, es imperativa.', 'Si no es ninguna, es enunciativa.'] },
    { sub: 'mensaje', emoji: '🔎', title: 'Busca el mensaje', lines: ['Todo lo que leemos quiere decirnos algo.', 'Lee con atención, las veces que sea necesario.'] },
    { sub: 'mensaje', emoji: '🧼', title: 'Un ejemplo', lines: ['Un texto nos enseña a lavarnos las manos y bañarnos.', 'Su mensaje: la higiene nos mantiene sanos.'] }
  ],
  quiz: [
    Q.cat('emisor', '¿Cómo se llama quien dice o escribe el mensaje?', 'emisor', ERM, 'El emisor dice o escribe.'),
    Q.cat('receptor', '¿Cómo se llama quien escucha o lee el mensaje?', 'receptor', ERM, 'El receptor escucha o lee.'),
    Q.cat('mensaje', '¿Cómo se llama lo que el emisor le dice al receptor?', 'mensaje', ERM, 'Eso es el mensaje.'),
    Q.cat('sofia', 'Sofía le dice algo a Leo. ¿Qué es Sofía?', 'emisor', ERM, 'Sofía habla: es el emisor.'),
    Q.cat('leo', 'Sofía le dice algo a Leo. ¿Qué es Leo?', 'receptor', ERM, 'Leo escucha: es el receptor.'),
    Q.mc('volumen', '¿Qué volumen de voz usas para hablar en clase?', 'adecuado',
      [['adecuado', 'Ni muy bajito ni gritando'], ['gritando', 'Gritando muy fuerte'], ['bajito', 'Muy, muy bajito'], ['nunca', 'No hablo nunca']],
      'Un volumen adecuado: ni muy bajito ni gritando.'),
    Q.vf('turno', [['Para hablar bien, espero mi turno y escucho.', true], ['Para hablar bien, todos hablamos a la vez.', false]],
      'Espera tu turno y escucha a los demás.'),
    Q.cat('receta', '¿Para qué se escribe una receta?', 'instruir', PR, 'La receta dice cómo hacer algo: instruye.'),
    Q.cat('cuento', '¿Para qué se escribe un cuento?', 'entretener', PR, 'El cuento se escribe para disfrutar: entretiene.'),
    Q.cat('noticia', '¿Para qué se escriben las noticias y los avisos?', 'informar', PR, 'Dan datos: informan.'),
    Q.cat('carta', '¿Para qué se escribe una carta o una invitación?', 'interactuar', PR, 'Para conversar y esperar respuesta: interactuar.'),
    Q.cat('sofia-mariposa', '«Sofía jugaba en un jardín. Vio una mariposa de colores y decidió seguirla. Se divirtió mucho con su nueva amiga.» ¿Para qué se escribió?', 'entretener', PR,
      'Es un cuento: se escribió para entretener.'),
    Q.mc('proposito', '¿Qué es el propósito de un texto?', 'razon',
      [['razon', 'Para qué se escribe'], ['titulo', 'El título del texto'], ['final', 'El final del texto'], ['autor', 'Quién lo escribe']],
      'El propósito es la razón por la que se escribe.'),
    Q.cat('hola-juan', '«¡Hola Juan! ¿Todo bien?» ¿Qué lenguaje usa?', 'informal', FI, 'Es para hablar con un amigo: informal.'),
    Q.cat('disculpe', '«Disculpe, señora, ¿sabe cómo solicitar el material?» ¿Qué lenguaje usa?', 'formal', FI,
      'Usa disculpe y señora: es formal.'),
    Q.cat('cafecito', '«¿Nos tomamos un cafecito?» ¿Qué lenguaje usa?', 'informal', FI, 'Los diminutivos como cafecito son informales.'),
    Q.mc('formal-con', '¿Con quién usamos lenguaje formal?', 'no-conocemos',
      [['no-conocemos', 'Con quien no conocemos bien'], ['familia', 'Con la familia'], ['amigos', 'Con los amigos'], ['mascota', 'Con la mascota']],
      'El lenguaje formal es para personas que no conocemos bien.'),
    Q.cat('alegra', '«¡Me alegra muchísimo volver a verte!» es una oración…', 'exclamativa', IN, 'Muestra una emoción y va entre ¡ !'),
    Q.cat('navidad', '«En diciembre celebramos la Navidad.» es una oración…', 'enunciativa', IN, 'Dice algo que pasa: enunciativa.'),
    Q.cat('cierre', '«Cierre la puerta al salir de la casa.» es una oración…', 'imperativa', IN, 'Le dice a alguien qué hacer: imperativa.'),
    Q.cat('ensalada', '«¿Quiere comer ensalada?» es una oración…', 'interrogativa', IN, 'Pregunta y va entre ¿ ?'),
    Q.cat('frio', '«No me gusta el frío.» es una oración…', 'enunciativa', IN, 'Dice algo, negando: enunciativa.'),
    Q.cat('juguetes', '«Guarda tus juguetes.» es una oración…', 'imperativa', IN, 'Da una orden: imperativa.'),
    Q.cat('bailamos', '«En la fiesta de ayer bailamos mucho.» es una oración…', 'enunciativa', IN, 'Cuenta algo que pasó: enunciativa.'),
    Q.vf('signos-pregunta', [['Las oraciones interrogativas van entre ¿ ?', true], ['Las oraciones imperativas van entre ¿ ?', false]],
      'Las interrogativas preguntan, entre ¿ ?'),
    Q.vf('exclamativa-emocion', [['La oración exclamativa muestra una emoción.', true], ['La oración exclamativa hace una pregunta.', false]],
      'Muestra alegría, miedo, enojo o sorpresa, entre ¡ !'),
    Q.mc('mensaje-higiene', 'Un texto enseña a lavarse las manos y bañarse. ¿Cuál es su mensaje?', 'sanos',
      [['sanos', 'La higiene nos mantiene sanos'], ['jabon', 'El jabón huele bonito'], ['agua', 'El agua está muy fría'], ['codo', 'El codo es para estornudar']],
      'Su mensaje: la higiene nos mantiene sanos.'),
    Q.vf('leer-veces', [['Para entender, leo las veces que sea necesario.', true], ['Para entender, basta leer una vez y rápido.', false]],
      'Lee con atención hasta entender el mensaje.')
  ],
  sort: [
    { id: 'intencion', title: '¿Qué intención tiene?', emoji: '❓', groups: IN, items: [
      ['llamas', '¿Cómo te llamas?', 'interrogativa'], ['quiere', '¿Quiere comer ensalada?', 'interrogativa'],
      ['dibujo', '¡Qué bonito dibujo!', 'exclamativa'], ['verte', '¡Me alegra verte!', 'exclamativa'],
      ['guarda', 'Guarda tus juguetes.', 'imperativa'], ['puerta', 'Cierre la puerta.', 'imperativa'],
      ['manzana', 'Hoy tengo una manzana.', 'enunciativa'], ['frio', 'No me gusta el frío.', 'enunciativa']
    ] },
    { id: 'lenguaje', title: '¿Formal o informal?', emoji: '🎩', groups: FI, items: [
      ['hola', '¡Hola Juan! ¿Todo bien?', 'informal'], ['cafecito', '¿Nos tomamos un cafecito?', 'informal'],
      ['disculpe', 'Disculpe, señora, ¿sabe la hora?', 'formal'], ['usted', '¿Usted me ayuda, por favor?', 'formal']
    ] }
  ]
};

Q.subs(comunicacion, [
  ['elementos', 'Emisor, receptor y mensaje', ['emisor', 'receptor', 'mensaje', 'sofia', 'leo'], 'comu-elementos'],
  ['hablar', 'Hablar y escuchar bien', ['volumen', 'turno'], 'comu-hablar'],
  ['proposito', '¿Para qué se escribe un texto?', ['receta', 'cuento', 'noticia', 'carta', 'sofia-mariposa', 'proposito'], 'comu-proposito'],
  ['lenguaje', 'Lenguaje formal e informal', ['hola-juan', 'disculpe', 'cafecito', 'formal-con'], 'comu-lenguaje'],
  ['intencion', 'La intención del hablante', ['alegra', 'navidad', 'cierre', 'ensalada', 'frio', 'juguetes', 'bailamos', 'signos-pregunta', 'exclamativa-emocion'], 'comu-intencion'],
  ['mensaje', 'El mensaje de los textos', ['mensaje-higiene', 'leer-veces'], 'comu-mensaje']
], { intencion: 'intencion', lenguaje: 'lenguaje' });

Q.terms(comunicacion, [
  ['emisor', 'Emisor', 'Quien dice o escribe el mensaje.', ['emisor', 'sofia']],
  ['receptor', 'Receptor', 'Quien escucha o lee el mensaje.', ['receptor', 'leo']],
  ['mensaje', 'Mensaje', 'Lo que el emisor le dice al receptor.', ['mensaje', 'mensaje-higiene']],
  ['proposito', 'Propósito', 'Para qué se escribe un texto: informar, entretener, instruir o interactuar.', ['proposito', 'receta', 'cuento']],
  ['formal', 'Lenguaje formal', 'Para hablar con personas que no conocemos bien.', ['disculpe', 'formal-con']],
  ['informal', 'Lenguaje informal', 'Para hablar con familia y amigos.', ['hola-juan', 'cafecito']],
  ['enunciativa', 'Enunciativa', 'Oración que dice algo, afirmando o negando.', ['navidad', 'frio']],
  ['interrogativa', 'Interrogativa', 'Oración que pregunta: ¿ ?', ['ensalada', 'signos-pregunta']],
  ['exclamativa', 'Exclamativa', 'Oración que muestra una emoción: ¡ !', ['alegra', 'exclamativa-emocion']],
  ['imperativa', 'Imperativa', 'Oración que da una orden o pide algo.', ['cierre', 'juguetes']]
]);
