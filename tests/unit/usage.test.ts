// Usage: marks → sessions → active minutes per day, week and weekday × time of day.
// Times are built from local dates so the tests don't depend on the time zone.
import { weekday, weekStart } from '@/domain/dates';
import {
  band,
  minutesByDay,
  minutesByWeek,
  sessions,
  usageSummary,
  weekdayBands,
  type Mark,
} from '@/domain/usage';

/** Epoch seconds of a local date and time (month 1-12). */
const at = (y: number, mo: number, d: number, h = 10, mi = 0, s = 0) =>
  Math.floor(new Date(y, mo - 1, d, h, mi, s).getTime() / 1000);
const mk = (t: number, subject = 'ciencias', act = 'recordar'): Mark => [t, subject, act];

describe('week helpers', () => {
  it('weeks start on Monday', () => {
    expect(weekday('2026-12-07')).toBe(0); // Monday
    expect(weekday('2026-12-06')).toBe(6); // Sunday
    expect(weekStart('2026-12-06')).toBe('2026-11-30');
    expect(weekStart('2026-12-07')).toBe('2026-12-07');
  });
});

describe('sessions', () => {
  it('a gap of exactly 10 min keeps the session, a longer one splits it', () => {
    const t = at(2026, 12, 3);
    expect(sessions([mk(t), mk(t + 600)], null)).toEqual([{ start: t, end: t + 600, marks: 2 }]);
    expect(sessions([mk(t), mk(t + 601)], null)).toHaveLength(2);
  });
  it('sorts marks and filters by subject; null keeps every subject', () => {
    const t = at(2026, 12, 3);
    const marks = [mk(t + 60, 'espanol'), mk(t), mk(t + 7200)];
    expect(sessions(marks, 'ciencias')).toEqual([
      { start: t, end: t, marks: 1 },
      { start: t + 7200, end: t + 7200, marks: 1 },
    ]);
    expect(sessions(marks, null)[0]).toEqual({ start: t, end: t + 60, marks: 2 });
  });
});

describe('minutes', () => {
  it('a single mark counts one minute; a session last − first + 1 min', () => {
    const t = at(2026, 12, 3);
    const ss = sessions([mk(t), mk(t + 300), mk(t + 540), mk(at(2026, 12, 1))], null);
    const days = minutesByDay(ss, '2026-12-01', '2026-12-03');
    expect([...days]).toEqual([
      ['2026-12-01', 1],
      ['2026-12-02', 0],
      ['2026-12-03', 10],
    ]);
  });
  it('a session counts whole on the day it starts', () => {
    const ss = sessions([mk(at(2026, 12, 2, 23, 55)), mk(at(2026, 12, 3, 0, 4))], null);
    expect(minutesByDay(ss, '2026-12-02', '2026-12-03').get('2026-12-02')).toBe(10);
  });
  it('per week, Monday to Sunday, oldest first', () => {
    // Thursday 3 Dec 2026: this week starts Mon 30 Nov.
    const ss = sessions([mk(at(2026, 11, 29)), mk(at(2026, 11, 30)), mk(at(2026, 12, 3))], null);
    expect(minutesByWeek(ss, 2, '2026-12-03')).toEqual([
      { start: '2026-11-23', minutes: 1 },
      { start: '2026-11-30', minutes: 2 },
    ]);
  });
  it('per weekday and time of day, since a day', () => {
    expect([5, 11, 12, 14, 15, 19, 20, 23].map(band)).toEqual([3, 0, 1, 1, 2, 2, 3, 3]);
    const ss = sessions([mk(at(2026, 12, 3, 17)), mk(at(2026, 12, 1, 9)), mk(at(2026, 11, 1, 9))], null);
    const g = weekdayBands(ss, '2026-11-30');
    expect(g[3]![2]).toBe(1); // Thursday afternoon
    expect(g[1]![0]).toBe(1); // Tuesday morning
    expect(g.flat().reduce((a, b) => a + b, 0)).toBe(2); // 1 Nov is before `since`
  });
});

describe('usageSummary', () => {
  it('this week, last day used, last day without use and the average session', () => {
    const ss = sessions(
      [mk(at(2026, 11, 28)), mk(at(2026, 11, 30)), mk(at(2026, 12, 1)), mk(at(2026, 12, 1, 10, 9))],
      null,
    );
    expect(usageSummary(ss, '2026-12-03')).toEqual({
      weekDays: 2,
      weekMinutes: 11,
      lastUsed: '2026-12-01',
      lastIdle: '2026-12-02',
      avgMinutes: 4,
    });
  });
  it('no day without use when used every day since the first; nothing without sessions', () => {
    const ss = sessions([mk(at(2026, 12, 2)), mk(at(2026, 12, 3))], null);
    expect(usageSummary(ss, '2026-12-03').lastIdle).toBeNull();
    expect(usageSummary([], '2026-12-03')).toEqual({
      weekDays: 0,
      weekMinutes: 0,
      lastUsed: null,
      lastIdle: null,
      avgMinutes: 0,
    });
  });
});
