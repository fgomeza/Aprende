// Learning rules: mastery, confusions, Hoy's plan.
import { dueList, facts } from '@/domain/hoy';
import { next, type PlanFacts } from '@/domain/plan';
import { index, type PoolEntry } from '@/domain/quiz';
import { confusions, grade, mastery, sizes, status } from '@/domain/stats';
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
  it("the mission's topics come first, then the rest of the subject, never other subjects", () => {
    expect(dueList('2026-03-10', idx, due, ['salud'], ['piel', 'salud'])).toEqual(['salud.x', 'piel.organo']);
    expect(dueList('2026-03-10', idx, due, ['fuerza'], ['piel'])).toEqual(['piel.organo']);
  });
});
