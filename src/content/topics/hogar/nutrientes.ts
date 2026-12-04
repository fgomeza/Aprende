import { Q } from '../../q';
import type { Choice, Topic } from '../../types';

// El ácido fólico y la fibra (contenido/hogar.html#u3). See docs/hogar-notas.md › Correcciones:
// no pan integral as a distractor for ácido fólico; no "which fruit has more"; the water has no fibra;
// only anemia ↔ ácido fólico and estreñimiento ↔ fibra are stated as causes.
const PROBLEMA: Choice[] = [['anemia', 'Anemia'], ['estrenimiento', 'Estreñimiento'], ['insomnio', 'Insomnio']];
const PROBLEMAS: Choice[] = [['anemia', 'Anemia'], ['estrenimiento', 'Estreñimiento'], ['obesidad', 'Obesidad'],
  ['insomnio', 'Insomnio'], ['depresion', 'Depresión']];

export const nutrientes: Topic = {
  id: 'nutrientes', title: 'El ácido fólico y la fibra', emoji: '🥦', source: 'u3',
  lessons: [
    { sub: 'folico', emoji: '🥦', title: '¿Qué es el ácido fólico?', lines: ['El ácido fólico es una vitamina.', 'También se llama vitamina B9.'] },
    { sub: 'folico', emoji: '🩸', title: 'Nos ayuda a…', lines: ['Evitar la anemia, porque ayuda a formar la sangre.', 'Mantener la piel sana.'] },
    { sub: 'folico', emoji: '👨‍👩‍👧', title: '¿Quién lo necesita?', lines: ['Lo necesitan todas las personas: hombres y mujeres, niños y niñas.'] },
    { sub: 'folico', emoji: '📌', title: 'Recuerda', lines: ['Ácido fólico es la vitamina B9.', 'Ayuda a evitar la anemia.'] },
    { sub: 'folico-alimentos', emoji: '🥬', title: 'Alimentos con ácido fólico', lines: [],
      table: { head: ['Grupo', 'Alimentos'], rows: [
        ['Vegetales de hojas verdes', 'lechuga, brócoli, espinacas, perejil'],
        ['Algunas frutas', 'naranja, melón, banano, pera'],
        ['Otros', 'maní y otras semillas, hígado, leguminosas (frijoles, lentejas, garbanzos, arvejas)']] } },
    { sub: 'folico-alimentos', emoji: '🍕', title: 'No son buenas fuentes', lines: ['Las comidas como la pizza o el refresco gaseoso no son buenas fuentes de ácido fólico.'] },
    { sub: 'folico-alimentos', emoji: '📌', title: 'Truco', lines: ['Piensa en verde: las hojas verdes, como la espinaca y el brócoli, tienen mucho ácido fólico.'] },
    { sub: 'fibra', emoji: '🌾', title: '¿Qué es la fibra?', lines: ['La fibra es un nutriente que está en las plantas: frutas, verduras, granos y semillas.'] },
    { sub: 'fibra', emoji: '💪', title: 'La fibra nos ayuda', lines: ['Ayuda a hacer bien la digestión e ir al baño sin problema.', 'Mantiene el cuerpo sano.', 'Ayuda a prevenir enfermedades como la diabetes tipo 2 y algunos tipos de cáncer.'] },
    { sub: 'fibra', emoji: '📌', title: 'Recuerda', lines: ['La fibra viene de las plantas.', 'Ayuda a la digestión.'] },
    { sub: 'fibra-alimentos', emoji: '🥜', title: 'Alimentos con fibra', lines: [],
      table: { head: ['Alimento', 'Dato'], rows: [
        ['Frutos secos', 'maní, almendras y nueces'],
        ['Guineo', 'ayuda contra el estreñimiento'],
        ['Pera', 'comida con cáscara'],
        ['Avena', 'ayuda a la digestión'],
        ['Pan integral', 'tiene más fibra que el pan blanco'],
        ['Arroz integral', 'tiene más fibra que el arroz blanco'],
        ['Brócoli', 'verdura con fibra'],
        ['Aguacate', 'fruta con fibra']] } },
    { sub: 'fibra-alimentos', emoji: '💧', title: 'El agua', lines: ['El agua no tiene fibra, pero la necesitamos para que la fibra haga bien su trabajo.', 'Toma agua todos los días: unos 8 vasos.'] },
    { sub: 'problemas', emoji: '🩺', title: 'Problemas de salud', lines: ['Cuando no comemos bien, nos pueden dar algunos problemas de salud. En clase vimos estos:'],
      table: { head: ['Problema', '¿Qué es?', 'Señales (síntomas)', '¿Qué ayuda?'], rows: [
        ['Anemia', 'La sangre no lleva bien el oxígeno al cuerpo.', 'cansancio, piel pálida', 'alimentos con ácido fólico y hierro'],
        ['Estreñimiento', 'Cuesta ir al baño a hacer pupú.', 'dolor de panza, pupú dura', 'alimentos con fibra y tomar agua'],
        ['Obesidad', 'El cuerpo tiene demasiada grasa.', 'cansancio al correr, peso muy alto', 'comer frutas, verduras y fibra; moverse y jugar'],
        ['Insomnio', 'Cuesta dormir de noche.', 'no poder dormirse, sueño de día', 'horario para dormir, cenar liviano'],
        ['Depresión', 'Una tristeza que dura mucho tiempo.', 'tristeza, ganas de no hacer nada', 'hablar con un adulto de confianza, comer sano, hacer ejercicio']] } },
    { sub: 'problemas', emoji: '📌', title: 'Recuerda', lines: ['Sin ácido fólico nos puede dar anemia.', 'Sin fibra nos puede dar estreñimiento.'] }
  ],
  quiz: [
    // ¿Qué es el ácido fólico?
    Q.recall(Q.mc('otro-nombre', '¿Con qué otro nombre se llama el ácido fólico?', 'b9',
      [['b9', 'Vitamina B9'], ['c', 'Vitamina C'], ['calcio', 'Calcio'], ['fibra', 'Fibra']],
      'El ácido fólico es la vitamina B9.'), 'Vitamina B9.'),
    Q.mc('evita', '¿Qué problema de salud ayuda a evitar el ácido fólico?', 'anemia',
      [['anemia', 'La anemia'], ['tos', 'La tos'], ['gripe', 'La gripe'], ['caries', 'Las caries']],
      'Ayuda a formar la sangre y a evitar la anemia.'),
    Q.mc('vitamina-anemia', '¿Qué vitamina ayuda a evitar la anemia?', 'folico',
      [['folico', 'El ácido fólico'], ['c', 'La vitamina C'], ['fibra', 'La fibra'], ['azucar', 'El azúcar']],
      'El ácido fólico, la vitamina B9.'),
    Q.mc('piel', 'Además de la sangre, ¿qué mantiene sano el ácido fólico?', 'piel',
      [['piel', 'La piel'], ['pelo', 'El pelo'], ['dientes', 'Los dientes'], ['unas', 'Las uñas']],
      'Mantiene la piel sana.'),
    Q.vf('todos', [['El ácido fólico lo necesitan hombres y mujeres, niños y niñas.', true],
      ['El ácido fólico solo lo necesitan los adultos.', false]], 'Lo necesitan todas las personas.'),
    // Alimentos con ácido fólico
    Q.mc('fuente', '¿Cuál alimento tiene ácido fólico?', 'espinacas',
      [['espinacas', 'Las espinacas'], ['pizza', 'La pizza'], ['refresco', 'El refresco gaseoso'], ['agua', 'El agua']],
      'Las hojas verdes, como la espinaca, tienen mucho ácido fólico.'),
    Q.mc('verde', 'Truco: ¿qué alimentos tienen mucho ácido fólico?', 'hojas',
      [['hojas', 'Las hojas verdes'], ['dulces', 'Los dulces'], ['refrescos', 'Los refrescos'], ['pizza', 'La pizza']],
      'Piensa en verde: las hojas verdes.'),
    Q.vf('no-fuente', [['La pizza no es una buena fuente de ácido fólico.', true],
      ['El refresco gaseoso es una buena fuente de ácido fólico.', false]], 'Las hojas verdes sí son buenas fuentes.'),
    Q.mc('leguminosas', '¿Qué leguminosa tiene ácido fólico?', 'lentejas',
      [['lentejas', 'Las lentejas'], ['pizza', 'La pizza'], ['refresco', 'El refresco'], ['confites', 'Los confites']],
      'Las leguminosas: frijoles, lentejas, garbanzos y arvejas.'),
    // ¿Qué es la fibra?
    Q.mc('sirve', '¿Para qué nos sirve la fibra?', 'digestion',
      [['digestion', 'Para la digestión'], ['ver', 'Para ver mejor'], ['pelo', 'Para crecer el pelo'], ['dormir', 'Para dormir más']],
      'Ayuda a hacer bien la digestión e ir al baño.'),
    Q.vf('plantas', [['La fibra viene de las plantas.', true], ['La fibra viene del refresco gaseoso.', false]],
      'Está en frutas, verduras, granos y semillas.'),
    Q.mc('es', '¿Qué es la fibra?', 'nutriente',
      [['nutriente', 'Un nutriente de las plantas'], ['bebida', 'Una bebida con azúcar'], ['vitamina', 'Una vitamina de la carne'], ['dulce', 'Un dulce de la tienda']],
      'La fibra es un nutriente que está en las plantas.'),
    Q.vf('previene', [['La fibra ayuda a prevenir la diabetes tipo 2.', true], ['La fibra causa enfermedades.', false]],
      'Mantiene el cuerpo sano.'),
    // Alimentos con fibra
    Q.mc('con-fibra', '¿Cuál alimento tiene fibra?', 'integral',
      [['integral', 'El pan integral'], ['pizza', 'La pizza'], ['refresco', 'El refresco gaseoso'], ['helado', 'El helado']],
      'El pan integral tiene más fibra que el pan blanco.'),
    Q.vf('agua', [['El agua no tiene fibra, pero ayuda a la fibra.', true], ['El agua es un alimento con mucha fibra.', false]],
      'Necesitamos agua para que la fibra haga bien su trabajo.'),
    Q.mc('vasos', '¿Cuánta agua tomamos cada día?', '8',
      [['8', 'Unos 8 vasos'], ['1', 'Solo 1 vaso'], ['20', 'Unos 20 vasos'], ['0', 'Ningún vaso']],
      'Unos 8 vasos de agua al día.'),
    Q.mc('pera', '¿Cómo comemos la pera para tener más fibra?', 'cascara',
      [['cascara', 'Con cáscara'], ['jugo', 'En jugo'], ['frita', 'Frita'], ['dulce', 'En dulce']],
      'La pera se come con cáscara.'),
    Q.mc('arroz', '¿Cuál tiene más fibra?', 'integral',
      [['integral', 'El arroz integral'], ['blanco', 'El arroz blanco'], ['pan', 'El pan blanco'], ['galleta', 'La galleta dulce']],
      'El arroz integral tiene más fibra que el blanco.'),
    // Problemas de salud
    Q.cat('falta-fibra', 'Por falta de fibra y agua nos puede dar…', 'estrenimiento', PROBLEMA, 'La fibra y el agua ayudan a ir al baño.'),
    Q.cat('falta-folico', 'Por falta de ácido fólico nos puede dar…', 'anemia', PROBLEMA, 'El ácido fólico ayuda a formar la sangre.'),
    Q.mc('insomnio', 'Cuando cuesta dormir de noche se llama…', 'insomnio', PROBLEMAS, 'El insomnio es cuando cuesta dormir.'),
    Q.mc('palida', 'Cansancio y piel pálida pueden ser síntomas de…', 'anemia', PROBLEMAS, 'Son señales de anemia.'),
    Q.mc('depresion', 'Una tristeza que dura mucho tiempo se llama…', 'depresion', PROBLEMAS, 'Es la depresión.'),
    Q.mc('obesidad', 'Cuando el cuerpo tiene demasiada grasa se llama…', 'obesidad', PROBLEMAS, 'Es la obesidad.'),
    Q.mc('estrenimiento', 'Cuando cuesta ir al baño a hacer pupú se llama…', 'estrenimiento', PROBLEMAS, 'Es el estreñimiento.'),
    Q.mc('sintoma', '¿Qué es un síntoma?', 'senal',
      [['senal', 'Una señal de que algo anda mal'], ['fibra', 'Un alimento con mucha fibra'], ['vitamina', 'Una vitamina para la sangre'], ['trabajo', 'Un trabajo de la comunidad']],
      'Un síntoma es una señal de que algo anda mal en el cuerpo.'),
    Q.vf('adulto', [['Si estoy triste mucho tiempo, hablo con un adulto de confianza.', true],
      ['Si estoy triste mucho tiempo, no se lo cuento a nadie.', false]], 'Hablar con un adulto de confianza ayuda.'),
    Q.mc('obesidad-ayuda', '¿Qué ayuda contra la obesidad?', 'mover',
      [['mover', 'Comer frutas y moverse'], ['sentado', 'Estar sentado todo el día'], ['dulces', 'Comer muchos dulces'], ['refresco', 'Tomar refresco gaseoso']],
      'Comer frutas, verduras y fibra; moverse y jugar.')
  ],
  sort: [
    { id: 'folico', title: '¿Buena fuente de ácido fólico?', emoji: '🥬',
      groups: [['si', 'Buena fuente'], ['no', 'No es buena fuente']],
      items: [['lechuga', 'La lechuga', 'si'], ['brocoli', 'El brócoli', 'si'], ['espinacas', 'Las espinacas', 'si'],
        ['perejil', 'El perejil', 'si'], ['frijoles', 'Los frijoles', 'si'], ['lentejas', 'Las lentejas', 'si'],
        ['higado', 'El hígado', 'si'], ['pizza', 'La pizza', 'no'], ['refresco', 'El refresco gaseoso', 'no']] },
    { id: 'fibra', title: '¿Tiene fibra?', emoji: '🥜',
      groups: [['si', 'Tiene fibra'], ['no', 'No tiene fibra']],
      items: [['mani', 'El maní', 'si'], ['nueces', 'Las nueces', 'si'], ['guineo', 'El guineo', 'si'], ['pera', 'La pera con cáscara', 'si'],
        ['avena', 'La avena', 'si'], ['pan', 'El pan integral', 'si'], ['arroz', 'El arroz integral', 'si'],
        ['aguacate', 'El aguacate', 'si'], ['agua', 'El agua', 'no', 'El agua no tiene fibra, pero ayuda a la fibra.'],
        ['refresco', 'El refresco gaseoso', 'no']] },
    { id: 'problemas', title: '¿Qué problema es?', emoji: '🩺',
      groups: [['anemia', 'Anemia'], ['estrenimiento', 'Estreñimiento'], ['insomnio', 'Insomnio'], ['depresion', 'Depresión']],
      items: [['palida', 'Piel pálida y cansancio', 'anemia'], ['oxigeno', 'La sangre no lleva bien el oxígeno', 'anemia'],
        ['panza', 'Dolor de panza y pupú dura', 'estrenimiento'], ['bano', 'Cuesta ir al baño', 'estrenimiento'],
        ['dormir', 'No poder dormirse de noche', 'insomnio'], ['sueno', 'Sueño de día', 'insomnio'],
        ['triste', 'Tristeza que dura mucho tiempo', 'depresion'], ['nada', 'Ganas de no hacer nada', 'depresion']] }
  ]
};
Q.subs(nutrientes, [
  ['folico', '¿Qué es el ácido fólico?', ['otro-nombre', 'evita', 'vitamina-anemia', 'piel', 'todos'], 'folico-que-es'],
  ['folico-alimentos', 'Alimentos con ácido fólico', ['fuente', 'verde', 'no-fuente', 'leguminosas'], 'folico-alimentos'],
  ['fibra', '¿Qué es la fibra?', ['sirve', 'plantas', 'es', 'previene'], 'fibra-que-es'],
  ['fibra-alimentos', 'Alimentos con fibra', ['con-fibra', 'agua', 'vasos', 'pera', 'arroz'], 'fibra-alimentos'],
  ['problemas', 'Problemas de salud y cómo prevenirlos', ['falta-fibra', 'falta-folico', 'insomnio', 'palida', 'depresion',
    'obesidad', 'estrenimiento', 'sintoma', 'adulto', 'obesidad-ayuda'], 'salud-problemas']
], { folico: 'folico-alimentos', fibra: 'fibra-alimentos', problemas: 'problemas' });
Q.terms(nutrientes, [
  ['folico', 'Ácido fólico', 'Vitamina B9. Ayuda a evitar la anemia.', ['otro-nombre', 'evita', 'vitamina-anemia']],
  ['vitamina', 'Vitamina', 'Sustancia de los alimentos que el cuerpo necesita para estar sano.', ['otro-nombre', 'vitamina-anemia']],
  ['fibra', 'Fibra', 'Nutriente de las plantas que ayuda a la digestión.', ['sirve', 'es']],
  ['nutriente', 'Nutriente', 'Lo que nos dan los alimentos para crecer y estar sanos.', ['es']],
  ['integral', 'Integral', 'Pan o arroz hecho con el grano entero; tiene más fibra.', ['con-fibra', 'arroz']],
  ['anemia', 'Anemia', 'La sangre no lleva bien el oxígeno; da cansancio y palidez.', ['falta-folico', 'palida']],
  ['estrenimiento', 'Estreñimiento', 'Cuando cuesta ir al baño a hacer pupú.', ['falta-fibra', 'estrenimiento']],
  ['obesidad', 'Obesidad', 'Cuando el cuerpo tiene demasiada grasa.', ['obesidad', 'obesidad-ayuda']],
  ['insomnio', 'Insomnio', 'Cuando cuesta dormir de noche.', ['insomnio']],
  ['depresion', 'Depresión', 'Una tristeza que dura mucho tiempo.', ['depresion', 'adulto']],
  ['sintoma', 'Síntoma', 'Una señal de que algo anda mal en el cuerpo.', ['sintoma', 'palida']]
]);
