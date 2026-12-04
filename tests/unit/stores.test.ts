// Store rules: history (given, exam ids, delete, doubts),
// spaced review, the exam goals and the chosen subject. Storage rules: invalid data ignored, blocked → memory.
import { getTopic } from '@/content';
import {
  type Catalog,
  createHistory,
  createMission,
  createProgress,
  createRacha,
  createReview,
  createStores,
  createSubject,
  createUsage,
  KEYS,
  LIMITS,
  missionKey,
} from '@/state/stores';
import { blockedStore, fakeStore } from './helpers';

describe('history: confusions data', () => {
  it('keeps the picked option only on wrong answers', () => {
    const h = createHistory(null);
    h.log('x', false, 'p', 'b');
    h.log('x', true, 'p', 'b');
    expect(h.events()[0]![4]).toBe('b');
    expect(h.events()[1]![4]).toBe('');
  });
  it('dates every answer and stamps it with the time, in epoch seconds', () => {
    let ms = new Date(2026, 11, 3, 23, 59, 30).getTime();
    const h = createHistory(null, () => ms);
    h.log('x', true, 'p');
    ms += 60_000; // past midnight
    h.log('x', false, 'e', 'b', 'ex1');
    const [a, b] = h.events();
    expect(a).toEqual(['2026-12-03', 'x', 1, 'p', '', '', Math.floor(ms / 1000) - 60]);
    expect(b).toEqual(['2026-12-04', 'x', 0, 'e', 'b', 'ex1', Math.floor(ms / 1000)]);
    expect(h.now()).toBe(Math.floor(ms / 1000));
  });
  it('7-field logs load; a bad time is dropped', () => {
    const s = fakeStore({
      [KEYS.log]: JSON.stringify({
        v: 1,
        e: [
          ['2026-01-01', 'x', 0, 'p', '', '', 1767254400],
          ['2026-01-01', 'x', 0, 'p', '', '', '1767254400'],
          ['2026-01-01', 'x', 0, 'p', '', '', -1],
          ['2026-01-01', 'x', 0, 'p', '', '', 1.5],
          ['2026-01-01', 'x', 0, 'p', '', '', 1, 'extra'],
        ],
      }),
    });
    expect(createHistory(s).events()).toEqual([['2026-01-01', 'x', 0, 'p', '', '', 1767254400]]);
  });
  it('old 4-field logs stay valid; a non-string extra is dropped', () => {
    const s = fakeStore({
      [KEYS.log]: JSON.stringify({
        v: 1,
        e: [
          ['2026-01-01', 'x', 0, 'p'],
          ['2026-01-01', 'x', 0, 'p', 'b'],
          ['2026-01-01', 'x', 0, 'p', 3],
        ],
      }),
    });
    expect(createHistory(s).events()).toHaveLength(2);
  });
});

describe('history: deleting an exam', () => {
  it('removes that exam and its answers, nothing else, and saves it', () => {
    const s = fakeStore();
    const h = createHistory(s);
    h.log('piel.organo', true, 'p');
    h.log('piel.organo', false, 'e', 'b', 'ex1');
    h.log('piel.tacto', true, 'e', '', 'ex1');
    h.log('piel.organo', true, 'e', '', 'ex2');
    const exA = {
      id: 'ex1',
      topics: ['piel'],
      points: 1,
      max: 2,
      nota: 50,
      answers: [
        { pid: 'piel.organo', pts: 0, max: 1 },
        { pid: 'piel.tacto', pts: 1, max: 1 },
      ],
    };
    const exB = {
      id: 'ex2',
      topics: ['piel'],
      points: 1,
      max: 1,
      nota: 100,
      answers: [{ pid: 'piel.organo', pts: 1, max: 1 }],
    };
    h.saveExam(exA as never);
    h.saveExam(exB as never);
    expect(h.events()[1]).toHaveLength(7);
    expect(h.events()[2]![4]).toBe('');
    expect(h.events()[2]![5]).toBe('ex1');

    expect(h.deleteExam(h.exams()[0]!)).toBe(true);
    const leftE = JSON.parse(s.data[KEYS.log]!).e;
    const leftX = JSON.parse(s.data[KEYS.exams]!).exams;
    expect(leftX.map((x: { id: string }) => x.id)).toEqual(['ex2']);
    expect(leftE).toHaveLength(2);
    expect(leftE[0][3]).toBe('p');
    expect(leftE[1][5]).toBe('ex2');

    expect(h.deleteExam({ ...exA, date: '2026-01-01' } as never)).toBe(false);
    const reloaded = createHistory(s);
    expect(reloaded.exams()).toHaveLength(1);
    expect(reloaded.events()).toHaveLength(2);
  });

  it('old exams without an id: removes only their answers, matched by day, question and result', () => {
    const d0 = '2026-01-02';
    const s = fakeStore({
      [KEYS.log]: JSON.stringify({
        v: 1,
        e: [
          [d0, 'piel.organo', 1, 'p'],
          [d0, 'piel.organo', 0, 'e', 'b'],
          [d0, 'piel.tacto', 1, 'e'],
          [d0, 'piel.tacto', 1, 'e'],
          ['2026-01-03', 'piel.organo', 0, 'e'],
        ],
      }),
      [KEYS.exams]: JSON.stringify({
        v: 1,
        exams: [
          {
            date: d0,
            topics: ['piel'],
            points: 1,
            max: 2,
            nota: 50,
            answers: [
              { pid: 'piel.organo', pts: 0, max: 1 },
              { pid: 'piel.tacto', pts: 1, max: 1 },
            ],
          },
        ],
      }),
    });
    const h = createHistory(s);
    expect(h.deleteExam(h.exams()[0]!)).toBe(true);
    expect(h.exams()).toHaveLength(0);
    expect(h.events()).toEqual([
      [d0, 'piel.organo', 1, 'p'],
      [d0, 'piel.tacto', 1, 'e'],
      ['2026-01-03', 'piel.organo', 0, 'e'],
    ]);
  });
});

