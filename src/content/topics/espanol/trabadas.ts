import { Q } from '../../q';
import type { Topic } from '../../types';

// Sílabas trabadas (contenido/espanol.html#u4). The fill-in questions are Q.spell: 🔊 gives the
// clue, not the word. The r-or-l sort shows each word with a gap, so it isn't visible.
const SILABA = 'Escoge la sílaba que falta en la palabra.';
const LETRA = 'Escoge la letra que falta en la palabra.';

export const trabadas: Topic = {
  id: 'trabadas', title: 'Sílabas trabadas', emoji: '🔗', source: 'u4',
  lessons: [
    { sub: 'que-son', emoji: '🔗', title: 'Sílaba trabada', lines: ['Tiene dos consonantes juntas antes de la vocal.', 'La segunda consonante es r o l.'] },
    { sub: 'que-son', emoji: '🌸', title: 'Ejemplos', lines: ['bra-zo, flor, cre-ma, cla-vo.'] },
    { sub: 'que-son', emoji: '🗣️', title: 'Dilas bien', lines: ['Di las dos consonantes, una pegadita a la otra.', 'fresa no es lo mismo que fesa.'] },
    { sub: 'familias', emoji: '🎵', title: 'Familias de sílabas', lines: ['Cada familia tiene 5 sílabas.', 'bra, bre, bri, bro, bru.'] },
    { sub: 'familias', emoji: '🐉', title: 'Familias con r', lines: ['br, cr, dr, fr, gr.', 'brazo, crema, dragón, fresa, grillo.'] },
    { sub: 'familias', emoji: '👚', title: 'Familias con l', lines: ['bl, cl, fl.', 'blusa, clavo, flor.'] }
  ],
  quiz: [
    Q.mc('que-es', '¿Qué tiene una sílaba trabada?', 'dos',
      [['dos', 'Dos consonantes juntas'], ['vocales', 'Dos vocales juntas'], ['tilde', 'Una tilde'], ['sola', 'Una vocal sola']],
      'Dos consonantes juntas antes de la vocal: bra, flo.'),
    Q.vf('segunda', [['En una sílaba trabada la segunda consonante es r o l.', true], ['En una sílaba trabada la segunda consonante es m o n.', false]],
      'br, bl, cr, cl, dr, fr, fl, gr: la segunda es r o l.'),
    Q.vf('sol', [['flor tiene una sílaba trabada.', true], ['sol tiene una sílaba trabada.', false]],
      'flor tiene fl, dos consonantes juntas. sol no.'),
    Q.mc('cual-trabada', '¿Qué palabra empieza con sílaba trabada?', 'brazo',
      [['brazo', 'brazo'], ['mesa', 'mesa'], ['casa', 'casa'], ['gato', 'gato']],
      'bra-zo: b y r van juntas.'),
    Q.spell(Q.mc('grillo', '¿Qué sílaba falta? ___llo (el insecto que canta de noche)', 'gri',
      [['gri', 'gri'], ['cri', 'cri'], ['fri', 'fri'], ['bri', 'bri']], 'grillo, de la familia gr.'),
      'Es el insecto que canta de noche. ' + SILABA),
    Q.spell(Q.mc('fresa', '¿Qué sílaba falta? ___sa (una fruta roja)', 'fre',
      [['fre', 'fre'], ['bre', 'bre'], ['cre', 'cre'], ['gre', 'gre']], 'fresa, de la familia fr.'),
      'Es una fruta roja. ' + SILABA),
    Q.spell(Q.mc('flecha', '¿Qué sílaba falta? ___cha (señala el camino)', 'fle',
      [['fle', 'fle'], ['ble', 'ble'], ['cle', 'cle'], ['fre', 'fre']], 'flecha, de la familia fl.'),
      'Señala el camino. ' + SILABA),
    Q.spell(Q.mc('piedra', '¿Qué sílaba falta? pie___ (es dura)', 'dra',
      [['dra', 'dra'], ['bra', 'bra'], ['gra', 'gra'], ['cra', 'cra']], 'piedra, de la familia dr.'),
      'Es dura. ' + SILABA),
    Q.spell(Q.mc('crema', '¿Qué sílaba falta? ___ma (para la piel)', 'cre',
      [['cre', 'cre'], ['gre', 'gre'], ['fre', 'fre'], ['bre', 'bre']], 'crema, de la familia cr.'),
      'Es para la piel. ' + SILABA),
    Q.spell(Q.mc('clavo', '¿Qué sílaba falta? ___vo (se usa con martillo)', 'cla',
      [['cla', 'cla'], ['bla', 'bla'], ['fla', 'fla'], ['gra', 'gra']], 'clavo, de la familia cl.'),
      'Se usa con martillo. ' + SILABA),
    Q.spell(Q.mc('blusa', '¿Qué sílaba falta? ___sa (es ropa)', 'blu',
      [['blu', 'blu'], ['bru', 'bru'], ['flu', 'flu'], ['clu', 'clu']], 'blusa, de la familia bl.'),
      'Es ropa. ' + SILABA),
    Q.spell(Q.mc('dragon', '¿Qué sílaba falta? ___gón (animal de los cuentos)', 'dra',
      [['dra', 'dra'], ['gra', 'gra'], ['bra', 'bra'], ['fra', 'fra']], 'dragón, de la familia dr.'),
      'Es un animal de los cuentos. ' + SILABA),
    Q.spell(Q.mc('libro', '¿Qué sílaba falta? li___ (para leer)', 'bro',
      [['bro', 'bro'], ['blo', 'blo'], ['dro', 'dro'], ['gro', 'gro']], 'libro, de la familia br.'),
      'Es para leer. ' + SILABA),
    Q.spell(Q.mc('bicicleta', '¿Qué sílaba falta? bici___ta (tiene dos ruedas)', 'cle',
      [['cle', 'cle'], ['ble', 'ble'], ['fle', 'fle'], ['cre', 'cre']], 'bicicleta, de la familia cl.'),
      'Tiene dos ruedas. ' + SILABA),
    Q.mc('familia-flor', '¿De qué familia es flor?', 'fl',
      [['fl', 'fl'], ['fr', 'fr'], ['bl', 'bl'], ['cl', 'cl']],
      'flor empieza con fl.'),
    Q.mc('familia-grua', '¿De qué familia es grúa?', 'gr',
      [['gr', 'gr'], ['cr', 'cr'], ['dr', 'dr'], ['br', 'br']],
      'grúa empieza con gr.')
  ],
  sort: [
    { id: 'r-o-l', title: '¿Qué letra falta: r o l?', emoji: '🔗', spell: LETRA, groups: [['r', 'Va con r'], ['l', 'Va con l']], items: [
      ['brazo', 'b_azo', 'r', 'Familia br.', 'brazo'], ['crema', 'c_ema', 'r', 'Familia cr.', 'crema'], ['dragon', 'd_agón', 'r', 'Familia dr.', 'dragón'],
      ['fresa', 'f_esa', 'r', 'Familia fr.', 'fresa'], ['grillo', 'g_illo', 'r', 'Familia gr.', 'grillo'], ['cabra', 'cab_a', 'r', 'Familia br.', 'cabra'],
      ['piedra', 'pied_a', 'r', 'Familia dr.', 'piedra'],
      ['blusa', 'b_usa', 'l', 'Familia bl.', 'blusa'], ['clavo', 'c_avo', 'l', 'Familia cl.', 'clavo'], ['flor', 'f_or', 'l', 'Familia fl.', 'flor'],
      ['flauta', 'f_auta', 'l', 'Familia fl.', 'flauta'], ['chicle', 'chic_e', 'l', 'Familia cl.', 'chicle'], ['cable', 'cab_e', 'l', 'Familia bl.', 'cable']
    ] }
  ]
};

