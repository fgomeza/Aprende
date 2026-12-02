// Gathers the facts "Hoy" decides from (plan.ts). Pure: stores pass their data in.
import { allTopics, getTopic } from '@/content';
import type { PlanFacts } from './plan';
import type { PoolEntry } from './quiz';
import { mastery, pct, sizes, status, summarize } from './stats';
import type { AnswerEvent, SavedExam } from './types';

type Index = ReadonlyMap<string, PoolEntry>;
type DueFn = (today: string, index: Index, topics?: string[] | null) => string[];

/** Today's review: due questions of the mission's topics first, then the rest. */
export function dueList(today: string, index: Index, due: DueFn, missionTopics: string[]): string[] {
  const list = due(today, index, missionTopics.length ? missionTopics : null);
  if (!missionTopics.length) return list;
  return list.concat(due(today, index).filter((p) => !list.includes(p)));
}

export function facts(o: {
  today: string;
  index: Index;
  events: AnswerEvent[];
  exams: SavedExam[];
  due: DueFn;
  mission: { topics: string[]; daysLeft: number | null };
}): PlanFacts {
  const all = allTopics().map((t) => t.id);
  const topics = (o.mission.topics.length ? o.mission.topics : all)
    .filter((id) => all.includes(id))
    .sort((a, b) => all.indexOf(a) - all.indexOf(b));
  const m = mastery(o.events, o.index);
  const sz = sizes(o.index);
  const lessons: PlanFacts['lessons'] = [];
  for (const id of topics) {
    const t = getTopic(id)!;
    for (const s of t.subs ?? []) {
      if (!t.lessons.some((l) => l.sub === s.id)) continue;
      lessons.push({ topic: id, sub: s.id, status: status(m, id, s.id, sz.get(`${id}/${s.id}`)) });
    }
  }
  const sum = summarize(o.events, o.index);
  let weakest: string | null = null;
  let low = 101;
  for (const id of topics) {
    const t = sum.topics[id];
    const p = t && t.total >= 3 ? pct(t) : null;
    if (p !== null && p < low) {
      low = p;
      weakest = id;
    }
  }
  return {
    due: dueList(o.today, o.index, o.due, o.mission.topics).length,
    daysLeft: o.mission.daysLeft,
    lessons,
    weakest,
    topics,
    examToday: o.exams.some((x) => x.date === o.today),
  };
}
