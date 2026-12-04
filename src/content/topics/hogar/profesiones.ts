import { Q } from '../../q';
import type { Topic } from '../../types';

// El trabajo y las profesiones (contenido/hogar.html#u4). One name per profession, as on the
// school sheets; never two synonyms (médico / doctor) as options (docs/hogar-notas.md › 11).
const HEAD = ['Profesión', '¿Qué hace?', '¿Dónde trabaja?', 'Herramientas'];

export const profesiones: Topic = {
  id: 'profesiones', title: 'El trabajo y las profesiones', emoji: '👩‍🚒', source: 'u4',
  lessons: [
    { sub: 'trabajo', emoji: '💼', title: '¿Qué es el trabajo?', lines: ['El trabajo es lo que hacen las personas para mantenerse a sí mismas y a su familia, y para ayudar a la comunidad.'] },
    { sub: 'trabajo', emoji: '👩‍🚒', title: 'Las profesiones', lines: ['Las profesiones son trabajos que hacen las personas para ayudar a la comunidad y darle lo que necesita.'] },
    { sub: 'trabajo', emoji: '💵', title: 'Los beneficios del trabajo', lines: ['¿Para qué sirve trabajar?', 'Ganar dinero.', 'Cubrir las necesidades básicas de la familia: comida, casa, ropa, salud.', 'Ayudar a otras personas con un servicio.'] },
    { sub: 'trabajo', emoji: '📌', title: 'Recuerda', lines: ['El trabajo nos da dinero y también nos permite ayudar a otros.'] },
    { sub: 'que-hacen', emoji: '🩺', title: 'Cuidan la salud', lines: ['Cada profesión tiene su trabajo, su lugar y sus herramientas.'],
      table: { head: HEAD, rows: [
        ['Médico o médica (doctor)', 'Cuida la salud de las personas.', 'hospital, clínica', 'estetoscopio, jeringa, curitas'],
        ['Enfermero o enfermera', 'Cura y cuida a los enfermos.', 'hospital, clínica', 'jeringa, curitas, pastillas'],
        ['Veterinario o veterinaria', 'Cuida la salud de los animales.', 'veterinaria', 'estetoscopio, vacunas']] } },
    { sub: 'que-hacen', emoji: '🚒', title: 'Enseñan, protegen y ayudan', lines: [],
      table: { head: HEAD, rows: [
        ['Docente (maestra, profesor)', 'Enseña y orienta a sus estudiantes.', 'escuela', 'cuaderno, lápiz, pizarra'],
        ['Bombero o bombera', 'Apaga incendios y ayuda en emergencias.', 'estación de bomberos', 'manguera, casco'],
        ['Policía', 'Cuida y protege a la comunidad; detiene a los ladrones.', 'estación de policía', 'esposas, radio, placa'],
        ['Oficial de tránsito', 'Dirige el tránsito de carros y personas.', 'la calle', 'silbato, chaleco'],
        ['Cartero o cartera', 'Lleva las cartas a las casas.', 'correo (servicio postal)', 'bolso, cartas'],
        ['Chofer', 'Maneja el bus o el carro.', 'la calle, la carretera', 'volante']] } },
    { sub: 'que-hacen', emoji: '👨‍🍳', title: 'Trabajan con alimentos', lines: [],
      table: { head: HEAD, rows: [
        ['Chef o cocinero', 'Prepara alimentos deliciosos.', 'restaurante, cocina', 'cuchara, ollas, gorro'],
        ['Panadero o panadera', 'Hace el pan.', 'panadería', 'harina, rodillo, horno'],
        ['Mesero o mesera', 'Lleva la comida a las mesas.', 'restaurante, soda, cafetería', 'bandeja, libreta'],
        ['Agricultor o agricultora', 'Siembra y cosecha alimentos.', 'finca, campo', 'pala, machete'],
        ['Carnicero o carnicera', 'Corta y vende la carne.', 'carnicería', 'cuchillo']] } },
    { sub: 'que-hacen', emoji: '🔧', title: 'Construyen y arreglan', lines: [],
      table: { head: HEAD, rows: [
        ['Jardinero o jardinera', 'Cuida las plantas y los jardines.', 'jardín, parque', 'pala, regadera, carretillo, manguera'],
        ['Constructor o albañil', 'Construye y repara casas.', 'construcción', 'casco, martillo, taladro, cuchara de albañil'],
        ['Carpintero o carpintera', 'Hace muebles de madera.', 'taller', 'serrucho, martillo, cinta métrica'],
        ['Electricista', 'Arregla las instalaciones eléctricas.', 'casas y edificios', 'alicate, cables'],
        ['Mecánico o mecánica', 'Arregla los carros.', 'taller mecánico', 'llave, desatornillador']] } },
    { sub: 'que-hacen', emoji: '🎨', title: 'Cabello, arte y ropa', lines: [],
      table: { head: HEAD, rows: [
        ['Estilista', 'Corta y peina el cabello.', 'salón de belleza', 'tijeras, peine, secadora'],
        ['Pintor o pintora (artista)', 'Pinta cuadros.', 'taller de arte', 'pinceles, pinturas, caballete'],
        ['Costurera o sastre', 'Hace y arregla ropa.', 'taller de costura', 'aguja, hilo, tijeras, botones']] } },
    { sub: 'que-hacen', emoji: '📌', title: 'Ojo', lines: ['Quien cuida la salud de las personas es el médico.', 'Quien cuida la salud de los animales es el veterinario.'] },
    { sub: 'comunidad', emoji: '🤝', title: 'Servidores de la comunidad', lines: ['Muchas personas de la comunidad trabajan para servir a los demás.', 'Se llaman servidores de la comunidad: el policía, el bombero, la enfermera, la docente, el cartero…'] },
    { sub: 'comunidad', emoji: '⭐', title: 'Todos los trabajos son importantes', lines: ['Todos los trabajos son importantes.', 'Cuando cada persona hace bien su trabajo, toda la comunidad está mejor.'] }
  ],
  quiz: [
    // ¿Qué es el trabajo?
    Q.mc('que-es', '¿Qué es el trabajo?', 'mantener',
      [['mantener', 'Lo que hacemos para mantenernos y ayudar'], ['juego', 'Un juego para jugar en el recreo'],
        ['dormir', 'Un lugar de la casa para dormir'], ['comida', 'Una de las comidas del día']],
      'Para mantenernos, a nosotros y a la familia, y ayudar a la comunidad.'),
    Q.mc('beneficio', '¿Cuál es un beneficio del trabajo?', 'dinero',
      [['dinero', 'Ganar dinero para la familia'], ['nadie', 'No ver a nadie nunca'], ['dormir', 'Dormir todo el día'], ['perder', 'Perder el tiempo']],
      'El trabajo nos da dinero y nos permite ayudar a otros.'),
    Q.vf('ayudar', [['El trabajo nos permite ayudar a otras personas.', true], ['Solo trabajamos para jugar.', false]],
      'Ayudamos con un servicio.'),
    Q.mc('necesidades', '¿Cuáles son necesidades básicas de la familia?', 'basicas',
      [['basicas', 'Comida, casa, ropa y salud'], ['juguetes', 'Juguetes, dulces y fiestas'], ['tele', 'Tele, celular y juegos'], ['viajes', 'Viajes, paseos y regalos']],
      'El trabajo ayuda a cubrir comida, casa, ropa y salud.'),
    Q.mc('profesion-es', '¿Qué son las profesiones?', 'trabajos',
      [['trabajos', 'Trabajos que ayudan a la comunidad'], ['juegos', 'Juegos que se hacen en la escuela'],
        ['lugares', 'Lugares donde vive la familia'], ['comidas', 'Comidas que se hacen en casa']],
      'Las profesiones son trabajos que ayudan a la comunidad.'),
    // Las profesiones: qué hacen, dónde y con qué
    Q.mc('salud-personas', '¿Quién cuida la salud de las personas?', 'medico',
      [['medico', 'El médico'], ['carpintero', 'El carpintero'], ['agricultor', 'El agricultor'], ['cartero', 'El cartero']],
      'El médico cuida la salud de las personas.'),
    Q.mc('salud-animales', '¿Quién cuida la salud de los animales?', 'veterinario',
      [['veterinario', 'El veterinario'], ['medico', 'El médico'], ['bombero', 'El bombero'], ['chef', 'El chef']],
      'El veterinario cuida a los animales; el médico, a las personas.'),
    Q.mc('incendios', '¿Quién apaga incendios y ayuda en emergencias?', 'bombero',
      [['bombero', 'El bombero'], ['policia', 'El policía'], ['docente', 'La docente'], ['mesero', 'El mesero']],
      'El bombero apaga incendios.'),
    Q.mc('siembra', '¿Quién siembra y cosecha alimentos?', 'agricultor',
      [['agricultor', 'El agricultor'], ['chef', 'El chef'], ['mecanico', 'El mecánico'], ['cartero', 'El cartero']],
      'El agricultor siembra y cosecha; el jardinero cuida plantas y jardines.'),
    Q.mc('prepara', '¿Quién prepara alimentos deliciosos?', 'chef',
      [['chef', 'El chef'], ['bombero', 'El bombero'], ['policia', 'El policía'], ['estilista', 'La estilista']],
      'El chef prepara alimentos en el restaurante.'),
    Q.mc('construye', '¿Quién construye y repara casas?', 'constructor',
      [['constructor', 'El constructor'], ['medico', 'El médico'], ['docente', 'La docente'], ['mesero', 'El mesero']],
      'El constructor o albañil construye y repara casas.'),
    Q.mc('ensena', '¿Quién enseña y orienta a sus estudiantes?', 'docente',
      [['docente', 'La docente'], ['enfermera', 'La enfermera'], ['costurera', 'La costurera'], ['pintora', 'La pintora']],
      'La docente enseña en la escuela.'),
    Q.mc('protege', '¿Quién cuida y protege a la comunidad?', 'policia',
      [['policia', 'El policía'], ['panadero', 'El panadero'], ['pintor', 'El pintor'], ['carnicero', 'El carnicero']],
      'El policía cuida y protege a la comunidad.'),
    Q.mc('enfermos', '¿Quién cura y cuida a los enfermos en el hospital?', 'enfermera',
      [['enfermera', 'La enfermera'], ['estilista', 'La estilista'], ['costurera', 'La costurera'], ['cartera', 'La cartera']],
      'La enfermera cura y cuida a los enfermos.'),
    Q.mc('electricista', 'El ___ arregla las instalaciones eléctricas.', 'electricista',
      [['electricista', 'electricista'], ['panadero', 'panadero'], ['bombero', 'bombero'], ['cartero', 'cartero']],
      'El electricista usa alicate y cables.'),
    Q.mc('transito', 'El ___ dirige el tránsito de carros y personas.', 'oficial',
      [['oficial', 'oficial de tránsito'], ['cartero', 'cartero'], ['panadero', 'panadero'], ['carpintero', 'carpintero']],
      'El oficial de tránsito trabaja en la calle, con silbato y chaleco.'),
    Q.mc('herramienta', '¿Qué es una herramienta?', 'objeto',
      [['objeto', 'Un objeto para hacer un trabajo'], ['lugar', 'Un lugar para trabajar'], ['comida', 'Una comida del día'], ['juego', 'Un juego del recreo']],
      'Como el martillo o las tijeras.'),
    // Servidores de la comunidad
    Q.mc('servidores', '¿Cómo se llaman las personas que trabajan para servir a los demás?', 'servidores',
      [['servidores', 'Servidores de la comunidad'], ['duenos', 'Dueños de las tiendas'], ['vecinos', 'Vecinos de la cuadra'], ['clientes', 'Clientes del súper']],
      'El policía, el bombero, la enfermera, la docente y el cartero.'),
    Q.vf('importantes', [['Todos los trabajos son importantes para la comunidad.', true],
      ['Solo algunos trabajos ayudan a la comunidad.', false]], 'Todos los trabajos son importantes.'),
    Q.vf('mejor', [['Cuando cada persona hace bien su trabajo, la comunidad está mejor.', true],
      ['El trabajo de cada persona no le importa a la comunidad.', false]], 'Toda la comunidad está mejor.')
  ],
  match: [
    { id: 'que-hace', title: 'Profesión y lo que hace', emoji: '🧩', left: 'Profesión', right: 'Qué hace', ask: '¿Qué hace {}?',
      pairs: [['medico', 'El médico', 'Cuida la salud de las personas'], ['veterinario', 'El veterinario', 'Cuida la salud de los animales'],
        ['bombero', 'El bombero', 'Apaga incendios'], ['docente', 'La docente', 'Enseña a sus estudiantes'],
        ['chef', 'El chef', 'Prepara alimentos'], ['agricultor', 'El agricultor', 'Siembra y cosecha alimentos'],
        ['panadero', 'El panadero', 'Hace el pan'], ['mesero', 'El mesero', 'Lleva la comida a las mesas'],
        ['carpintero', 'El carpintero', 'Hace muebles de madera'], ['mecanico', 'El mecánico', 'Arregla los carros'],
        ['cartero', 'El cartero', 'Lleva las cartas a las casas'], ['estilista', 'La estilista', 'Corta y peina el cabello'],
        ['policia', 'El policía', 'Cuida y protege a la comunidad'], ['jardinero', 'El jardinero', 'Cuida las plantas y los jardines']] },
    { id: 'herramientas', title: 'Profesión y sus herramientas', emoji: '🔨', left: 'Profesión', right: 'Herramientas', ask: '¿Qué herramientas usa {}?',
      pairs: [['bombero', 'El bombero', 'Manguera y casco'], ['estilista', 'La estilista', 'Tijeras y secadora'],
        ['pintor', 'El pintor', 'Pinceles y caballete'], ['costurera', 'La costurera', 'Aguja e hilo'],
        ['carpintero', 'El carpintero', 'Serrucho y cinta métrica'], ['jardinero', 'El jardinero', 'Regadera y carretillo'],
        ['panadero', 'El panadero', 'Harina y rodillo'], ['electricista', 'El electricista', 'Alicate y cables'],
        ['chofer', 'El chofer', 'Volante'], ['mecanico', 'El mecánico', 'Llave y desatornillador']] },
    { id: 'lugar', title: 'Profesión y dónde trabaja', emoji: '🏥', left: 'Profesión', right: 'Dónde trabaja', ask: '¿Dónde trabaja {}?',
      pairs: [['cartero', 'El cartero', 'En el correo'], ['medico', 'El médico', 'En el hospital'],
        ['mecanico', 'El mecánico', 'En el taller mecánico'], ['bombero', 'El bombero', 'En la estación de bomberos'],
        ['policia', 'El policía', 'En la estación de policía'], ['docente', 'La docente', 'En la escuela'],
        ['mesero', 'El mesero', 'En el restaurante'], ['panadero', 'El panadero', 'En la panadería'],
        ['agricultor', 'El agricultor', 'En la finca'], ['estilista', 'La estilista', 'En el salón de belleza'],
        ['carnicero', 'El carnicero', 'En la carnicería']] }
  ],
  order: [
    { id: 'policia', title: 'Sílabas: cuida y protege a la comunidad', emoji: '👮', steps: ['po', 'li', 'cía'],
      spell: 'Ordena las sílabas de la profesión que cuida y protege a la comunidad.' },
    { id: 'enfermera', title: 'Sílabas: cura y cuida a los enfermos', emoji: '💉', steps: ['en', 'fer', 'me', 'ra'],
      spell: 'Ordena las sílabas de la profesión que cura y cuida a los enfermos.' },
    { id: 'docente', title: 'Sílabas: enseña a sus estudiantes', emoji: '👩‍🏫', steps: ['do', 'cen', 'te'],
      spell: 'Ordena las sílabas de la profesión que enseña a sus estudiantes.' },
    { id: 'medico', title: 'Sílabas: cuida la salud de las personas', emoji: '🩺', steps: ['mé', 'di', 'co'],
      spell: 'Ordena las sílabas de la profesión que cuida la salud de las personas.' }
  ]
};
Q.subs(profesiones, [
  ['trabajo', '¿Qué es el trabajo?', ['que-es', 'beneficio', 'ayudar', 'necesidades', 'profesion-es'], 'trabajo-que-es'],
  ['que-hacen', 'Las profesiones: qué hacen, dónde y con qué', ['salud-personas', 'salud-animales', 'incendios', 'siembra', 'prepara',
    'construye', 'ensena', 'protege', 'enfermos', 'electricista', 'transito', 'herramienta'], 'profesiones-que-hacen'],
  ['comunidad', 'Servidores de la comunidad', ['servidores', 'importantes', 'mejor'], 'profesiones-comunidad']
], { 'que-hace': 'que-hacen', herramientas: 'que-hacen', lugar: 'que-hacen',
  policia: 'que-hacen', enfermera: 'que-hacen', docente: 'que-hacen', medico: 'que-hacen' });
Q.terms(profesiones, [
  ['trabajo', 'Trabajo', 'Lo que hacen las personas para mantenerse y ayudar a la comunidad.', ['que-es', 'ayudar']],
  ['profesion', 'Profesión', 'Un trabajo que ayuda a la comunidad: médico, docente, bombero.', ['profesion-es']],
  ['comunidad', 'Comunidad', 'Las personas que viven cerca y se ayudan.', ['protege', 'importantes']],
  ['herramienta', 'Herramienta', 'Objeto que se usa para hacer un trabajo: martillo, tijeras.', ['herramienta']],
  ['servidor', 'Servidor de la comunidad', 'Persona que trabaja para servir a los demás: policía, bombero.', ['servidores']],
  ['beneficio', 'Beneficio', 'Algo bueno que recibimos, como el dinero de un trabajo.', ['beneficio']],
  ['necesidades', 'Necesidades básicas', 'Lo que toda familia necesita: comida, casa, ropa, salud.', ['necesidades']]
]);
