// Learning rules: mastery, topic score, confusions, Hoy's plan.
import { dueList, facts } from '@/domain/hoy';
import { next, type PlanFacts } from '@/domain/plan';
import { groupBy, index, type PoolEntry } from '@/domain/quiz';
import { confusions, grade, mastery, sizes, status, topicScores } from '@/domain/stats';
import type { AnswerEvent } from '@/domain/types';

describe('mastery', () => {
  const idx = new Map(
    ['a.1', 'a.2', 'a.3', 'a.4'].map((pid) => [pid, { pid, topic: 'a', sub: 's' } as unknown as PoolEntry]),
  );
  const st = (ev: AnswerEvent[], size = 4) => status(mastery(ev, idx), 'a', 's', size);

  it('no answers is Nuevo', () => expect(st([])).toBe('nuevo'));
  it('one day is not enough', () =>
    expect(
      st([
        ['2026-01-01', 'a.1', 1, 'p'],
        ['2026-01-01', 'a.2', 1, 'p'],
        ['2026-01-01', 'a.3', 1, 'p'],
      ]),
    ).toBe('aprendiendo'));
  it('two days, all right, is Dominado', () =>
    expect(
      st([
        ['2026-01-01', 'a.1', 1, 'p'],
        ['2026-01-01', 'a.2', 1, 'p'],
        ['2026-01-03', 'a.3', 1, 'p'],
      ]),
    ).toBe('dominado'));
  it('too few questions seen is not enough', () =>
    expect(
      st([
        ['2026-01-01', 'a.1', 1, 'p'],
        ['2026-01-03', 'a.1', 1, 'p'],
      ]),
    ).toBe('aprendiendo'));
  it('counts the latest answer', () =>
    expect(
      st([
        ['2026-01-01', 'a.1', 1, 'p'],
        ['2026-01-01', 'a.2', 1, 'p'],
        ['2026-01-03', 'a.3', 1, 'p'],
        ['2026-01-04', 'a.1', 0, 'p'],
      ]),
    ).toBe('aprendiendo'));
  it('a 1-question subtopic is mastered with that one', () =>
    expect(
      st(
        [
          ['2026-01-01', 'a.1', 1, 'p'],
          ['2026-01-02', 'a.1', 1, 'e'],
        ],
        1,
      ),
    ).toBe('dominado'));
  it('sizes per subtopic', () => expect(sizes(idx).get('a/s')).toBe(4));
});

describe('topicScores', () => {
  // Topic 'a': subtopics s (a.1-a.3), t (a.4-a.6) and u (a.7-a.12): 12 questions.
  const sub = (n: number) => (n <= 3 ? 's' : n <= 6 ? 't' : 'u');
  const idx = new Map(
    Array.from({ length: 12 }, (_, i) => {
      const pid = `a.${i + 1}`;
      return [pid, { pid, topic: 'a', sub: sub(i + 1) } as unknown as PoolEntry] as const;
    }),
  );
  const today = '2026-01-15';
  const right = (nums: number[], date = today): AnswerEvent[] => nums.map((n) => [date, `a.${n}`, 1, 'p']);
  const score = (ev: AnswerEvent[], staleDays?: number) => topicScores(ev, idx, ['a'], today, staleDays).a!;

  it('no answers is null (Sin datos)', () => expect(score([])).toEqual({ pct: null, stale: false }));
  it('one right answer is not 100 %: its subtopic needs 3, the rest counts 0', () =>
    expect(score(right([1])).pct).toBe(8));
  it('a whole subtopic right counts its share of the topic', () =>
    expect(score(right([1, 2, 3])).pct).toBe(25));
  it('subtopics weigh by their number of questions', () =>
    expect(score(right([7, 8, 9, 10, 11, 12])).pct).toBe(50));
  it('counts the latest answer of each question', () => {
    expect(score([['2026-01-14', 'a.1', 0, 'p'], ...right([1, 2, 3])]).pct).toBe(25);
    expect(score([...right([1, 2, 3]), [today, 'a.1', 0, 'e']]).pct).toBe(17);
  });
  it('everything right is 100 %', () =>
    expect(score(right([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])).pct).toBe(100));
  it('stale when a practiced subtopic was last answered 14+ days ago', () => {
    expect(score(right([1], '2026-01-01')).stale).toBe(true);
    expect(score(right([1], '2026-01-02')).stale).toBe(false);
    expect(score([...right([1], '2026-01-01'), ...right([4])]).stale).toBe(true);
    expect(score([...right([1], '2026-01-01'), ...right([2])]).stale).toBe(false);
    expect(score(right([1], '2026-01-01'), 30).stale).toBe(false);
  });
});

describe('grade', () => {
  it('colors a % right: green from 90, yellow from 65, red below, nothing without data', () => {
    expect(grade(null)).toBeNull();
    expect(grade(0)).toBe('bad');
    expect(grade(64)).toBe('bad');
    expect(grade(65)).toBe('half');
    expect(grade(89)).toBe('half');
    expect(grade(90)).toBe('ok');
    expect(grade(100)).toBe('ok');
  });
});

