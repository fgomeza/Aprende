/** Local date as YYYY-MM-DD (what progress and history store). */
export function isoDay(d: Date = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export type TimeFormat = '12h' | '24h';

/** A whole hour (0–24) as 6 AM / 12 PM / 12 AM, or 06:00 / 12:00 / 00:00. */
export function fmtHour(h: number, format: TimeFormat): string {
  const hh = h % 24;
  if (format === '24h') return `${String(hh).padStart(2, '0')}:00`;
  return `${hh % 12 || 12} ${hh < 12 ? 'AM' : 'PM'}`;
}

/** The local time of `epochSec` as 5:07 PM / 12:30 AM, or 17:07 / 00:30. */
export function fmtTime(epochSec: number, format: TimeFormat): string {
  const d = new Date(epochSec * 1000);
  const h = d.getHours();
  const mm = String(d.getMinutes()).padStart(2, '0');
  if (format === '24h') return `${String(h).padStart(2, '0')}:${mm}`;
  return `${h % 12 || 12}:${mm} ${h < 12 ? 'AM' : 'PM'}`;
}

/** YYYY-MM-DD → DD/MM/YYYY. */
export function fmtDate(d: string): string {
  const [y, m, day] = d.split('-');
  return `${day}/${m}/${y}`;
}

export const DAY_RE = /^\d{4}-\d\d-\d\d$/;

/** `day` (YYYY-MM-DD) plus `n` days. Noon avoids daylight-saving edges. */
export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T12:00:00`);
  d.setDate(d.getDate() + n);
  return isoDay(d);
}

/** Whole days from `a` to `b` (both YYYY-MM-DD). */
export function daysBetween(a: string, b: string): number {
  return Math.round((new Date(`${b}T12:00:00`).getTime() - new Date(`${a}T12:00:00`).getTime()) / 86400000);
}

/** Day of the week of `day` (YYYY-MM-DD): 0 Monday … 6 Sunday. */
export function weekday(day: string): number {
  return (new Date(`${day}T12:00:00`).getDay() + 6) % 7;
}

/** The Monday of `day`'s week. */
export function weekStart(day: string): string {
  return addDays(day, -weekday(day));
}
