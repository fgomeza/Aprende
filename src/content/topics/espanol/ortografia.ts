import { Q } from '../../q';
import type { Choice, Topic } from '../../types';

// Normas ortográficas (contenido/espanol.html#u3). Spelling questions use Q.spell: 🔊 reads an
// instruction, never the word, and the options (bare letters and syllables) have no 🔊.
const MN: Choice[] = [['m', 'm'], ['n', 'n']];
const ABA: Choice[] = [['aba', '-aba'], ['abas', '-abas'], ['abamos', '-ábamos'], ['aban', '-aban']];
const BV: Choice[] = [['b', 'b'], ['v', 'v']];
const RR: Choice[] = [['r', 'r'], ['rr', 'rr']];
const GI: Choice[] = [['gui', 'gui'], ['gi', 'gi'], ['gui-d', 'güi']];
const GE: Choice[] = [['gue', 'gue'], ['ge', 'ge'], ['gue-d', 'güe']];
const LETRA = 'Escoge la letra que falta en la palabra.';
const SILABA = 'Escoge la sílaba que falta en la palabra.';

export const ortografia: Topic = {
  id: 'ortografia', title: 'Normas ortográficas', emoji: '✏️', source: 'u3',
  lessons: [
    { sub: 'mp-mb', emoji: '📏', title: 'Normas ortográficas', lines: ['Las normas ortográficas son reglas.', 'Nos dicen cómo se escriben las palabras.'] },
    { sub: 'mp-mb', emoji: '🤝', title: 'La m antes de p y b', lines: ['Antes de p y de b siempre va m.', 'campana, tiempo, siempre.', 'hombre, sombra, tambor.'] },
    { sub: 'mp-mb', emoji: '🔤', title: 'Antes de otras letras', lines: ['Antes de las otras consonantes va n.', 'viento, canción, mango.'] },
    { sub: 'mp-mb', emoji: '💡', title: 'Un truco', lines: ['La m es amiga de la p y de la b.', '¡Siempre van juntas!'] },
    { sub: 'aba', emoji: '⏳', title: 'Lo que pasaba antes', lines: ['Lo que pasaba antes muchas veces termina en -aba.', 'Esa terminación siempre se escribe con b.'] },
    { sub: 'aba', emoji: '👥', title: '¿Quién lo hacía?', lines: ['yo jugaba, tú jugabas.', 'nosotros jugábamos, ellos jugaban.', 'jugábamos lleva tilde.'] },
    { sub: 'aba', emoji: '👀', title: 'Fíjate en quién', lines: ['Mabel y su prima son dos personas.', 'Por eso: visitaban el parque.'] },
    { sub: 'aba', emoji: '⚠️', title: 'Palabras con v', lines: ['La regla es solo para -aba.', 'Otras palabras van con v: suave, nuevo, llave.'] },
    { sub: 'r-rr', emoji: '🐶', title: 'Sonido fuerte entre vocales', lines: ['Entre dos vocales, el sonido fuerte va con rr.', 'La rr es la doble erre: perro, carro, tierra.'] },
    { sub: 'r-rr', emoji: '🌹', title: 'La r al inicio', lines: ['Al inicio de una palabra, la r suena fuerte.', 'Pero se escribe con una sola r: rosa, ratón.'] },
    { sub: 'r-rr', emoji: '🍐', title: 'Sonido suave', lines: ['Entre vocales, una sola r suena suave: pera, cara.', 'Al final también: flor, mar.'] },
    { sub: 'r-rr', emoji: '🔁', title: 'Cambia el significado', lines: ['pero y perro no son lo mismo.', 'caro y carro tampoco.'] },
    { sub: 'r-rr', emoji: '📌', title: 'Recuerda', lines: ['La rr solo va entre dos vocales.', 'Nunca va al inicio ni al final.'] },
    { sub: 'g', emoji: '🐱', title: 'Sonido suave', lines: ['ga, go, gu suenan suave: gato, gorra, gusano.'] },
    { sub: 'g', emoji: '🎸', title: 'gue y gui', lines: ['Con e, i ponemos una u: guerra, guitarra.', '¡Esa u no suena!'] },
    { sub: 'g', emoji: '🌻', title: 'ge y gi', lines: ['ge y gi suenan fuerte, como la j.', 'gelatina, gigante, girasol.'] },
    { sub: 'g', emoji: '🐧', title: 'La diéresis', lines: ['Si la u sí suena, lleva dos puntitos: ü.', 'Se llaman diéresis: pingüino, cigüeña.'] },
    { sub: 'g', emoji: '👂', title: 'Un truco', lines: ['Di la palabra despacito.', '¿Escuchas la u? Lleva diéresis.', '¿No la escuchas? No lleva.'] }
  ],
  quiz: [
    Q.vf('normas', [['Las normas ortográficas nos dicen cómo se escriben las palabras.', true], ['Las normas ortográficas nos dicen cuántas letras hay.', false]],
      'Son las reglas para escribir bien las palabras.'),
    Q.spell(Q.cat('campana', '¿Qué letra falta? ca_pana', 'm', MN, 'Antes de p va m: campana.'), LETRA),
    Q.spell(Q.cat('cancion', '¿Qué letra falta? ca_ción', 'n', MN, 'Antes de c va n: canción.'), LETRA),
    Q.spell(Q.cat('sombra', '¿Qué letra falta? so_bra', 'm', MN, 'Antes de b va m: sombra.'), LETRA),
    Q.spell(Q.cat('viento', '¿Qué letra falta? vie_to', 'n', MN, 'Antes de t va n: viento.'), LETRA),
    Q.spell(Q.cat('tiempo', '¿Qué letra falta? tie_po', 'm', MN, 'Antes de p va m: tiempo.'), LETRA),
    Q.vf('regla-mp', [['Antes de p y b se escribe m.', true], ['Antes de b se escribe n.', false]],
      'La m es amiga de la p y de la b.'),
    Q.mc('antes-de', '¿Antes de qué letras va siempre m?', 'pb',
      [['pb', 'p y b'], ['td', 't y d'], ['cg', 'c y g'], ['sl', 's y l']],
      'Antes de p y de b siempre se escribe m.'),
    Q.spell(Q.cat('visitaban', 'Mabel y su prima visit___ el parque.', 'aban', ABA, 'Son dos personas: visitaban.'),
      'Mabel y su prima… el parque. ¿Qué terminación falta?'),
    Q.spell(Q.cat('tu-jugabas', 'Tú jug___ en el recreo.', 'abas', ABA, 'Con tú: jugabas.'),
      'Tú… en el recreo. ¿Qué terminación falta?'),
    Q.spell(Q.cat('nosotros', 'Nosotros jug___ en el parque.', 'abamos', ABA, 'Con nosotros: jugábamos, con tilde.'),
      'Nosotros… en el parque. ¿Qué terminación falta?'),
    Q.spell(Q.cat('ella', 'Ella cant___ muy bonito.', 'aba', ABA, 'Con ella: cantaba.'),
      'Ella… muy bonito. ¿Qué terminación falta?'),
    Q.vf('aba-b', [['La terminación -aba se escribe con b.', true], ['La terminación -aba se escribe con v.', false]],
      'jugaba, cantaba, saltaba: siempre con b.'),
    Q.spell(Q.cat('caminaba', '¿Qué letra falta? camina_a', 'b', BV, 'caminaba termina en -aba: con b.'), LETRA),
    Q.spell(Q.cat('suave', '¿Qué letra falta? sua_e', 'v', BV, 'suave va con v. La regla de la b es solo para -aba.'), LETRA),
    Q.vf('abamos-tilde', [['jugábamos lleva tilde.', true], ['jugábamos se escribe sin tilde.', false]],
      'La terminación -ábamos lleva tilde.'),
    Q.spell(Q.cat('raton', '¿Qué falta? _atón (un animal pequeño)', 'r', RR, 'Al inicio la r suena fuerte, pero va una sola r: ratón.'), LETRA),
    Q.spell(Q.cat('perro', '¿Qué falta? pe_o (el animal que ladra)', 'rr', RR, 'Sonido fuerte entre dos vocales: perro, con rr.'), LETRA),
    Q.spell(Q.cat('pera', '¿Qué falta? pe_a (una fruta)', 'r', RR, 'Sonido suave entre vocales: pera, con una r.'), LETRA),
    Q.spell(Q.cat('tierra', '¿Qué falta? tie_a (donde crecen las plantas)', 'rr', RR, 'Sonido fuerte entre dos vocales: tierra, con rr.'), LETRA),
    Q.spell(Q.cat('rosa', '¿Qué falta? _osa (una flor)', 'r', RR, 'Al inicio va una sola r: rosa.'), LETRA),
    Q.spell(Q.cat('flor', '¿Qué falta? flo_ (crece en el jardín)', 'r', RR, 'Al final va una sola r: flor.'), LETRA),
    Q.vf('rr-inicio', [['La rr nunca va al inicio de una palabra.', true], ['ratón se escribe con rr.', false]],
      'Al inicio va una sola r, aunque suene fuerte.'),
    Q.vf('r-inicio-fuerte', [['Al inicio de una palabra, la r suena fuerte.', true], ['Al inicio de una palabra, la r suena suave.', false]],
      'rosa, ratón: suenan fuerte y van con una sola r.'),
    Q.mc('donde-rr', '¿Dónde va la rr?', 'entre',
      [['entre', 'Entre dos vocales'], ['inicio', 'Al inicio de la palabra'], ['final', 'Al final de la palabra'], ['consonante', 'Antes de una consonante']],
      'La rr solo va entre dos vocales: perro.'),
    Q.mc('pero-perro', '¿Qué palabra es un animal?', 'perro',
      [['perro', 'perro'], ['pero', 'pero'], ['caro', 'caro'], ['coro', 'coro']],
      'perro, con rr, es el animal. pero es otra palabra.'),
    Q.spell(Q.cat('pinguino', '¿Qué sílaba falta? pin___no', 'gui-d', GI, 'En pingüino la u suena: lleva diéresis.'), SILABA),
    Q.spell(Q.cat('girasol', '¿Qué sílaba falta? ___rasol', 'gi', GI, 'girasol suena como ji: se escribe gi.'), SILABA),
    Q.spell(Q.cat('guitarra', '¿Qué sílaba falta? ___tarra', 'gui', GI, 'En guitarra la u no suena: gui, sin diéresis.'), SILABA),
    Q.spell(Q.cat('yiguirro', '¿Qué sílaba falta? yi___rro', 'gui-d', GI, 'En yigüirro la u suena: lleva diéresis.'), SILABA),
    Q.spell(Q.cat('gigante', '¿Qué sílaba falta? ___gante', 'gi', GI, 'gigante suena como ji: se escribe gi.'), SILABA),
    Q.spell(Q.cat('ciguena', '¿Qué sílaba falta? ci___ña', 'gue-d', GE, 'En cigüeña la u suena: lleva diéresis.'), SILABA),
    Q.spell(Q.cat('gelatina', '¿Qué sílaba falta? ___latina', 'ge', GE, 'gelatina suena como je: se escribe ge.'), SILABA),
    Q.spell(Q.cat('guerra', '¿Qué sílaba falta? ___rra', 'gue', GE, 'En guerra la u no suena: gue, sin diéresis.'), SILABA),
    Q.spell(Q.cat('juguete', '¿Qué sílaba falta? ju___te', 'gue', GE, 'En juguete la u no suena: gue, sin diéresis.'), SILABA),
    Q.vf('u-guitarra', [['En guitarra la u no suena.', true], ['En pingüino la u no suena.', false]],
      'En gui la u no suena. En güi sí suena, por eso lleva diéresis.'),
    Q.vf('ge-fuerte', [['ge y gi suenan como la j.', true], ['ga, go y gu suenan como la j.', false]],
      'ga, go, gu suenan suave. ge, gi suenan fuerte, como la j.'),
    Q.mc('dieresis', '¿Cómo se llaman los dos puntitos de la ü?', 'dieresis',
      [['dieresis', 'Diéresis'], ['tilde', 'Tilde'], ['coma', 'Coma'], ['punto', 'Punto']],
      'Los dos puntitos sobre la u se llaman diéresis.'),
    Q.mc('dieresis-para', '¿Para qué sirve la diéresis?', 'suene',
      [['suene', 'Para que la u suene'], ['fuerte', 'Para que la g suene fuerte'], ['tonica', 'Para marcar la sílaba tónica'], ['final', 'Para terminar la oración']],
      'Con la diéresis, la u de güe y güi sí suena.')
  ],
  sort: [
    { id: 'mn', title: '¿Qué letra falta: m o n?', emoji: '🤝', spell: LETRA, groups: [['m', 'Va con m'], ['n', 'Va con n']], items: [
      ['campana', 'ca_pana', 'm', 'Antes de p va m.', 'campana'], ['hombre', 'ho_bre', 'm', 'Antes de b va m.', 'hombre'],
      ['bombilla', 'bo_billa', 'm', 'Antes de b va m.', 'bombilla'], ['columpio', 'colu_pio', 'm', 'Antes de p va m.', 'columpio'],
      ['tambor', 'ta_bor', 'm', 'Antes de b va m.', 'tambor'],
      ['mundo', 'mu_do', 'n', 'Antes de d va n.', 'mundo'], ['cancion', 'ca_ción', 'n', 'Antes de c va n.', 'canción'],
      ['panda', 'pa_da', 'n', 'Antes de d va n.', 'panda'], ['lengua', 'le_gua', 'n', 'Antes de g va n.', 'lengua'],
      ['veinte', 'vei_te', 'n', 'Antes de t va n.', 'veinte']
    ] },
    { id: 'g', title: '¿Qué sílaba falta?', emoji: '🐧', spell: SILABA, groups: [['gegi', 'ge o gi: suena como j'], ['guegui', 'gue o gui: la u no suena'], ['dieresis', 'güe o güi: la u suena']], items: [
      ['gelatina', '___latina', 'gegi', 'Suena como je.', 'gelatina'], ['gemelos', '___melos', 'gegi', 'Suena como je.', 'gemelos'],
      ['girasol', '___rasol', 'gegi', 'Suena como ji.', 'girasol'], ['gigante', '___gante', 'gegi', 'Suena como ji.', 'gigante'],
      ['guerra', '___rra', 'guegui', 'La u no suena.', 'guerra'], ['guitarra', '___tarra', 'guegui', 'La u no suena.', 'guitarra'],
      ['juguete', 'ju___te', 'guegui', 'La u no suena.', 'juguete'], ['manguera', 'man___ra', 'guegui', 'La u no suena.', 'manguera'],
      ['ciguena', 'ci___ña', 'dieresis', 'La u suena: lleva diéresis.', 'cigüeña'], ['pinguino', 'pin___no', 'dieresis', 'La u suena: lleva diéresis.', 'pingüino'],
      ['paraguero', 'para___ro', 'dieresis', 'La u suena: lleva diéresis.', 'paragüero'], ['yiguirro', 'yi___rro', 'dieresis', 'La u suena: lleva diéresis.', 'yigüirro']
    ] }
  ]
};