describe('confusions', () => {
  const idx = index();
  const ev: AnswerEvent[] = [
    ['2026-02-01', 'materia.nombre.evaporacion', 0, 'p', 'condensacion'],
    ['2026-02-04', 'materia.nombre.evaporacion', 0, 'e', 'condensacion'],
    ['2026-02-04', 'materia.camino.evaporacion', 0, 'p', 'condensacion'],
    ['2026-02-02', 'materia.estado.agua', 0, 'e', 'gas'],
    ['2026-02-03', 'materia.estado.leche', 0, 'p', 'gas'],
    ['2026-02-03', 'materia.def', 0, 'p', 'juguetes'],
  ];
  const cf = confusions(ev, idx, 2);

  it('groups by pair of names, 2+ times, most frequent and recent first', () => {
    expect(cf.map((c) => `${c.right}/${c.picked}/${c.n}`)).toEqual([
      'Evaporación/Condensación/2',
      'Líquido/Gaseoso/2',
    ]);
  });
  it('works for sorting too', () => expect(cf[1]!.pids).toHaveLength(2));
  it('keeps the questions to practice', () => expect(cf[0]!.pids).toEqual(['materia.nombre.evaporacion']));
  it('once is not enough with min 2', () => expect(cf.every((c) => c.n >= 2)).toBe(true));
  it('"¿Qué pasa en…?" forms its own pair', () => {
    expect(confusions(ev, idx, 1).map((c) => `${c.right}>${c.picked}`)).toContain(
      'De líquido a gas>De gas a líquido',
    );
  });
});

describe('Hoy: plan.next', () => {
  const base: PlanFacts = {
    due: 0,
    daysLeft: null,
    lessons: [
      { topic: 'piel', sub: 'a', status: 'dominado' },
      { topic: 'piel', sub: 'b', status: 'aprendiendo' },
    ],
    weakest: 'salud',
    topics: ['piel'],
    examToday: false,
  };
  const nx = (o: Partial<PlanFacts>) => next({ ...base, ...o });
  const allDone: PlanFacts['lessons'] = [{ topic: 'piel', sub: 'a', status: 'dominado' }];

  it('5 due → repaso', () => expect(nx({ due: 5 }).kind).toBe('repaso'));
  it('4 due → the next lesson', () => expect(nx({ due: 4 })).toMatchObject({ kind: 'leccion', sub: 'b' }));
  it('exam in 2 days → practice exam', () =>
    expect(nx({ daysLeft: 2 })).toEqual({ kind: 'examen', soon: true }));
  it('a past exam does not count', () => expect(nx({ daysLeft: -1 }).kind).toBe('leccion'));
  it('no date, never because of a date', () => expect(nx({ daysLeft: null }).kind).toBe('leccion'));
  it('exam already taken today → keeps to the lesson', () =>
    expect(nx({ daysLeft: 1, examToday: true }).kind).toBe('leccion'));
  it('all mastered → exam', () => expect(nx({ lessons: allDone })).toEqual({ kind: 'examen', soon: false }));
  it('all mastered and exam done → mezclado on the weakest', () =>
    expect(nx({ lessons: allDone, examToday: true })).toEqual({ kind: 'mezclado', topic: 'salud' }));
});

describe('Hoy: facts stay within the subject', () => {
  const idx = index();
  const due = (_today: string, _i: unknown, topics?: string[] | null) =>
    ['piel.organo', 'salud.x', 'fuerza.y'].filter((p) => !topics || topics.includes(p.split('.')[0]!));
  it('counts only due questions and lessons of the given topics', () => {
    const f = facts({
      today: '2026-03-10',
      topics: ['piel'],
      index: idx,
      events: [],
      exams: [],
      due,
      mission: { topics: [], daysLeft: null },
    });
    expect(f.topics).toEqual(['piel']);
    expect(f.due).toBe(1);
    expect(new Set(f.lessons.map((l) => l.topic))).toEqual(new Set(['piel']));
  });
  it('weakest is the lowest expected grade; a topic never practiced counts as 0', () => {
    const piel = [...idx.values()].filter((e) => e.topic === 'piel').map((e) => e.pid);
    const run = (events: AnswerEvent[]) =>
      facts({
        today: '2026-03-10',
        topics: ['piel', 'salud'],
        index: idx,
        events,
        exams: [],
        due,
        mission: { topics: [], daysLeft: null },
      }).weakest;
    expect(run([])).toBe('piel');
    expect(run(piel.map((p): AnswerEvent => ['2026-03-10', p, 1, 'p']))).toBe('salud');
  });
  it("the mission's topics come first, then the rest of the subject, never other subjects", () => {
    expect(dueList('2026-03-10', idx, due, ['salud'], ['piel', 'salud'])).toEqual(['salud.x', 'piel.organo']);
    expect(dueList('2026-03-10', idx, due, ['fuerza'], ['piel'])).toEqual(['piel.organo']);
  });
});

describe('groupBy', () => {
  it('groups in order of first appearance, each group keeping its order', () => {
    const items = ['a1', 'b1', 'a2', 'c1', 'b2', 'a3'];
    expect(groupBy(items, (x) => x[0]!)).toEqual(['a1', 'a2', 'a3', 'b1', 'b2', 'c1']);
  });
});