describe('history: "No entendí"', () => {
  it('reads only valid doubts, saves new ones, needs a topic', () => {
    const s = fakeStore({
      [KEYS.doubts]: JSON.stringify({
        v: 1,
        d: [['2026-01-01', 'piel', 'color', ''], ['bad'], ['2026-01-01', '', 'x', '']],
      }),
    });
    const h = createHistory(s);
    expect(h.doubts()).toHaveLength(1);
    expect(h.saveDoubt({ topic: 'piel', sub: 'tacto', pid: 'piel.poros' })).toBe(true);
    expect(JSON.parse(s.data[KEYS.doubts]!).d).toHaveLength(2);
    expect(h.saveDoubt({ topic: '', sub: 'x' })).toBe(false);
  });
  it('an older log without doubts still loads', () => {
    const h = createHistory(
      fakeStore({ [KEYS.log]: JSON.stringify({ v: 1, e: [['2026-01-01', 'piel.organo', 1, 'p']] }) }),
    );
    expect(h.events()).toHaveLength(1);
    expect(h.doubts()).toHaveLength(0);
  });
});

describe('spaced review (Leitner)', () => {
  it('right → up a box, back after 1/3/7/14 days; wrong → box 1, tomorrow', () => {
    const r = createReview(null);
    r.record('x', true, '2026-03-10');
    expect([r.box('x'), r.all().x!.due]).toEqual([1, '2026-03-11']);
    r.record('x', true, '2026-03-11');
    expect([r.box('x'), r.all().x!.due]).toEqual([2, '2026-03-14']);
    r.record('x', true, '2026-03-14');
    r.record('x', true, '2026-03-21');
    r.record('x', true, '2026-04-04');
    expect([r.box('x'), r.all().x!.due]).toEqual([4, '2026-04-18']);
    r.record('x', false, '2026-04-18');
    expect([r.box('x'), r.all().x!.due]).toEqual([1, '2026-04-19']);
  });
  it('due: only what is due today and still exists, most overdue first; can filter topics', () => {
    const idx = new Map([
      ['a', { topic: 'piel' }],
      ['b', { topic: 'salud' }],
      ['c', { topic: 'piel' }],
    ]);
    const r = createReview(null);
    r.record('a', true, '2026-03-01');
    r.record('b', false, '2026-03-05');
    r.record('c', true, '2026-03-20');
    r.record('gone', false, '2026-03-01');
    expect(r.due('2026-03-10', idx)).toEqual(['a', 'b']);
    expect(r.due('2026-03-10', idx, ['salud'])).toEqual(['b']);
  });
  it('ignores invalid data', () => {
    const r = createReview(
      fakeStore({
        [KEYS.review]: '{"v":1,"items":{"a":{"box":9,"due":"x"},"b":{"box":2,"due":"2026-01-01"}}}',
      }),
    );
    expect(
      r.due(
        '2026-12-31',
        new Map([
          ['a', { topic: 't' }],
          ['b', { topic: 't' }],
        ]),
      ),
    ).toEqual(['b']);
  });
  it('blocked storage uses memory', () => {
    const r = createReview(blockedStore);
    r.record('q', true, '2026-03-10');
    expect(r.box('q')).toBe(1);
  });
});

