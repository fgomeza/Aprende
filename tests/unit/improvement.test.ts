// "¿Cuánto mejoré?": answer times, period starts, and topic scores before vs now.
import type { PoolEntry } from '@/domain/quiz';
import { dayStart, defaultPeriod, eventTime, improvement, periodStart } from '@/domain/stats';
import type { AnswerEvent } from '@/domain/types';

const sec = (...a: [number, number, number, number?, number?]) =>
  Math.floor(new Date(a[0], a[1], a[2], a[3] ?? 0, a[4] ?? 0).getTime() / 1000);
// Thursday 3 Dec 2026, 18:00 local.
const NOW = sec(2026, 11, 3, 18);
const T = '2026-12-03';

// Topic a: 4 questions in one subtopic; topic b: 2 questions.
const idx = new Map(
  [
    ['a.1', 'a'],
    ['a.2', 'a'],
    ['a.3', 'a'],
    ['a.4', 'a'],
    ['b.1', 'b'],
    ['b.2', 'b'],
  ].map(([pid, topic]) => [pid!, { pid, topic, sub: 's' } as unknown as PoolEntry]),
);
const at = (pid: string, ok: 0 | 1, t: number): AnswerEvent => [T, pid, ok, 'p', '', '', t];

describe('eventTime', () => {
  it('uses the stamped time', () => expect(eventTime(at('a.1', 1, NOW))).toBe(NOW));
  it('falls back to the midnight starting an untimed answer’s day', () =>
    expect(eventTime([T, 'a.1', 1, 'p', 'b'])).toBe(sec(2026, 11, 3)));
});

describe('periodStart', () => {
  it('minutes and hours count back from now', () => {
    expect(periodStart('30m', NOW)).toBe(NOW - 1800);
    expect(periodStart('1h', NOW)).toBe(NOW - 3600);
    expect(periodStart('3h', NOW)).toBe(NOW - 3 * 3600);
  });
  it('days are calendar days, today included', () => {
    expect(periodStart('hoy', NOW)).toBe(dayStart(T));
    expect(periodStart('3d', NOW)).toBe(dayStart('2026-12-01'));
    expect(periodStart('7d', NOW)).toBe(dayStart('2026-11-27'));
    expect(periodStart('30d', NOW)).toBe(dayStart('2026-11-04'));
  });
});

describe('improvement', () => {
  it('compares each practiced topic before the period with now, biggest gain first', () => {
    const ev: AnswerEvent[] = [
      at('a.1', 1, NOW - 7200), // before: 1 right, scaled until 3 are seen → 33 %
      at('b.1', 1, NOW - 7200), // before: b 50 %
      at('a.2', 1, NOW - 600),
      at('a.3', 1, NOW - 300),
      at('a.4', 0, NOW - 60),
      at('b.2', 0, NOW - 60),
    ];
    const r = improvement(ev, idx, ['a', 'b'], periodStart('30m', NOW));
    expect(r.answers).toEqual({ right: 2, total: 4 });
    expect(r.topics).toEqual([
      { id: 'a', before: 33, now: 75, answers: { right: 2, total: 3 } },
      { id: 'b', before: 50, now: 50, answers: { right: 0, total: 1 } },
    ]);
  });

  it('a topic with no answers before the period starts from 0', () => {
    const r = improvement([at('b.1', 1, NOW - 60)], idx, ['a', 'b'], periodStart('1h', NOW));
    expect(r.topics).toEqual([{ id: 'b', before: 0, now: 50, answers: { right: 1, total: 1 } }]);
  });

  it('skips topics not practiced in the period and topics of other subjects', () => {
    const ev = [at('a.1', 1, NOW - 7200), at('b.1', 1, NOW - 60)];
    const r = improvement(ev, idx, ['a'], periodStart('30m', NOW));
    expect(r.topics).toEqual([]);
    expect(r.answers.total).toBe(0);
  });

  it('untimed answers from today count inside "Hoy" but before "30 min"', () => {
    const ev: AnswerEvent[] = [
      [T, 'b.1', 1, 'p'],
      [T, 'b.2', 1, 'p'],
      ['2026-12-02', 'a.1', 1, 'p'],
    ];
    const hoy = improvement(ev, idx, ['a', 'b'], periodStart('hoy', NOW));
    expect(hoy.topics).toEqual([{ id: 'b', before: 0, now: 100, answers: { right: 2, total: 2 } }]);
    expect(improvement(ev, idx, ['a', 'b'], periodStart('30m', NOW)).topics).toEqual([]);
    const days = improvement(ev, idx, ['a', 'b'], periodStart('3d', NOW));
    expect(days.topics.map((t) => [t.id, t.before, t.now])).toEqual([
      ['b', 0, 100],
      ['a', 0, 33],
    ]);
  });

  it('a score can go down', () => {
    const ev = [at('b.1', 1, NOW - 7200), at('b.2', 1, NOW - 7200), at('b.1', 0, NOW - 60)];
    expect(improvement(ev, idx, ['b'], periodStart('30m', NOW)).topics[0]).toMatchObject({
      before: 100,
      now: 50,
    });
  });
});

describe('defaultPeriod', () => {
  const daysAgo = (n: number) => at('a.1', 1, NOW - n * 86400);
  const pick = (ev: AnswerEvent[]) => defaultPeriod(ev, idx, ['a', 'b'], NOW);
  it('"Hoy" when today has answers', () => expect(pick([daysAgo(5), at('a.1', 1, NOW - 60)])).toBe('hoy'));
  it('else the first longer period with answers', () => {
    expect(pick([daysAgo(1)])).toBe('3d');
    expect(pick([daysAgo(5)])).toBe('7d');
    expect(pick([daysAgo(20)])).toBe('30d');
  });
  it('"Hoy" when no period has answers', () => {
    expect(pick([daysAgo(40)])).toBe('hoy');
    expect(pick([])).toBe('hoy');
  });
});
