// Grade → subject → topics. Adding a topic or a subject is one edit here. Topic ids must be unique
// across the whole app, because saved progress ids start with them; subject ids share the route
// space with topic ids. The subject switch on the home screen only shows with more than one subject.
import { alimentos } from './topics/ciencias/alimentos';
import { ambientes } from './topics/ciencias/ambientes';
import { animales } from './topics/ciencias/animales';
import { ciclos } from './topics/ciencias/ciclos';
import { fuerza } from './topics/ciencias/fuerza';
import { materia } from './topics/ciencias/materia';
import { piel } from './topics/ciencias/piel';
import { salud } from './topics/ciencias/salud';
import { abecedario } from './topics/espanol/abecedario';
import { comunicacion } from './topics/espanol/comunicacion';
import { informativos } from './topics/espanol/informativos';
import { lectura } from './topics/espanol/lectura';
import { oraciones } from './topics/espanol/oraciones';
import { ortografia } from './topics/espanol/ortografia';
import { silaba } from './topics/espanol/silaba';
import { textos } from './topics/espanol/textos';
import { trabadas } from './topics/espanol/trabadas';
import { caracteristicas } from './topics/hogar/caracteristicas';
import { conservar } from './topics/hogar/conservar';
import { nutrientes } from './topics/hogar/nutrientes';
import { profesiones } from './topics/hogar/profesiones';
import type { Grade } from './types';

export const CURRICULUM: Grade[] = [
  {
    id: 'grado-actual',
    name: 'Mi grado',
    subjects: [
      {
        id: 'ciencias',
        name: 'Ciencias',
        emoji: '🔬',
        source: 'contenido/ciencias.html',
        topics: [piel, fuerza, materia, ciclos, animales, ambientes, alimentos, salud],
      },
      {
        id: 'espanol',
        name: 'Español',
        emoji: '📚',
        source: 'contenido/espanol.html',
        topics: [
          abecedario,
          silaba,
          ortografia,
          trabadas,
          oraciones,
          textos,
          informativos,
          comunicacion,
          lectura,
        ],
      },
      {
        id: 'hogar',
        name: 'Hogar',
        emoji: '🏠',
        source: 'contenido/hogar.html',
        topics: [caracteristicas, conservar, nutrientes, profesiones],
      },
    ],
  },
];
