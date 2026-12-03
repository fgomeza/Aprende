// Gathers the facts "Hoy" decides from (plan.ts). Pure: stores pass their data in.
import { getTopic } from '@/content';
import type { PlanFacts } from './plan';
import type { PoolEntry } from './quiz';
import { mastery, sizes, status, topicScores } from './stats';
import type { AnswerEvent, SavedExam } from './types';

type Index = ReadonlyMap<string, PoolEntry>;
type DueFn = (today: string, index: Index, topics?: string[] | null) => string[];

/** Today's review within the subject's topics: the mission's topics first, then the rest. */
export function dueList(
  today: string,
  index: Index,
  due: DueFn,
  missionTopics: string[],
  subjectTopics: string[],
): string[] {
  const aimed = missionTopics.filter((id) => subjectTopics.includes(id));
  const list = due(today, index, aimed.length ? aimed : subjectTopics);
  if (!aimed.length) return list;
  return list.concat(due(today, index, subjectTopics).filter((p) => !list.includes(p)));
}

/** `topics`: the current subject's topic ids, in order. Nothing outside them is considered. */
export function facts(o: {
  today: string;
  topics: string[];
  index: Index;
  events: AnswerEvent[];
  exams: SavedExam[];
  due: DueFn;
  mission: { topics: string[]; daysLeft: number | null };
}): PlanFacts {
  const all = o.topics;
  const topics = (o.mission.topics.length ? o.mission.topics : all)
    .filter((id) => all.includes(id))
    .sort((a, b) => all.indexOf(a) - all.indexOf(b));
  const m = mastery(o.events, o.index);
  const sz = sizes(o.index);
  const lessons: PlanFacts['lessons'] = [];
  for (const id of topics) {
    const t = getTopic(id)!;
    for (const s of t.subs ?? []) {
      const reading = t.readings?.find((r) => r.sub === s.id);
      if (!reading && !t.lessons.some((l) => l.sub === s.id)) continue;
      const st = status(m, id, s.id, sz.get(`${id}/${s.id}`));
      lessons.push(
        reading
          ? { topic: id, sub: s.id, status: st, reading: reading.id }
          : { topic: id, sub: s.id, status: st },
      );
    }
  }
  // The lowest expected grade (no answers counts as 0); ties keep topic order.
  const scores = topicScores(o.events, o.index, topics, o.today);
  let weakest: string | null = null;
  let low = Infinity;
  for (const id of topics) {
    const p = scores[id]!.pct ?? 0;
    if (p < low) {
      low = p;
      weakest = id;
    }
  }
  return {
    due: dueList(o.today, o.index, o.due, o.mission.topics, all).length,
    daysLeft: o.mission.daysLeft,
    lessons,
    weakest,
    topics,
    examToday: o.exams.some((x) => x.date === o.today),
  };
}
