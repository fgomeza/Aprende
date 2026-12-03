// The content registry: subjects and every topic by id, in curriculum order.
import { CURRICULUM } from './curriculum';
import type { Subject, Topic } from './types';

export { CURRICULUM };

/** A subject as screens use it. With more than one grade, the label also names the grade. */
export type SubjectInfo = Subject & { label: string };

const SUBJECTS: SubjectInfo[] = CURRICULUM.flatMap((g) =>
  g.subjects.map((s) => ({ ...s, label: CURRICULUM.length > 1 ? `${s.name} · ${g.name}` : s.name })),
);
const ALL: Topic[] = SUBJECTS.flatMap((s) => s.topics);

/** Topic by id. A plain-object lookup would also find 'constructor' etc., so use a Map. */
export const TOPICS: ReadonlyMap<string, Topic> = new Map(ALL.map((t) => [t.id, t]));
const SUBJECT_BY_ID: ReadonlyMap<string, SubjectInfo> = new Map(SUBJECTS.map((s) => [s.id, s]));
const SUBJECT_OF: ReadonlyMap<string, SubjectInfo> = new Map(
  SUBJECTS.flatMap((s) => s.topics.map((t) => [t.id, s] as const)),
);

export function getTopic(id: string): Topic | undefined {
  return TOPICS.get(id);
}

/** A topic's reading as questions show it (title and text), or undefined. */
export function getReading(
  topicId: string,
  id: string | undefined,
): { title: string; text: string[] } | undefined {
  const r = id ? TOPICS.get(topicId)?.readings?.find((x) => x.id === id) : undefined;
  return r && { title: r.title, text: r.text };
}

/** Every topic of every subject, in curriculum order (progress ids, the question index, routes). */
export function allTopics(): Topic[] {
  return ALL.slice();
}

/** Subjects in curriculum order. */
export function subjects(): SubjectInfo[] {
  return SUBJECTS.slice();
}

export function getSubject(id: string): SubjectInfo | undefined {
  return SUBJECT_BY_ID.get(id);
}

/** The subject a topic belongs to. */
export function subjectOf(topicId: string): SubjectInfo | undefined {
  return SUBJECT_OF.get(topicId);
}

/** A subject's topics in order; none for an unknown subject. */
export function topicsOf(subjectId: string): Topic[] {
  return SUBJECT_BY_ID.get(subjectId)?.topics.slice() ?? [];
}