Q.subs(ortografia, [
  ['mp-mb', 'La m antes de p y b', ['normas', 'campana', 'cancion', 'sombra', 'viento', 'tiempo', 'regla-mp', 'antes-de'], 'orto-mp-mb'],
  ['aba', 'La b en las terminaciones -aba', ['visitaban', 'tu-jugabas', 'nosotros', 'ella', 'aba-b', 'caminaba', 'suave', 'abamos-tilde'], 'orto-aba'],
  ['r-rr', 'La r y la rr', ['raton', 'perro', 'pera', 'tierra', 'rosa', 'flor', 'rr-inicio', 'r-inicio-fuerte', 'donde-rr', 'pero-perro'], 'orto-r-rr'],
  ['g', 'Los sonidos de la g', ['pinguino', 'girasol', 'guitarra', 'yiguirro', 'gigante', 'ciguena', 'gelatina', 'guerra', 'juguete', 'u-guitarra', 'ge-fuerte', 'dieresis', 'dieresis-para'], 'orto-g']
], { mn: 'mp-mb', g: 'g' });

Q.terms(ortografia, [
  ['normas', 'Normas ortográficas', 'Reglas que dicen cómo se escriben las palabras.', ['normas']],
  ['mp-mb', 'M antes de p y b', 'Antes de p y b siempre se escribe m: campana, sombra.', ['antes-de', 'regla-mp', 'campana', 'sombra', 'tiempo']],
  ['aba', 'Terminación -aba', 'Lo que pasaba antes termina en -aba, con b: jugaba.', ['aba-b', 'ella', 'caminaba']],
  ['doble-erre', 'Doble erre (rr)', 'Dos erres juntas. Solo va entre dos vocales: perro.', ['donde-rr', 'rr-inicio', 'perro', 'tierra']],
  ['dieresis', 'Diéresis', 'Dos puntitos sobre la u (ü) para que suene: pingüino.', ['dieresis', 'dieresis-para', 'pinguino', 'ciguena']]
]);