Q.subs(trabadas, [
  ['que-son', '¿Qué es una sílaba trabada?', ['que-es', 'segunda', 'sol', 'cual-trabada'], 'trabadas-que-son'],
  ['familias', 'Las familias br, bl, cr, cl, dr, fr, fl, gr', ['grillo', 'fresa', 'flecha', 'piedra', 'crema', 'clavo', 'blusa', 'dragon', 'libro', 'bicicleta', 'familia-flor', 'familia-grua'], 'trabadas-familias']
], { 'r-o-l': 'familias' });

Q.terms(trabadas, [
  ['trabada', 'Sílaba trabada', 'Sílaba con dos consonantes juntas; la segunda es r o l: bra, flo.', ['que-es', 'segunda', 'cual-trabada']],
  ['familia', 'Familia de sílabas', 'Sílabas que empiezan igual: bra, bre, bri, bro, bru.', ['familia-flor', 'familia-grua']],
  ['con-r', 'Familias con r', 'br, cr, dr, fr y gr: brazo, crema, fresa.', ['fresa', 'crema', 'dragon', 'grillo', 'piedra', 'libro']],
  ['con-l', 'Familias con l', 'bl, cl y fl: blusa, clavo, flor.', ['blusa', 'clavo', 'flecha', 'bicicleta']]
]);
