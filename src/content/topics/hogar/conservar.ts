import { Q } from '../../q';
import type { Choice, Topic } from '../../types';

// Conservar y guardar los alimentos (contenido/hogar.html#u2).
const LUGAR: Choice[] = [['congelador', 'El congelador'], ['refrigerador', 'El refrigerador'], ['alacena', 'La alacena']];
// The fridge's zones, in place (hogar.html#conservar-refri). Ids are progress data: never rename.
const ZONAS: Choice[] = [
  ['congelador', 'Congelador'], ['superior', 'Estante superior'], ['central', 'Estante central'],
  ['inferior', 'Estante inferior y cajones'],
  ['puerta-arriba', 'Puerta, arriba'], ['puerta-medio', 'Puerta, en medio'], ['puerta-abajo', 'Puerta, abajo']
];

export const conservar: Topic = {
  id: 'conservar', title: 'Conservar y guardar los alimentos', emoji: '🧊', source: 'u2',
  lessons: [
    { sub: 'que-es', emoji: '🧊', title: '¿Qué es conservar los alimentos?', lines: ['Conservar los alimentos es cuidarlos y guardarlos bien para comerlos después.'] },
    { sub: 'que-es', emoji: '✅', title: 'Si los guardamos bien', lines: ['Duran más tiempo frescos.', 'No se contaminan con microbios ni suciedad.', 'No nos enferman.'] },
    { sub: 'que-es', emoji: '🏠', title: 'Tres lugares en la casa', lines: ['Cada alimento se guarda según sus características y su empaque.', 'Hay tres lugares en la casa: el congelador, el refrigerador y la alacena.'] },
    { sub: 'frio', emoji: '❄️', title: 'La refrigeración', lines: ['Refrigerar es guardar los alimentos a temperaturas bajas (con frío).', 'Con frío, los alimentos tardan más en dañarse.'] },
    { sub: 'frio', emoji: '🧊', title: 'El refrigerador y el congelador', lines: ['El refrigerador mantiene los alimentos fríos, entre 0 °C y 4 °C.', 'El congelador es más frío todavía: ahí los alimentos se congelan y duran mucho más tiempo.'] },
    { sub: 'frio', emoji: '📌', title: 'Recuerda', lines: ['El frío hace que los alimentos duren más.', 'Cierra bien la puerta del refrigerador para que no se escape el frío.'] },
    { sub: 'refri', emoji: '🧊', title: 'El refrigerador por dentro', lines: ['El refrigerador tiene partes. Cada alimento tiene su lugar.'],
      table: { head: ['Parte', 'Qué se guarda'], rows: [
        ['Congelador', 'Carnes, pollo y pescado, helados, hielo, verduras congeladas, pizza congelada.'],
        ['Estante superior', 'Alimentos listos para comer: yogur, gelatina, postres.'],
        ['Estante central', 'Lácteos (leche, queso), sobras y comida cocinada en recipientes tapados.'],
        ['Estante inferior y cajones', 'Frutas y verduras frescas: lechuga, zanahoria, brócoli, tomate, uvas, fresas.']] } },
    { sub: 'refri', emoji: '🚪', title: 'La puerta del refrigerador', lines: [],
      table: { head: ['Parte', 'Qué se guarda'], rows: [
        ['Puerta, arriba', 'Mantequilla, mermeladas y alimentos pequeños.'],
        ['Puerta, en medio', 'Salsas, condimentos y aderezos: salsa de tomate, mostaza.'],
        ['Puerta, abajo', 'Bebidas: leche, jugos y agua.']] } },
    { sub: 'refri', emoji: '📋', title: 'Cada cosa en su lugar', lines: [],
      table: { head: ['Si es…', 'Va en…'], rows: [
        ['helado, carne, pollo, pescado', 'el congelador'],
        ['listo para comer (yogur, gelatina)', 'el estante superior'],
        ['lácteos, sobras, comida cocinada', 'el estante central'],
        ['frutas y verduras frescas', 'el estante inferior o los cajones'],
        ['mantequilla, mermelada', 'la puerta, arriba'],
        ['salsas y aderezos', 'la puerta, en medio'],
        ['bebidas: leche, jugos, agua', 'la puerta, abajo']] } },
    { sub: 'refri', emoji: '📌', title: 'Recuerda', lines: ['Mantén tu refrigerador ordenado y limpio.', '¡Así los alimentos se conservan frescos y seguros!'] },
    { sub: 'alacena', emoji: '🗄️', title: 'La alacena', lines: ['La alacena es un mueble o estante de la cocina.', 'Ahí se guardan los alimentos que no necesitan frío.'] },
    { sub: 'alacena', emoji: '❄️', title: '¿Alacena o refrigerador?', lines: [],
      table: { head: ['Dónde', 'Alimentos'], rows: [
        ['Alacena (sin frío)', 'harina, arroz crudo, frijoles secos, azúcar, galletas, pastas sin cocinar, latas cerradas'],
        ['Refrigerador (con frío)', 'yogur, leche abierta, queso, carne, huevos, sobras de comida']] } },
    { sub: 'alacena', emoji: '📦', title: 'Guardar bien en la alacena', lines: ['Los alimentos van en su empaque cerrado o en recipientes con tapa.', 'La alacena debe estar limpia y seca, lejos de la humedad.', 'Revisa la fecha de vencimiento del empaque.'] },
    { sub: 'alacena', emoji: '📌', title: 'Recuerda', lines: ['La leche abierta va en el refrigerador.', 'La harina va en la alacena.'] },
    { sub: 'cocinar', emoji: '🍳', title: 'Alimentos que se comen solo cocinados', lines: ['Algunos alimentos no se comen crudos. Hay que cocinarlos bien antes de comerlos:', 'la carne, el pollo y el pescado; el huevo; los frijoles y el arroz; las pastas.'] },
    { sub: 'cocinar', emoji: '🥕', title: 'Alimentos que se comen crudos', lines: ['Otros sí se pueden comer crudos, bien lavados:', 'la manzana, el banano, la lechuga, la zanahoria.'] },
    { sub: 'cocinar', emoji: '📌', title: 'Recuerda', lines: ['La carne y el pollo crudos pueden tener microbios.', 'Al cocinarlos, el calor los elimina.'] }
  ],
  quiz: [
    // ¿Qué es conservar?
    Q.mc('para-que', '¿Para qué conservamos los alimentos?', 'despues',
      [['despues', 'Para comerlos después'], ['danen', 'Para que se dañen'], ['color', 'Para cambiarles el color'], ['huelan', 'Para que huelan feo']],
      'Conservar es guardarlos bien para comerlos después.'),
    Q.vf('contaminacion', [['Guardar bien los alimentos evita la contaminación.', true],
      ['Guardar bien los alimentos causa contaminación.', false]], 'Así no se contaminan con microbios ni suciedad.'),
    Q.mc('lugares', '¿Cuáles son los tres lugares para guardar alimentos?', 'cra',
      [['cra', 'Congelador, refrigerador y alacena'], ['bjp', 'Baño, jardín y patio'], ['mcs', 'Mochila, carro y sala'], ['ccb', 'Cama, closet y baño']],
      'Hay tres lugares: el congelador, el refrigerador y la alacena.'),
    // La refrigeración
    Q.vf('frio', [['El frío hace que los alimentos tarden más en dañarse.', true],
      ['El calor hace que los alimentos duren más.', false]], 'Con frío, los alimentos duran más.'),
    Q.mc('temperatura', '¿Entre qué temperaturas está el refrigerador?', '0-4',
      [['0-4', 'Entre 0 °C y 4 °C'], ['20-30', 'Entre 20 °C y 30 °C'], ['50-60', 'Entre 50 °C y 60 °C'], ['90-100', 'Entre 90 °C y 100 °C']],
      'El refrigerador mantiene los alimentos entre 0 °C y 4 °C.'),
    Q.mc('mas-frio', '¿Qué lugar es el más frío?', 'congelador',
      [['congelador', 'El congelador'], ['refrigerador', 'El refrigerador'], ['alacena', 'La alacena'], ['cocina', 'La cocina']],
      'El congelador es más frío todavía.'),
    Q.vf('puerta', [['Hay que cerrar bien la puerta del refrigerador.', true],
      ['La puerta del refrigerador puede quedar abierta.', false]], 'Así no se escapa el frío.'),
    // El refrigerador: cada alimento en su lugar
    Q.cat('helados', '¿Dónde se guardan los helados?', 'congelador', LUGAR, 'Los helados van en el congelador.'),
    Q.recall(Q.mc('congelador', '¿Qué alimentos se guardan en el congelador?', 'carne',
      [['carne', 'Carne y helado'], ['harina', 'Harina y arroz'], ['jugo', 'Jugo y agua'], ['lechuga', 'Lechuga y tomate']],
      'En el congelador van carnes, pollo, pescado, helados y hielo.'),
    'Carnes, pollo, pescado, helados, hielo, verduras congeladas o pizza congelada.'),
    Q.mc('puerta-abajo', '¿Qué va en la puerta del refrigerador, abajo?', 'bebidas',
      [['bebidas', 'Las bebidas'], ['carnes', 'Las carnes'], ['verduras', 'Las verduras'], ['helados', 'Los helados']],
      'Abajo en la puerta van las bebidas: leche, jugos y agua.'),
    Q.mc('jugo', '¿Dónde van las botellas de jugo?', 'puerta',
      [['puerta', 'En la puerta, abajo'], ['congelador', 'En el congelador'], ['superior', 'En el estante superior'], ['alacena', 'En la alacena']],
      'Las bebidas van en la puerta, abajo.'),
    Q.mc('frutas', '¿Dónde van las frutas y verduras frescas?', 'cajones',
      [['cajones', 'En los cajones de abajo'], ['congelador', 'En el congelador'], ['puerta', 'En la puerta'], ['alacena', 'En la alacena']],
      'Van en el estante inferior o en los cajones.'),
    Q.mc('central', '¿Qué va en el estante central?', 'lacteos',
      [['lacteos', 'Lácteos y sobras'], ['helados', 'Helados y hielo'], ['bebidas', 'Las bebidas'], ['mermeladas', 'Las mermeladas']],
      'En el estante central van los lácteos, las sobras y la comida cocinada.'),
    Q.mc('superior', '¿Qué va en el estante superior?', 'listos',
      [['listos', 'Alimentos listos para comer'], ['carnes', 'Carnes, pollo y pescado'], ['bebidas', 'Bebidas como el jugo'], ['salsas', 'Salsas y aderezos']],
      'Arriba van los alimentos listos para comer: yogur, gelatina, postres.'),
    Q.vf('sobras', [['Las sobras de comida van en recipientes tapados.', true],
      ['La comida cocinada se guarda en la alacena.', false]], 'Las sobras van en el estante central, tapadas.'),
    Q.vf('ordenado', [['El refrigerador debe estar ordenado y limpio.', true],
      ['El refrigerador puede estar sucio y desordenado.', false]], 'Así los alimentos se conservan frescos y seguros.'),
    // La alacena
    Q.cat('yogur', '¿Dónde se guarda el yogur?', 'refrigerador', LUGAR, 'El yogur necesita frío: va en el refrigerador.'),
    Q.cat('harina', '¿Dónde se guarda la harina?', 'alacena', LUGAR, 'La harina no necesita frío: va en la alacena.'),
    Q.cat('leche-abierta', '¿Dónde se guarda la leche abierta?', 'refrigerador', LUGAR, 'La leche abierta va en el refrigerador.'),
    Q.mc('en-alacena', '¿Cuál alimento se puede guardar en la alacena?', 'arroz',
      [['arroz', 'El arroz crudo'], ['leche', 'La leche abierta'], ['carne', 'La carne cruda'], ['yogur', 'El yogur']],
      'En la alacena van los alimentos que no necesitan frío.'),
    Q.mc('refrigerado', '¿Cuál alimento se debe guardar con frío?', 'yogur',
      [['yogur', 'El yogur'], ['galletas', 'Las galletas'], ['harina', 'La harina'], ['arroz', 'El arroz crudo']],
      'El yogur va en el refrigerador.'),
    Q.vf('seca', [['La alacena debe estar limpia y seca.', true], ['La alacena debe estar húmeda.', false]],
      'Lejos de la humedad.'),
    Q.mc('vencimiento', '¿Qué revisamos en el empaque?', 'fecha',
      [['fecha', 'La fecha de vencimiento'], ['color', 'El color de la caja'], ['letra', 'El tamaño de la letra'], ['tienda', 'El nombre de la tienda']],
      'Revisa la fecha de vencimiento del empaque.'),
    // Alimentos que se comen solo cocinados
    Q.recall(Q.mc('cocinados', '¿Qué alimentos se comen solo cocinados?', 'carne',
      [['carne', 'Carne y huevo'], ['manzana', 'Manzana y banano'], ['lechuga', 'Lechuga y zanahoria'], ['uvas', 'Uvas y fresas']],
      'Hay que cocinar la carne, el pollo, el pescado, el huevo, los frijoles, el arroz y las pastas.'),
    'Carne, pollo, pescado, huevo, frijoles, arroz o pastas.'),
    Q.vf('pollo', [['El pollo se debe cocinar antes de comerlo.', true], ['La carne cruda se puede comer sin cocinar.', false]],
      'La carne y el pollo crudos pueden tener microbios.'),
    Q.mc('microbios', '¿Qué elimina los microbios de la carne cruda?', 'calor',
      [['calor', 'El calor al cocinarla'], ['agua', 'El agua fría'], ['sal', 'La sal'], ['aire', 'El aire']],
      'Al cocinarla, el calor elimina los microbios.')
  ],
  sort: [
    { id: 'refri', title: 'El refrigerador', emoji: '🧊', layout: 'refri', groups: ZONAS,
      rules: {
        congelador: 'carnes, pollo, pescado, helados y hielo.',
        superior: 'alimentos listos para comer.',
        central: 'lácteos, sobras y comida cocinada.',
        inferior: 'frutas y verduras frescas.',
        'puerta-arriba': 'mantequilla, mermeladas y alimentos pequeños.',
        'puerta-medio': 'salsas, condimentos y aderezos.',
        'puerta-abajo': 'las bebidas.'
      },
      items: [['helado', 'El helado', 'congelador'], ['pescado', 'El pescado', 'congelador'], ['pollo', 'El pollo', 'congelador'],
        ['hielo', 'El hielo', 'congelador'], ['pizza', 'La pizza congelada', 'congelador'],
        ['gelatina', 'La gelatina', 'superior'], ['postre', 'El postre', 'superior'],
        ['queso', 'El queso', 'central'], ['sobras', 'Las sobras de comida', 'central'], ['cocinada', 'La comida cocinada', 'central'],
        ['lechuga', 'La lechuga', 'inferior'], ['zanahoria', 'La zanahoria', 'inferior'], ['brocoli', 'El brócoli', 'inferior'],
        ['uvas', 'Las uvas', 'inferior'], ['fresas', 'Las fresas', 'inferior'],
        ['mantequilla', 'La mantequilla', 'puerta-arriba'], ['mermelada', 'La mermelada', 'puerta-arriba'],
        ['salsa', 'La salsa de tomate', 'puerta-medio'], ['mostaza', 'La mostaza', 'puerta-medio'], ['aderezo', 'El aderezo', 'puerta-medio'],
        ['jugo', 'El jugo', 'puerta-abajo'], ['agua', 'El agua', 'puerta-abajo']] },
    { id: 'donde', title: '¿Congelador, refrigerador o alacena?', emoji: '🗄️', groups: LUGAR,
      items: [['helado', 'El helado', 'congelador'], ['hielo', 'El hielo', 'congelador'], ['pizza', 'La pizza congelada', 'congelador'],
        ['yogur', 'El yogur', 'refrigerador'], ['leche', 'La leche abierta', 'refrigerador'], ['queso', 'El queso', 'refrigerador'],
        ['huevos', 'Los huevos', 'refrigerador'], ['sobras', 'Las sobras de comida', 'refrigerador'],
        ['harina', 'La harina', 'alacena'], ['arroz', 'El arroz crudo', 'alacena'], ['frijoles', 'Los frijoles secos', 'alacena'],
        ['azucar', 'El azúcar', 'alacena'], ['galletas', 'Las galletas', 'alacena'], ['latas', 'Las latas cerradas', 'alacena']] },
    { id: 'cocinar', title: '¿Crudo o solo cocinado?', emoji: '🍳',
      groups: [['crudo', 'Se come crudo, bien lavado'], ['cocinado', 'Se come solo cocinado']],
      items: [['manzana', 'La manzana', 'crudo'], ['banano', 'El banano', 'crudo'], ['lechuga', 'La lechuga', 'crudo'],
        ['zanahoria', 'La zanahoria', 'crudo'], ['pollo', 'El pollo', 'cocinado'], ['carne', 'La carne', 'cocinado'],
        ['pescado', 'El pescado', 'cocinado'], ['huevo', 'El huevo', 'cocinado'], ['frijoles', 'Los frijoles', 'cocinado'],
        ['pastas', 'Las pastas', 'cocinado']] }
  ]
};
Q.subs(conservar, [
  ['que-es', '¿Qué es conservar los alimentos?', ['para-que', 'contaminacion', 'lugares'], 'conservar-que-es'],
  ['frio', 'La refrigeración', ['frio', 'temperatura', 'mas-frio', 'puerta'], 'conservar-refrigeracion'],
  ['refri', 'El refrigerador: cada alimento en su lugar', ['helados', 'congelador', 'puerta-abajo', 'jugo', 'frutas', 'central', 'superior', 'sobras', 'ordenado'], 'conservar-refri'],
  ['alacena', 'La alacena: alimentos secos', ['yogur', 'harina', 'leche-abierta', 'en-alacena', 'refrigerado', 'seca', 'vencimiento'], 'conservar-alacena'],
  ['cocinar', 'Alimentos que se comen solo cocinados', ['cocinados', 'pollo', 'microbios'], 'conservar-cocinar']
], { refri: 'refri', donde: 'alacena', cocinar: 'cocinar' });
Q.terms(conservar, [
  ['conservar', 'Conservar', 'Guardar bien los alimentos para comerlos después.', ['para-que']],
  ['refrigerar', 'Refrigerar', 'Guardar los alimentos con frío, entre 0 °C y 4 °C.', ['frio', 'temperatura']],
  ['congelador', 'Congelador', 'La parte más fría: carnes, helados y hielo.', ['mas-frio', 'helados', 'congelador']],
  ['refrigerador', 'Refrigerador', 'Aparato que guarda los alimentos fríos para que duren más.', ['puerta', 'yogur']],
  ['alacena', 'Alacena', 'Mueble de la cocina para alimentos secos, sin frío: harina, arroz.', ['harina', 'en-alacena']],
  ['empaque', 'Empaque', 'La bolsa, caja o lata que protege un alimento.', ['vencimiento']],
  ['contaminacion', 'Contaminación', 'Cuando un alimento se ensucia con microbios y nos puede enfermar.', ['contaminacion', 'microbios']]
]);