describe('Mi examen (optional)', () => {
  const m = createMission(null, (id) => !!getTopic(id));
  it('is empty by default; without topics all count', () => {
    expect(m.get()).toEqual({ date: '', topics: [] });
    expect(m.daysLeft('2026-03-10')).toBeNull();
    expect(m.topics(['a', 'b'])).toEqual(['a', 'b']);
  });
  it('keeps a valid date and known, unique topics', () => {
    m.set({ date: '2026-03-15', topics: ['piel', 'nope', 'piel', 'salud'] });
    expect(m.get()).toEqual({ date: '2026-03-15', topics: ['piel', 'salud'] });
    expect([m.daysLeft('2026-03-10'), m.daysLeft('2026-03-15'), m.daysLeft('2026-03-16')]).toEqual([
      5, 0, -1,
    ]);
  });
  it('ignores an invalid date and can be cleared', () => {
    m.set({ date: 'mañana', topics: [] });
    expect(m.get().date).toBe('');
    expect(m.daysLeft('2026-03-10')).toBeNull();
    m.set({ date: '2026-03-15', topics: ['piel'] });
    m.clear();
    expect(m.get()).toEqual({ date: '', topics: [] });
  });
});

describe('subject (materia)', () => {
  const ids = ['ciencias', 'espanol'];
  it('defaults to the first subject', () => {
    expect(createSubject(null, ids).get()).toBe('ciencias');
  });
  it('invalid or unknown saved values fall back to the first subject', () => {
    for (const raw of [
      '{bad',
      JSON.stringify({ v: 1, id: 'musica' }),
      JSON.stringify({ v: 2, id: 'espanol' }),
    ]) {
      expect(createSubject(fakeStore({ [KEYS.subject]: raw }), ids).get(), raw).toBe('ciencias');
    }
  });
  it('saves the choice, ignores unknown ids and tells subscribers', () => {
    const s = fakeStore();
    const sub = createSubject(s, ids);
    let calls = 0;
    const off = sub.subscribe(() => calls++);
    expect(sub.set('espanol')).toBe('espanol');
    expect(sub.set('musica')).toBe('espanol');
    off();
    sub.set('ciencias');
    expect(calls).toBe(1);
    expect(createSubject(s, ids).get()).toBe('ciencias');
    sub.set('espanol');
    expect(createSubject(s, ids).get()).toBe('espanol');
  });
  it('blocked storage uses memory', () => {
    const sub = createSubject(blockedStore, ids);
    expect(sub.set('espanol')).toBe('espanol');
  });
});

describe('Mi examen per subject', () => {
  const catalog: Catalog = {
    subjects: ['ciencias', 'espanol'],
    topicsOf: (id) => (id === 'ciencias' ? ['piel', 'salud'] : ['abecedario', 'silaba']),
  };
  it('Ciencias keeps the original key, so a goal saved before subjects still loads', () => {
    expect(missionKey('ciencias')).toBe(KEYS.mission);
    const s = fakeStore({ [KEYS.mission]: JSON.stringify({ v: 1, date: '2026-12-04', topics: ['piel'] }) });
    const st = createStores(s, catalog);
    expect(st.missions('ciencias').get()).toEqual({ date: '2026-12-04', topics: ['piel'] });
    expect(st.missions('espanol').get()).toEqual({ date: '', topics: [] });
  });
  it('each subject saves its own goal and keeps only its own topics', () => {
    const s = fakeStore();
    const st = createStores(s, catalog);
    st.missions('espanol').set({ date: '2026-12-10', topics: ['silaba', 'piel'] });
    expect(st.missions('espanol').get()).toEqual({ date: '2026-12-10', topics: ['silaba'] });
    expect(st.missions('ciencias').get().date).toBe('');
    expect(s.data[missionKey('espanol')]).toBeDefined();
    expect(s.data[KEYS.mission]).toBeUndefined();
    expect(createStores(s, catalog).missions('espanol').get().topics).toEqual(['silaba']);
  });
});

