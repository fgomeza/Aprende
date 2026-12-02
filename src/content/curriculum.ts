// Grade → subject → topics. Topic ids must be unique across the whole app, because saved
// progress ids start with them. Headings for grade and subject only show on the home screen
// once there is more than one of either.
import type { Grade } from './types';

export const CURRICULUM: Grade[] = [
  {
    id: 'grado-actual',
    name: 'Mi grado',
    subjects: [
      {
        id: 'ciencias',
        name: 'Ciencias',
        source: 'contenido/ciencias.html',
        topics: ['piel', 'fuerza', 'materia', 'ciclos', 'animales', 'ambientes', 'alimentos', 'salud'],
      },
    ],
  },
];
