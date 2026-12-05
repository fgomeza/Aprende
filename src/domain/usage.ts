// When the app is used: marks (one per answer or screen opened) grouped into sessions, then
// active minutes per day, per week and per weekday × time of day. Times are epoch seconds;
// days and hours are the browser's local ones. `subject: null` means every subject.
import { addDays, daysBetween, fmtHour, isoDay, weekday, weekStart, type TimeFormat } from './dates';

/** One action: when (epoch seconds), in which subject, in which activity or screen. */
export type Mark = [t: number, subject: string, act: string];
export type Session = { start: number; end: number; marks: number };

/** A gap longer than this starts a new session. */
export const SESSION_GAP_S = 600;
/** Time credited to a session's last action (a single answer counts as one minute). */
export const CREDIT_S = 60;

/** Times of day as [from, to) hours, by the hour a session starts. */
export const BAND_HOURS = [
  [6, 12],
  [12, 18],
  [18, 24],
  [0, 6],
] as const;
export function band(hour: number): number {
  return hour < 6 ? 3 : hour < 12 ? 0 : hour < 18 ? 1 : 2;
}
/** A band as "6 AM – 12 PM" or "06:00 – 12:00". */
export function bandLabel(b: number, format: TimeFormat): string {
  const [from, to] = BAND_HOURS[b]!;
  return `${fmtHour(from, format)} – ${fmtHour(to, format)}`;
}

/** The subject's marks (all of them with `null`) as sessions, oldest first. */
export function sessions(marks: readonly Mark[], subject: string | null, gap = SESSION_GAP_S): Session[] {
  const ts = marks
    .filter((m) => subject === null || m[1] === subject)
    .map((m) => m[0])
    .sort((a, b) => a - b);
  const out: Session[] = [];
  for (const t of ts) {
    const cur = out[out.length - 1];
    if (cur && t - cur.end <= gap) out[out.length - 1] = { start: cur.start, end: t, marks: cur.marks + 1 };
    else out.push({ start: t, end: t, marks: 1 });
  }
  return out;
}

const secs = (s: Session) => s.end - s.start + CREDIT_S;
const toMin = (seconds: number) => Math.round(seconds / 60);
/** The local day a session starts on: the whole session counts there. */
export const sessionDay = (s: Session) => isoDay(new Date(s.start * 1000));

/** Active minutes per day from `from` to `to` (both included), 0 on days without use. */
export function minutesByDay(ss: readonly Session[], from: string, to: string): Map<string, number> {
  const out = new Map<string, number>();
  for (let d = from; d <= to; d = addDays(d, 1)) out.set(d, 0);
  for (const s of ss) {
    const d = sessionDay(s);
    if (out.has(d)) out.set(d, out.get(d)! + secs(s));
  }
  for (const [d, v] of out) out.set(d, toMin(v));
  return out;
}

/** The usage charts' periods: the last 12 weeks (from Monday) or this year (from 1 January). */
export type UsageRange = 'weeks' | 'year';
export const RANGE_WEEKS = 12;
export const USAGE_RANGES: readonly [UsageRange, string][] = [
  ['weeks', `${RANGE_WEEKS} semanas`],
  ['year', 'Este año'],
];
/** The first day a range covers. */
export function rangeStart(range: UsageRange, today: string): string {
  return range === 'year' ? `${today.slice(0, 4)}-01-01` : addDays(weekStart(today), -7 * (RANGE_WEEKS - 1));
}
/** How many weeks (Monday to Sunday) from the one holding `from` to the one holding `today`. */
export function weeksFrom(from: string, today: string): number {
  return daysBetween(weekStart(from), weekStart(today)) / 7 + 1;
}

/** Active minutes in each of the last `weeks` weeks (Monday to Sunday), oldest first; days
 *  before `since` don't count (for a first week that starts before it). */
export function minutesByWeek(
  ss: readonly Session[],
  weeks: number,
  today: string,
  since = '',
): { start: string; minutes: number }[] {
  const first = addDays(weekStart(today), -7 * (weeks - 1));
  const sums = Array.from({ length: weeks }, () => 0);
  for (const s of ss) {
    if (sessionDay(s) < since) continue;
    const k = Math.floor(daysBetween(first, sessionDay(s)) / 7);
    if (k >= 0 && k < weeks) sums[k]! += secs(s);
  }
  return sums.map((v, k) => ({ start: addDays(first, 7 * k), minutes: toMin(v) }));
}

