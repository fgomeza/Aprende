// Usage: marks → sessions → active minutes per day, week and weekday × time of day.
// Times are built from local dates so the tests don't depend on the time zone.
import { fmtHour, fmtTime, weekday, weekStart } from '@/domain/dates';
import {
  band,
  bandLabel,
  minutesByDay,
  minutesByWeek,
  rangeStart,
  sessions,
  timeline,
  usageSummary,
  weekdayBands,
  weeksFrom,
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
  it('per week, leaving out days before `since`', () => {
    // Fri 1 Jan 2027: its week starts Mon 28 Dec 2026, which doesn't count for this year.
    const ss = sessions([mk(at(2026, 12, 30)), mk(at(2027, 1, 1)), mk(at(2027, 1, 5))], null);
    expect(minutesByWeek(ss, 2, '2027-01-05', '2027-01-01')).toEqual([
      { start: '2026-12-28', minutes: 1 },
      { start: '2027-01-04', minutes: 1 },
    ]);
  });
  it('ranges: the last 12 weeks from Monday, or this year from 1 January', () => {
    expect(rangeStart('weeks', '2026-12-03')).toBe('2026-09-14');
    expect(weeksFrom(rangeStart('weeks', '2026-12-03'), '2026-12-03')).toBe(12);
    expect(rangeStart('year', '2026-12-03')).toBe('2026-01-01');
    expect(weeksFrom('2026-01-01', '2026-12-03')).toBe(49); // Thu 1 Jan: week of Mon 29 Dec 2025
    expect(weeksFrom('2027-01-01', '2027-01-01')).toBe(1);
  });
  it('per weekday and time of day, since a day', () => {
    expect([0, 5, 6, 11, 12, 17, 18, 23].map(band)).toEqual([3, 3, 0, 0, 1, 1, 2, 2]);
    const ss = sessions([mk(at(2026, 12, 3, 17)), mk(at(2026, 12, 1, 9)), mk(at(2026, 11, 1, 9))], null);
    const g = weekdayBands(ss, '2026-11-30');
    expect(g[3]![1]).toBe(1); // Thursday 12–18
    expect(g[1]![0]).toBe(1); // Tuesday 6–12
    expect(g.flat().reduce((a, b) => a + b, 0)).toBe(2); // 1 Nov is before `since`
  });
  it('labels hours and bands in 12- or 24-hour format', () => {
    expect([0, 6, 12, 18, 24].map((h) => fmtHour(h, '12h'))).toEqual(['12 AM', '6 AM', '12 PM', '6 PM', '12 AM']);
    expect([0, 6, 12, 18, 24].map((h) => fmtHour(h, '24h'))).toEqual(['00:00', '06:00', '12:00', '18:00', '00:00']);
    expect([0, 1, 2, 3].map((b) => bandLabel(b, '12h'))).toEqual(['6 AM – 12 PM', '12 PM – 6 PM', '6 PM – 12 AM', '12 AM – 6 AM']);
    expect(bandLabel(2, '24h')).toBe('18:00 – 00:00');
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

describe('fmtTime', () => {
  it('shows a local time in 12 or 24 hours', () => {
    const times = [at(2026, 12, 3, 0, 5), at(2026, 12, 3, 12, 30), at(2026, 12, 3, 17, 7)];
    expect(times.map((t) => fmtTime(t, '12h'))).toEqual(['12:05 AM', '12:30 PM', '5:07 PM']);
    expect(times.map((t) => fmtTime(t, '24h'))).toEqual(['00:05', '12:30', '17:07']);
  });
});

describe('timeline', () => {
  const now = at(2026, 12, 3, 18);
  it('splits a session by activity, runs adding up to the session', () => {
    const t = at(2026, 12, 3, 9);
    const marks = [mk(t, 'ciencias', 'lectura'), mk(t + 300, 'ciencias', 'recordar'), mk(t + 480, 'ciencias', 'recordar')];
    expect(timeline(marks, 'ciencias', now)).toEqual([
      {
        kind: 'session',
        start: t,
        end: t + 540,
        segments: [
          { start: t, end: t + 300, act: 'lectura', marks: 1 },
          { start: t + 300, end: t + 540, act: 'recordar', marks: 2 },
        ],
      },
    ]);
  });
  it('puts a break between sessions', () => {
    const a = at(2026, 12, 3, 9);
    const b = at(2026, 12, 3, 16);
    const items = timeline([mk(a), mk(b)], 'ciencias', now);
    expect(items.map((i) => [i.kind, i.start, i.end])).toEqual([
      ['session', a, a + 60],
      ['break', a + 60, b],
      ['session', b, b + 60],
    ]);
  });
  it('cuts a session that started before the window and leaves out older ones', () => {
    const from = now - 24 * 3600;
    const marks = [mk(from - 7200), mk(from - 300, 'ciencias', 'lectura'), mk(from + 240)];
    expect(timeline(marks, 'ciencias', now)).toEqual([
      {
        kind: 'session',
        start: from,
        end: from + 300,
        segments: [
          { start: from, end: from + 240, act: 'lectura', marks: 1 },
          { start: from + 240, end: from + 300, act: 'recordar', marks: 1 },
        ],
      },
    ]);
  });
  it('keeps only the subject (null: all) and is empty without use', () => {
    const t = at(2026, 12, 3, 9);
    expect(timeline([mk(t, 'espanol')], 'ciencias', now)).toEqual([]);
    expect(timeline([mk(t, 'espanol')], null, now)).toHaveLength(1);
    expect(timeline([], null, now)).toEqual([]);
  });
});
