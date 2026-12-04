import { Q } from '../../q';
import type { Choice, Topic } from '../../types';

// Las características de los alimentos (contenido/hogar.html#u1).
const CARAC: Choice[] = [['color', 'El color'], ['tamano', 'El tamaño'], ['sabor', 'El sabor']];
const SABOR: Choice[] = [['amargo', 'Amargo'], ['dulce', 'Dulce'], ['salado', 'Salado'], ['acido', 'Ácido']];
const TAMANO: Choice[] = [['grande', 'Grande'], ['mediano', 'Mediano'], ['pequeno', 'Pequeño']];
const CLOSED = { sabor: SABOR, tamano: TAMANO };

export const caracteristicas: Topic = {
  id: 'caracteristicas', title: 'Las características de los alimentos', emoji: '🍋', source: 'u1',
  lessons: [
    { sub: 'que-son', emoji: '🍎', title: '¿Qué son las características?', lines: ['Las características nos dicen cómo es un alimento.', 'Con ellas podemos reconocerlo y saber si está bueno para comer.'] },
    { sub: 'que-son', emoji: '🎨', title: 'Tres características', lines: ['En clase aprendimos tres características:', 'El color: rojo, amarillo, verde, morado…', 'El tamaño: grande, mediano o pequeño.', 'El sabor: amargo, dulce, salado o ácido.'] },
    { sub: 'que-son', emoji: '✋', title: 'La textura y el olor', lines: ['También podemos fijarnos en la textura (cómo se siente al tocarlo) y en el olor.'] },
    { sub: 'que-son', emoji: '📌', title: 'Recuerda', lines: ['Las tres características de los alimentos: color, tamaño y sabor.'] },
    { sub: 'color', emoji: '🎨', title: 'El color', lines: ['Los alimentos tienen muchos colores. Podemos agruparlos por su color.'],
      table: { head: ['Color', 'Alimentos'], rows: [
        ['Amarillos', 'banano, piña, mango, mantequilla'],
        ['Anaranjados', 'zanahoria, naranja, papaya'],
        ['Rojos', 'sandía (por dentro), manzana, fresa, tomate'],
        ['Verdes', 'aguacate, limón, brócoli, lechuga, pepino'],
        ['Morados', 'uva, remolacha'],
        ['Café', 'café, chocolate, pan']] } },
    { sub: 'color', emoji: '🥪', title: 'Varios colores', lines: ['Algunos alimentos tienen varios colores.', 'Un sándwich puede tener pan café, tomate rojo y lechuga verde.'] },
    { sub: 'tamano', emoji: '📏', title: 'El tamaño', lines: ['El tamaño dice qué tan grande es un alimento. Hay tres tamaños:', 'Grande: la sandía, la piña, el melón.', 'Mediano: el banano, la manzana, el mango.', 'Pequeño: la uva, la cereza, la fresa, el maní.'] },
    { sub: 'tamano', emoji: '📌', title: 'Recuerda', lines: ['Del más grande al más pequeño: grande, mediano, pequeño.'] },
    { sub: 'sabor', emoji: '👅', title: 'El sabor', lines: ['El sabor es lo que sentimos con la lengua al comer. Aprendimos cuatro sabores:'],
      table: { head: ['Sabor', 'Cómo es', 'Ejemplos'], rows: [
        ['Amargo', 'Fuerte; a veces no nos gusta al principio.', 'café negro, chocolate amargo'],
        ['Dulce', 'Como el azúcar.', 'helado, banano, mango, sandía, uva, queque'],
        ['Salado', 'Como la sal.', 'papas fritas, palomitas, sándwich, pizza'],
        ['Ácido', 'Nos hace arrugar la cara.', 'limón, naranja agria, piña verde']] } },
    { sub: 'sabor', emoji: '📌', title: 'Recuerda', lines: ['Los cuatro sabores: amargo, dulce, salado y ácido.', 'El limón es ácido.'] },
    { sub: 'describir', emoji: '📋', title: 'Cómo describir un alimento', lines: ['Para describir un alimento, decimos su color, su sabor y su tamaño. Así lo hicimos en clase:'],
      table: { head: ['Alimento', 'Color', 'Sabor', 'Tamaño'], rows: [
        ['Café', 'café', 'amargo', 'mediano'],
        ['Limón', 'verde o amarillo', 'ácido', 'pequeño'],
        ['Helado', 'rosado, café y amarillo', 'dulce', 'mediano'],
        ['Sándwich', 'café, rojo y verde', 'salado', 'mediano'],
        ['Sandía', 'verde por fuera, roja por dentro', 'dulce', 'grande'],
        ['Uva', 'morada o verde', 'dulce', 'pequeño'],
        ['Banano', 'amarillo', 'dulce', 'mediano']] } },
    { sub: 'describir', emoji: '🔍', title: '¿De qué habla?', lines: ['“Uva morada” habla del color.', '“Sandía grande” habla del tamaño.', '“Limón ácido” habla del sabor.'] },
    { sub: 'buen-estado', emoji: '🍎', title: 'Un alimento en buen estado', lines: ['Un alimento en buen estado está fresco y se puede comer. Mira la manzana:', 'Color: roja, verde o amarilla, según la variedad. Brillante y parejo.'] },
    { sub: 'buen-estado', emoji: '✋', title: 'Textura y sabor de la manzana', lines: ['Textura: la cáscara es lisa y firme. Por dentro es crujiente y jugosa, no blanda.', 'Sabor: dulce y un poquito ácido. Es refrescante.'] },
    { sub: 'buen-estado', emoji: '🌡️', title: 'Dónde guardarla', lines: ['En un lugar fresco, mejor en el refrigerador, entre 0 °C y 4 °C.', 'Así dura fresca más tiempo.'] },
    { sub: 'danado', emoji: '🍐', title: 'Un alimento dañado', lines: ['Un alimento dañado ya no se debe comer, porque nos puede enfermar. Mira la pera dañada:', 'Color: cambia de verde o amarillo a café oscuro o negro en algunas partes.'] },
    { sub: 'danado', emoji: '🦠', title: 'Textura, moho y olor', lines: ['Textura: la cáscara se ve arrugada, blanda y con partes hundidas.', 'Moho: puede tener manchas de moho blanco, verde o gris, como algodoncito.', 'Mal olor: huele feo, como a fermentado.'] },
    { sub: 'danado', emoji: '🔍', title: '¿En buen estado o dañado?', lines: [],
      table: { head: ['Me fijo en…', 'En buen estado', 'Dañado'], rows: [
        ['Color', 'brillante y parejo', 'manchas café oscuro o negras'],
        ['Textura', 'lisa y firme', 'arrugada, blanda, hundida'],
        ['Moho', 'no tiene', 'manchas blancas, verdes o grises'],
        ['Olor', 'huele rico o no huele', 'huele feo, a fermentado']] } },
    { sub: 'danado', emoji: '📌', title: 'Recuerda', lines: ['Si un alimento tiene moho o huele mal, no se come. Avísale a un adulto.'] }
  ],
  quiz: [
    // ¿Qué son las características?
    Q.recall(Q.mc('tres', '¿Cuáles son las tres características de los alimentos?', 'cts',
      [['cts', 'Color, tamaño y sabor'], ['pmt', 'Precio, marca y tienda'], ['ndp', 'Nombre, dueño y precio'], ['tcb', 'Tienda, caja y bolsa']],
      'Las tres características: color, tamaño y sabor.'), 'Color, tamaño y sabor.'),
    Q.mc('una', '¿Cuál de estas es una característica de los alimentos?', 'sabor',
      [['sabor', 'El sabor'], ['precio', 'El precio'], ['marca', 'La marca'], ['tienda', 'La tienda']],
      'Las características son el color, el tamaño y el sabor.'),
    Q.mc('textura', 'Cómo se siente un alimento al tocarlo es su…', 'textura',
      [['textura', 'Textura'], ['sabor', 'Sabor'], ['color', 'Color'], ['tamano', 'Tamaño']],
      'La textura es cómo se siente al tocarlo.'),
    Q.vf('para-que', [['Las características nos ayudan a saber si un alimento está bueno.', true],
      ['Las características no nos dicen nada de un alimento.', false]], 'Nos dicen cómo es un alimento.'),
    // El color
    Q.mc('morado', '¿Qué alimento es de color morado?', 'uva',
      [['uva', 'La uva'], ['banano', 'El banano'], ['naranja', 'La naranja'], ['limon', 'El limón']],
      'La uva y la remolacha son moradas.'),
    Q.mc('amarillo', '¿Qué alimento es de color amarillo?', 'banano',
      [['banano', 'El banano'], ['uva', 'La uva'], ['lechuga', 'La lechuga'], ['fresa', 'La fresa']],
      'El banano, la piña y el mango son amarillos.'),
    Q.mc('verde', '¿Qué alimento es de color verde?', 'brocoli',
      [['brocoli', 'El brócoli'], ['tomate', 'El tomate'], ['zanahoria', 'La zanahoria'], ['papaya', 'La papaya']],
      'El brócoli, la lechuga y el pepino son verdes.'),
    Q.vf('varios', [['Algunos alimentos tienen varios colores.', true], ['Cada alimento tiene un solo color.', false]],
      'Un sándwich puede tener pan café, tomate rojo y lechuga verde.'),
    // El tamaño
    Q.mc('grande', '¿Cuál alimento es grande?', 'sandia',
      [['sandia', 'La sandía'], ['uva', 'La uva'], ['cereza', 'La cereza'], ['mani', 'El maní']],
      'La sandía es grande; la uva es pequeña.'),
    Q.cat('fresa-tamano', 'La fresa es de tamaño…', 'pequeno', TAMANO, 'La uva, la cereza y la fresa son pequeñas.'),
    Q.vf('tamano-es', [['El tamaño dice qué tan grande es un alimento.', true], ['El tamaño dice a qué sabe un alimento.', false]],
      'Grande, mediano o pequeño.'),
    // El sabor
    Q.vf('sabor-es', [['El sabor es lo que sentimos con la lengua.', true], ['El sabor es lo que vemos con los ojos.', false]],
      'Lo sentimos con la lengua al comer.'),
    Q.cat('papas', 'Las papas fritas tienen sabor…', 'salado', SABOR, 'Son saladas, como la sal.'),
    Q.cat('chocolate', 'El chocolate amargo tiene sabor…', 'amargo', SABOR, 'Es amargo, como el café negro.'),
    Q.mc('dulce', 'Patricia pidió una fruta dulce. ¿Cuál le damos?', 'banano',
      [['banano', 'Un banano'], ['limon', 'Un limón'], ['papa', 'Una papa'], ['chile', 'Un chile']],
      'El banano es dulce; el limón es ácido.'),
    Q.mc('acida', 'Patricia pidió una fruta ácida. ¿Cuál le damos?', 'limon',
      [['limon', 'Un limón'], ['sandia', 'Una sandía'], ['uva', 'Una uva'], ['banano', 'Un banano']],
      'El limón es ácido; nos hace arrugar la cara.'),
    // Cómo describir un alimento: ¿de qué habla? y las fichas del cuadro de clase.
    Q.cat('uva-morada', '“Uva morada” habla del…', 'color', CARAC, '“Morada” es un color.'),
    Q.cat('banano-mediano', '“Banano mediano” habla del…', 'tamano', CARAC, '“Mediano” es un tamaño.'),
    Q.cat('limon-acido', '“Limón ácido” habla del…', 'sabor', CARAC, '“Ácido” es un sabor.'),
    Q.cat('sandia-grande', '“Sandía grande” habla del…', 'tamano', CARAC, '“Grande” es un tamaño.'),
    Q.cat('mango-dulce', '“Mango dulce” habla del…', 'sabor', CARAC, '“Dulce” es un sabor.'),
    ...Q.ficha('limon', 'Limón', 'el limón', {
      color: ['va', [['va', 'Verde o amarillo'], ['mr', 'Morado o rojo'], ['cn', 'Café o negro']]],
      sabor: ['acido', 'El limón es ácido.'], tamano: ['pequeno', 'El limón es pequeño.'] }, CLOSED),
    ...Q.ficha('cafe', 'Café', 'el café', {
      color: ['cafe', [['cafe', 'Café'], ['verde', 'Verde'], ['rojo', 'Rojo']]],
      sabor: ['amargo', 'El café es amargo.'], tamano: ['mediano', 'El café es mediano.'] }, CLOSED),
    ...Q.ficha('helado', 'Helado', 'el helado', {
      color: ['rca', [['rca', 'Rosado, café y amarillo'], ['vng', 'Verde, negro y gris'], ['mga', 'Morado, gris y azul']]],
      sabor: ['dulce', 'El helado es dulce.'], tamano: ['mediano', 'Un helado es mediano.'] }, CLOSED),
    ...Q.ficha('sandwich', 'Sándwich', 'el sándwich', {
      color: ['crv', [['crv', 'Café, rojo y verde'], ['mga', 'Morado, gris y azul'], ['nbg', 'Negro, blanco y gris']]],
      sabor: ['salado', 'El sándwich es salado.'], tamano: ['mediano', 'Un sándwich es mediano.'] }, CLOSED),
    ...Q.ficha('sandia', 'Sandía', 'la sandía', {
      color: ['vr', [['vr', 'Verde por fuera, roja por dentro'], ['mv', 'Morada por fuera, verde por dentro'], ['cb', 'Café por fuera, blanca por dentro']]],
      sabor: ['dulce', 'La sandía es dulce.'], tamano: ['grande', 'La sandía es grande.'] }, CLOSED),
    ...Q.ficha('uva', 'Uva', 'la uva', {
      color: ['mv', [['mv', 'Morada o verde'], ['ac', 'Anaranjada o café'], ['ag', 'Azul o gris']]],
      sabor: ['dulce', 'La uva es dulce.'], tamano: ['pequeno', 'La uva es pequeña.'] }, CLOSED),
    ...Q.ficha('banano', 'Banano', 'el banano', {
      color: ['amarillo', [['amarillo', 'Amarillo'], ['morado', 'Morado'], ['azul', 'Azul']]],
      sabor: ['dulce', 'El banano es dulce.'], tamano: ['mediano', 'El banano es mediano.'] }, CLOSED),
    // Un alimento en buen estado
    Q.mc('manzana-dentro', '¿Cómo es por dentro una manzana en buen estado?', 'crujiente',
      [['crujiente', 'Crujiente y jugosa'], ['blanda', 'Blanda y café'], ['seca', 'Seca y negra'], ['moho', 'Con moho gris']],
      'Por dentro es crujiente y jugosa, no blanda.'),
    Q.vf('manzana-firme', [['Una manzana en buen estado tiene la cáscara lisa y firme.', true],
      ['Una manzana en buen estado tiene la cáscara arrugada.', false]], 'La cáscara es lisa y firme.'),
    Q.mc('manzana-guardar', '¿Dónde dura más fresca la manzana?', 'refri',
      [['refri', 'En el refrigerador'], ['sol', 'Al sol'], ['horno', 'En el horno'], ['carro', 'En el carro']],
      'En un lugar fresco, mejor en el refrigerador.'),
    // Un alimento dañado
    Q.mc('moho', 'Una pera con manchas blancas, como algodón, tiene…', 'moho',
      [['moho', 'Moho'], ['fibra', 'Fibra'], ['azucar', 'Azúcar'], ['cascara', 'Cáscara']],
      'El moho son manchas blancas, verdes o grises.'),
    Q.vf('no-comer', [['Si un alimento tiene moho, no se debe comer.', true], ['Un alimento con moho se puede comer.', false]],
      'Nos puede enfermar. Avísale a un adulto.'),
    Q.vf('mal-olor', [['Un alimento que huele feo está dañado.', true], ['Un alimento con mal olor está en buen estado.', false]],
      'Si huele mal, no se come.'),
    Q.mc('pera-olor', '¿Cómo huele una pera dañada?', 'fermentado',
      [['fermentado', 'A fermentado'], ['flores', 'A flores'], ['jabon', 'A jabón'], ['perfume', 'A perfume']],
      'Huele feo, como a fermentado.')
  ],
  sort: [
    { id: 'colores', title: '¿De qué color es?', emoji: '🎨',
      groups: [['amarillos', 'Amarillos'], ['anaranjados', 'Anaranjados'], ['rojos', 'Rojos'], ['verdes', 'Verdes']],
      items: [['banano', 'El banano', 'amarillos'], ['pina', 'La piña', 'amarillos'], ['mango', 'El mango', 'amarillos'],
        ['zanahoria', 'La zanahoria', 'anaranjados'], ['naranja', 'La naranja', 'anaranjados'], ['papaya', 'La papaya', 'anaranjados'],
        ['fresa', 'La fresa', 'rojos'], ['tomate', 'El tomate', 'rojos'], ['manzana', 'La manzana roja', 'rojos'],
        ['lechuga', 'La lechuga', 'verdes'], ['brocoli', 'El brócoli', 'verdes'], ['pepino', 'El pepino', 'verdes']] },
    { id: 'sabores', title: '¿Qué sabor tiene?', emoji: '👅',
      groups: [['dulce', 'Dulce'], ['salado', 'Salado'], ['acido', 'Ácido'], ['amargo', 'Amargo']],
      items: [['helado', 'El helado', 'dulce'], ['mango', 'El mango', 'dulce'], ['queque', 'El queque', 'dulce'],
        ['papas', 'Las papas fritas', 'salado'], ['palomitas', 'Las palomitas', 'salado'], ['pizza', 'La pizza', 'salado'],
        ['limon', 'El limón', 'acido'], ['naranja', 'La naranja agria', 'acido'], ['pina', 'La piña verde', 'acido'],
        ['cafe', 'El café negro', 'amargo'], ['chocolate', 'El chocolate amargo', 'amargo']] },
    { id: 'estado', title: '¿En buen estado o dañado?', emoji: '🍐',
      groups: [['bueno', 'En buen estado'], ['danado', 'Dañado']],
      items: [['lisa', 'La cáscara es lisa y firme', 'bueno'], ['brillante', 'El color es brillante y parejo', 'bueno'],
        ['crujiente', 'Por dentro es crujiente y jugosa', 'bueno'], ['huele-rico', 'Huele rico o no huele', 'bueno'],
        ['moho', 'Tiene moho blanco', 'danado'], ['fermentado', 'Huele a fermentado', 'danado'],
        ['arrugada', 'La cáscara está arrugada y blanda', 'danado'], ['manchas', 'Tiene manchas negras', 'danado'],
        ['hundida', 'Tiene partes hundidas', 'danado']] }
  ],
  order: [
    { id: 'tamano', title: 'Del más grande al más pequeño', emoji: '📏', steps: ['La sandía', 'El banano', 'La uva'] }
  ]
};
Q.subs(caracteristicas, [
  ['que-son', '¿Qué son las características?', ['tres', 'una', 'textura', 'para-que'], 'carac-que-son'],
  ['color', 'El color', ['morado', 'amarillo', 'verde', 'varios'], 'carac-color'],
  ['tamano', 'El tamaño', ['grande', 'fresa-tamano', 'tamano-es'], 'carac-tamano'],
  ['sabor', 'El sabor', ['sabor-es', 'papas', 'chocolate', 'dulce', 'acida'], 'carac-sabor'],
  ['describir', 'Cómo describir un alimento', ['uva-morada', 'banano-mediano', 'limon-acido', 'sandia-grande', 'mango-dulce',
    ...['limon', 'cafe', 'helado', 'sandwich', 'sandia', 'uva', 'banano'].flatMap((f) => [`${f}-color`, `${f}-sabor`, `${f}-tamano`])], 'carac-tabla'],
  ['buen-estado', 'Un alimento en buen estado', ['manzana-dentro', 'manzana-firme', 'manzana-guardar'], 'carac-buen-estado'],
  ['danado', 'Un alimento dañado', ['moho', 'no-comer', 'mal-olor', 'pera-olor'], 'carac-danado']
], { colores: 'color', sabores: 'sabor', estado: 'danado', tamano: 'tamano' });
Q.terms(caracteristicas, [
  ['caracteristicas', 'Características', 'Lo que nos dice cómo es un alimento: color, tamaño y sabor.', ['tres', 'una']],
  ['color', 'Color', 'Cómo se ve un alimento: rojo, amarillo, verde, morado.', ['morado', 'amarillo', 'uva-morada']],
  ['tamano', 'Tamaño', 'Qué tan grande es: grande, mediano o pequeño.', ['grande', 'banano-mediano', 'tamano-es']],
  ['sabor', 'Sabor', 'Lo que sentimos con la lengua: amargo, dulce, salado o ácido.', ['sabor-es', 'limon-acido']],
  ['acido', 'Ácido', 'Sabor como el del limón.', ['acida', 'limon-sabor']],
  ['amargo', 'Amargo', 'Sabor fuerte, como el del café negro.', ['chocolate', 'cafe-sabor']],
  ['textura', 'Textura', 'Cómo se siente al tocarlo: lisa, firme, blanda, arrugada.', ['textura', 'manzana-firme']],
  ['moho', 'Moho', 'Manchas blancas, verdes o grises en un alimento dañado.', ['moho', 'no-comer']]
]);