/** Active minutes since `since` (included) per weekday (0 Monday) and time of day (BAND_HOURS). */
export function weekdayBands(ss: readonly Session[], since: string): number[][] {
  const grid = Array.from({ length: 7 }, () => BAND_HOURS.map(() => 0));
  for (const s of ss) {
    const d = sessionDay(s);
    if (d < since) continue;
    grid[weekday(d)]![band(new Date(s.start * 1000).getHours())]! += secs(s);
  }
  return grid.map((row) => row.map(toMin));
}

export type UsageSummary = {
  /** Days with use and active minutes this week (from Monday). */
  weekDays: number;
  weekMinutes: number;
  /** The last day with use, or null. */
  lastUsed: string | null;
  /** The last day before today without use, since the first day of use; null when there is none. */
  lastIdle: string | null;
  /** Average session length in minutes, 0 without sessions. */
  avgMinutes: number;
};

export function usageSummary(ss: readonly Session[], today: string): UsageSummary {
  const days = new Set(ss.map(sessionDay));
  const monday = weekStart(today);
  const week = ss.filter((s) => {
    const d = sessionDay(s);
    return d >= monday && d <= today;
  });
  const first = ss.length ? sessionDay(ss[0]!) : null;
  let lastIdle: string | null = null;
  if (first) {
    for (let d = addDays(today, -1); d >= first; d = addDays(d, -1)) {
      if (!days.has(d)) {
        lastIdle = d;
        break;
      }
    }
  }
  return {
    weekDays: new Set(week.map(sessionDay)).size,
    weekMinutes: toMin(week.reduce((n, s) => n + secs(s), 0)),
    lastUsed: ss.length ? sessionDay(ss[ss.length - 1]!) : null,
    lastIdle,
    avgMinutes: ss.length ? toMin(ss.reduce((n, s) => n + secs(s), 0) / ss.length) : 0,
  };
}

/** A run of consecutive marks with the same activity inside a session. */
export type Segment = { start: number; end: number; act: string; marks: number };
export type TimelineItem =
  | { kind: 'session'; start: number; end: number; segments: Segment[] }
  | { kind: 'break'; start: number; end: number };

/** The subject's sessions overlapping the last `hours` hours before `now` (epoch seconds), each
 *  split into runs of the same activity, with the breaks between them; oldest first. A run lasts
 *  until the next run's first mark, the last one until its last mark plus CREDIT_S (so the runs add
 *  up to the session). A session that started before the window is cut at its start. */
export function timeline(
  marks: readonly Mark[],
  subject: string | null,
  now: number,
  hours = 24,
  gap = SESSION_GAP_S,
): TimelineItem[] {
  const from = now - hours * 3600;
  const ms = marks
    .filter((m) => (subject === null || m[1] === subject) && m[0] <= now)
    .slice()
    .sort((a, b) => a[0] - b[0]);
  const groups: Mark[][] = [];
  for (const m of ms) {
    const cur = groups[groups.length - 1];
    if (cur && m[0] - cur[cur.length - 1]![0] <= gap) cur.push(m);
    else groups.push([m]);
  }
  const out: TimelineItem[] = [];
  for (const g of groups) {
    const end = g[g.length - 1]![0] + CREDIT_S;
    if (end <= from) continue;
    const runs: Segment[] = [];
    for (const [t, , act] of g) {
      const cur = runs[runs.length - 1];
      if (cur && cur.act === act) cur.marks++;
      else {
        if (cur) cur.end = t;
        runs.push({ start: t, end, act, marks: 1 });
      }
    }
    const segments = runs
      .filter((r) => r.end > from)
      .map((r) => ({ ...r, start: Math.max(r.start, from) }));
    const start = segments[0]!.start;
    const prev = out[out.length - 1];
    if (prev) out.push({ kind: 'break', start: prev.end, end: start });
    out.push({ kind: 'session', start, end, segments });
  }
  return out;
}
