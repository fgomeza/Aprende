// Tuning knobs for the learning rules and display. Change them here; there is no UI for them.
import type { TimeFormat } from '@/domain/dates';

/** A practiced subtopic not answered for this many days flags its topic with "Repasar". */
export const STALE_DAYS = 14;

/** Examen's row of circles while taking it. Off: each circle only shows the question was
 *  answered, so the child sees progress without a running score to worry about. On: right ✓ /
 *  wrong ✗ / half ½ (green, red, amber). Display only: answers are scored, saved and counted in
 *  stats either way, and the report shows them. */
export const EXAM_SHOW_RESULTS_WHILE_TAKING = false;

/** How every time of day in the app is shown: '12h' (6 AM, 12 PM) or '24h' (06:00, 12:00). */
export const TIME_FORMAT: TimeFormat = '12h';
