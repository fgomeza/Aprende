// The content registry: every topic by id, in curriculum order.
import { CURRICULUM } from './curriculum';
import { alimentos } from './topics/alimentos';
import { ambientes } from './topics/ambientes';
import { animales } from './topics/animales';
import { ciclos } from './topics/ciclos';
import { fuerza } from './topics/fuerza';
import { materia } from './topics/materia';
import { piel } from './topics/piel';
import { salud } from './topics/salud';
import type { Topic } from './types';

export { CURRICULUM };

const ALL: Topic[] = [piel, fuerza, materia, ciclos, animales, ambientes, alimentos, salud];

/** Topic by id. A plain-object lookup would also find 'constructor' etc., so use a Map. */
export const TOPICS: ReadonlyMap<string, Topic> = new Map(ALL.map((t) => [t.id, t]));

export function getTopic(id: string): Topic | undefined {
  return TOPICS.get(id);
}

/** Topics in curriculum order (what the home screen, Examen and Mis resultados list). */
export function allTopics(): Topic[] {
  return CURRICULUM.flatMap((g) =>
    g.subjects.flatMap((s) =>
      s.topics.map((id) => {
        const t = TOPICS.get(id);
        if (!t) throw new Error(`Curriculum lists unknown topic "${id}"`);
        return t;
      }),
    ),
  );
}

/** Home-screen groups. Grade and subject headings only appear once there is more than one. */
export function topicGroups(): { label: string; topics: Topic[] }[] {
  return CURRICULUM.flatMap((g) =>
    g.subjects.map((s) => ({
      label: `${s.name} · ${g.name}`,
      topics: s.topics.map((id) => TOPICS.get(id)).filter((t): t is Topic => !!t),
    })),
  );
}