describe('racha (Aprende y practica)', () => {
  it('saving the same run updates it; a new id adds a run', () => {
    const s = fakeStore();
    const r = createRacha(s);
    r.save('ciencias', 'run1', 1);
    r.save('ciencias', 'run1', 4);
    r.save('ciencias', 'run2', 2);
    expect(r.runs('ciencias').map((x) => [x.id, x.n])).toEqual([
      ['run1', 4],
      ['run2', 2],
    ]);
    expect(createRacha(s).runs('ciencias')).toHaveLength(2);
  });
  it('keeps the runs per subject, in the order played', () => {
    const r = createRacha(null);
    r.save('ciencias', 'a', 3);
    r.save('espanol', 'b', 7);
    r.save('ciencias', 'c', 1);
    expect(r.runs('ciencias').map((x) => x.id)).toEqual(['a', 'c']);
    expect(r.best('espanol')?.n).toBe(7);
    expect(r.best('otra')).toBeNull();
  });
  it('the record is the highest run, the earliest on a tie', () => {
    const r = createRacha(null);
    r.save('ciencias', 'a', 2);
    r.save('ciencias', 'b', 5);
    r.save('ciencias', 'c', 5);
    expect(r.best('ciencias')?.id).toBe('b');
  });
  it('a streak of 0 is not saved', () => {
    const r = createRacha(null);
    r.save('ciencias', 'a', 0);
    expect(r.runs('ciencias')).toEqual([]);
  });
  it('ignores bad data and invalid runs; blocked storage works in memory', () => {
    expect(createRacha(fakeStore({ [KEYS.racha]: '{bad' })).runs('ciencias')).toEqual([]);
    const s = fakeStore({
      [KEYS.racha]: JSON.stringify({
        v: 1,
        r: [
          ['2026-12-01', 'ciencias', 3, 'ok'],
          ['2026-12-01', 'ciencias', 0, 'zero'],
          ['ayer', 'ciencias', 3, 'date'],
          ['2026-12-01', 'ciencias', 2.5, 'half'],
          ['2026-12-01', 'ciencias', 3],
        ],
      }),
    });
    expect(
      createRacha(s)
        .runs('ciencias')
        .map((x) => x.id),
    ).toEqual(['ok']);
    const b = createRacha(blockedStore);
    b.save('ciencias', 'a', 2);
    expect(b.best('ciencias')?.n).toBe(2);
  });
  it('keeps the last 500 runs', () => {
    const s = fakeStore();
    const r = createRacha(s);
    for (let i = 0; i < 510; i++) r.save('ciencias', `r${i}`, 1);
    expect(r.runs('ciencias')).toHaveLength(500);
    expect(r.runs('ciencias')[0]!.id).toBe('r10');
  });
});

describe('usage', () => {
  const T = 1_800_000_000; // epoch seconds
  it('saves [seconds, subject, act] with the clock; answers reuse the open screen', () => {
    const s = fakeStore();
    let now = T * 1000 + 999;
    const u = createUsage(s, () => now);
    u.enter('ciencias', 'recordar');
    now += 30_000;
    createProgress(null, undefined, undefined, u).record('agua.x', true);
    expect(u.marks()).toEqual([
      [T, 'ciencias', 'recordar'],
      [T + 30, 'ciencias', 'recordar'],
    ]);
    expect(JSON.parse(s.data[KEYS.usage]!)).toEqual({ v: 1, m: u.marks() });
    expect(createUsage(s).marks()).toHaveLength(2);
  });
  it('an answer before any screen is entered saves nothing', () => {
    const u = createUsage(null, () => T * 1000);
    u.mark();
    expect(u.marks()).toEqual([]);
  });
  it('the stores wire usage into progress.record', () => {
    const st = createStores(null, undefined, () => T * 1000);
    st.usage.enter('ciencias', 'examen');
    st.progress.record('agua.x', false, 'e');
    expect(st.usage.marks()).toHaveLength(2);
  });
  it('drops invalid marks, keeps the last LIMITS.marks, loads empty without the key', () => {
    const many = Array.from({ length: LIMITS.marks + 5 }, (_, i) => [T + i, 'ciencias', 'lectura']);
    const s = fakeStore({
      [KEYS.usage]: JSON.stringify({ v: 1, m: [[1.5, 'a', 'b'], ['x', 'a', 'b'], [T, '', 'b'], ...many] }),
    });
    const marks = createUsage(s).marks();
    expect(marks).toHaveLength(LIMITS.marks);
    expect(marks[0]![0]).toBe(T + 5);
    expect(createUsage(fakeStore()).marks()).toEqual([]);
    expect(createUsage(fakeStore({ [KEYS.usage]: '{"v":2,"m":[]}' })).marks()).toEqual([]);
  });
  it('blocked storage keeps marks in memory', () => {
    const u = createUsage(blockedStore, () => T * 1000);
    u.enter('ciencias', 'conocer');
    expect(u.marks()).toHaveLength(1);
  });
});
