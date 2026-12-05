'use client';

import { useState } from 'react';
import { TIME_FORMAT } from '@/config';
import { ACTIVITIES, isActivityId, SCREENS } from '@/content/activities';
import { addDays, fmtDate, fmtHour, fmtTime, weekday, weekStart } from '@/domain/dates';
import {
  BAND_HOURS,
  bandLabel,
  minutesByDay,
  minutesByWeek,
  rangeStart,
  RANGE_WEEKS,
  sessions,
  timeline,
  USAGE_RANGES,
  usageSummary,
  weekdayBands,
  weeksFrom,
  type Session,
  type TimelineItem,
  type UsageRange,
} from '@/domain/usage';
import { useStores } from '@/state/StoresContext';
import { Line } from '../ui/Line';

// "¿Cuándo uso Aprende?": a summary line, the last 24 hours as a day schedule, then, over the chosen period (the last 12 weeks or this
// year), a calendar, minutes per week and weekday × time of day. `subject: null` covers every
// subject (for a whole-app screen).
const DAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const DAY_NAMES = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export function fmtMin(m: number): string {
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return m % 60 ? `${h} h ${m % 60} min` : `${h} h`;
}
function dayName(d: string, today: string) {
  return d === today ? 'hoy' : d === addDays(today, -1) ? 'ayer' : fmtDate(d);
}
/** Calendar shade: 0 none, then under 10, under 30, 30+ minutes. */
const level = (m: number) => (m <= 0 ? 0 : m < 10 ? 1 : m < 30 ? 2 : 3);

/** What every chart covers: sessions from `from` to today, in `weeks` weeks (Monday to Sunday). */
type Span = { ss: Session[]; today: string; from: string; weeks: number; label: string };

export function Uso({ subject }: { subject: string | null }) {
  const { usage, history } = useStores();
  const now = history.now();
  const [range, setRange] = useState<UsageRange>('weeks');
  const today = history.today();
  const marks = usage.marks();
  const ss = sessions(marks, subject);
  if (!ss.length) return <Line text="Todavía no hay datos de uso." />;
  const s = usageSummary(ss, today);
  const parts = [
    `Esta semana: ${s.weekDays} ${s.weekDays === 1 ? 'día' : 'días'} · ${fmtMin(s.weekMinutes)}.`,
    s.lastUsed && `Último día de uso: ${dayName(s.lastUsed, today)}.`,
    s.lastIdle && `Último día sin usarla: ${dayName(s.lastIdle, today)}.`,
    `Sesión media: ${fmtMin(s.avgMinutes)}.`,
  ];
  const from = rangeStart(range, today);
  const span: Span = {
    ss,
    today,
    from,
    weeks: weeksFrom(from, today),
    label: range === 'year' ? 'este año' : `últimas ${RANGE_WEEKS} semanas`,
  };
  return (
    <div className="usage">
      <Line text={parts.filter(Boolean).join(' ')} />
      <DayTimeline items={timeline(marks, subject, now)} now={now} />
      <div className="periods" role="group" aria-label="¿Qué periodo?">
        {USAGE_RANGES.map(([id, name]) => (
          <button
            key={id}
            type="button"
            className="period"
            aria-pressed={id === range}
            onClick={() => setRange(id)}
          >
            {id === range ? `✓ ${name}` : name}
          </button>
        ))}
      </div>
      <Calendar {...span} />
      <WeekBars {...span} />
      <BandGrid {...span} />
    </div>
  );
}

// One column per week (Monday on top), one cell per day shaded by minutes, month names on top.
function Calendar({ ss, today, from, weeks, label }: Span) {
  const first = weekStart(from);
  const days = minutesByDay(ss, from, today);
  const cell = 18;
  const gap = 3;
  const left = 22;
  const top = 18;
  const W = left + weeks * (cell + gap) + 4;
  const H = top + 7 * (cell + gap) + 2;
  const used = [...days].filter(([, m]) => m > 0);
  return (
    <figure className="chart-box">
      <figcaption>Minutos cada día ({label})</figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className={weeks > RANGE_WEEKS ? 'chart heat wide' : 'chart heat'}
        role="img"
        aria-label={`Minutos cada día: ${used.length} de ${days.size} días con uso${
          used.length ? `: ${used.map(([d, m]) => `${fmtDate(d)} ${fmtMin(m)}`).join(', ')}` : ''
        }`}
      >
        {DAYS.map((n, i) =>
          i % 2 ? null : (
            <text
              key={n}
              x={left - 6}
              y={top + i * (cell + gap) + cell - 5}
              textAnchor="end"
              className="axis"
            >
              {n}
            </text>
          ),
        )}
        {Array.from({ length: weeks }, (_, w) => {
          const monday = addDays(first, 7 * w);
          const x = left + w * (cell + gap);
          const month = Number(monday.slice(5, 7)) - 1;
          const newMonth = w === 0 || Number(addDays(monday, -7).slice(5, 7)) - 1 !== month;
          return (
            <g key={monday}>
              {newMonth && (
                <text x={x} y={top - 6} className="axis">
                  {MONTHS[month]}
                </text>
              )}
              {DAYS.map((_, i) => {
                const d = addDays(monday, i);
                if (d < from || d > today) return null;
                const m = days.get(d) ?? 0;
                return (
                  <rect
                    key={d}
                    x={x}
                    y={top + i * (cell + gap)}
                    width={cell}
                    height={cell}
                    rx={3}
                    className={`heat-${level(m)}`}
                  >
                    <title>{`${DAY_NAMES[weekday(d)]} ${fmtDate(d)}: ${m ? fmtMin(m) : 'sin uso'}`}</title>
                  </rect>
                );
              })}
            </g>
          );
        })}
      </svg>
      <p className="heat-legend small" aria-hidden="true">
        <span className="swatch heat-0" /> nada <span className="swatch heat-1" /> menos de 10 min{' '}
        <span className="swatch heat-2" /> menos de 30 min <span className="swatch heat-3" /> 30 min o más
      </p>
    </figure>
  );
}

// Minutes in each week of the period: one series, bars on a common baseline. With many weeks the
// numbers above the bars and most dates are left out (each bar keeps its tooltip).
function WeekBars({ ss, today, from, weeks: n, label }: Span) {
  const weeks = minutesByWeek(ss, n, today, from);
  const max = Math.max(...weeks.map((w) => w.minutes));
  const step = max <= 30 ? 10 : max <= 90 ? 30 : max <= 240 ? 60 : 120;
  const top = Math.max(step, Math.ceil(max / step) * step);
  const W = 600;
  const H = 200;
  const pad = { t: 22, b: 30, l: 40, r: 10 };
  const ih = H - pad.t - pad.b;
  const slot = (W - pad.l - pad.r) / weeks.length;
  const bw = Math.min(32, slot * 0.7);
  const showValues = slot >= 24;
  const every = Math.max(2, Math.ceil(n / 6));
  const y = (v: number) => pad.t + ih * (1 - v / top);
  return (
    <figure className="chart-box">
      <figcaption>Minutos cada semana ({label})</figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="chart"
        role="img"
        aria-label={`Minutos cada semana: ${weeks
          .map((w) => `semana del ${fmtDate(w.start)} ${fmtMin(w.minutes)}`)
          .join(', ')}`}
      >
        {[0, top / 2, top].map((v) => (
          <g key={v}>
            <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} className="grid" />
            <text x={pad.l - 6} y={y(v) + 4} textAnchor="end" className="axis">
              {v}
            </text>
          </g>
        ))}
        {weeks.map((w, i) => {
          const cx = pad.l + slot * i + slot / 2;
          const x0 = cx - bw / 2;
          const yv = y(w.minutes);
          const base = y(0);
          const r = Math.min(4, (base - yv) / 2);
          const d = `M${x0},${base}V${yv + r}Q${x0},${yv} ${x0 + r},${yv}H${x0 + bw - r}Q${x0 + bw},${yv} ${x0 + bw},${yv + r}V${base}Z`;
          return (
            <g key={w.start}>
              {w.minutes > 0 && (
                <path className="bar-mark" d={d}>
                  <title>{`Semana del ${fmtDate(w.start)}: ${fmtMin(w.minutes)}`}</title>
                </path>
              )}
              {showValues && w.minutes > 0 && (
                <text x={cx} y={yv - 6} textAnchor="middle" className="val">
                  {w.minutes}
                </text>
              )}
              {(n - 1 - i) % every === 0 && (
                <text x={cx} y={H - 10} textAnchor="middle" className="axis">
                  {fmtDate(w.start).slice(0, 5)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

// Time of day (rows) × weekday (columns) over the period, shaded relative to the busiest cell.
function BandGrid({ ss, from, label }: Span) {
  const grid = weekdayBands(ss, from);
  const max = Math.max(1, ...grid.flat());
  const cw = 40;
  const ch = 28;
  const gap = 3;
  const left = 96;
  const top = 20;
  const W = left + DAYS.length * (cw + gap) + 4;
  const H = top + BAND_HOURS.length * (ch + gap) + 2;
  const labels = BAND_HOURS.map((_, b) => bandLabel(b, TIME_FORMAT));
  const busy = grid.flatMap((row, d) =>
    row.map((m, b) => ({ m, label: `${DAY_NAMES[d]} ${labels[b]}` })).filter((c) => c.m > 0),
  );
  return (
    <figure className="chart-box">
      <figcaption>¿A qué hora? Minutos por día de la semana ({label})</figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="chart heat bands"
        role="img"
        aria-label={`Minutos por día de la semana y hora${
          busy.length ? `: ${busy.map((c) => `${c.label} ${fmtMin(c.m)}`).join(', ')}` : ': sin uso'
        }`}
      >
        {DAYS.map((n, d) => (
          <text key={n + d} x={left + d * (cw + gap) + cw / 2} y={top - 6} textAnchor="middle" className="axis">
            {n}
          </text>
        ))}
        {labels.map((name, b) => (
          <g key={name}>
            <text x={left - 6} y={top + b * (ch + gap) + ch / 2 + 4} textAnchor="end" className="axis">
              {name}
            </text>
            {grid.map((row, d) => {
              const m = row[b]!;
              return (
                <rect
                  key={d}
                  x={left + d * (cw + gap)}
                  y={top + b * (ch + gap)}
                  width={cw}
                  height={ch}
                  rx={3}
                  className={`heat-${m ? Math.max(1, Math.ceil((3 * m) / max)) : 0}`}
                >
                  <title>{`${DAY_NAMES[d]}, ${name}: ${m ? fmtMin(m) : 'sin uso'}`}</title>
                </rect>
              );
            })}
          </g>
        ))}
      </svg>
      <p className="small">
        Más oscuro: más minutos. Cada sesión cuenta en la hora en que empieza.
      </p>
    </figure>
  );
}

// The last 24 hours, one row per local hour (minutes run left to right), all to scale: each
// activity run is a block at its minutes, a run crossing the hour goes on in the next row, and
// breaks are the empty track between blocks. Colours follow the order the activities appear.
function actName(act: string): string {
  if (isActivityId(act)) return ACTIVITIES[act].title;
  return act in SCREENS ? SCREENS[act as keyof typeof SCREENS].title : act;
}
function actEmoji(act: string): string {
  if (isActivityId(act)) return ACTIVITIES[act].emoji;
  return act in SCREENS ? SCREENS[act as keyof typeof SCREENS].emoji : '•';
}
const ACT_COLORS = 8;
/** Whole minutes between two epoch seconds, at least 1. */
const minutes = (from: number, to: number) => Math.max(1, Math.round((to - from) / 60));
/** The start of the local hour holding `t` (epoch seconds). */
function hourOf(t: number): number {
  const d = new Date(t * 1000);
  d.setMinutes(0, 0, 0);
  return d.getTime() / 1000;
}
/** The local hour after the one starting at `h` (a day-saving change makes it 0 or 2 hours away). */
const nextHour = (h: number) => hourOf(h + 3660);
/** Rough width of a label at the chart's 13 px. */
const textW = (s: string) => s.length * 7.2;
/** A run's part inside one hour row. */
type Piece = { row: number; from: number; to: number; act: string; start: number; end: number };

function DayTimeline({ items, now }: { items: TimelineItem[]; now: number }) {
  if (!items.length) return <Line text="Sin uso en las últimas 24 horas." />;
  const ss = items.filter((it) => it.kind === 'session');
  const breaks = items.filter((it) => it.kind === 'break');
  const runs = ss.flatMap((it) => it.segments);
  const colors = new Map<string, number>();
  for (const g of runs) if (!colors.has(g.act)) colors.set(g.act, colors.size % ACT_COLORS);
  const lastHour = Math.max(hourOf(now), hourOf(items[items.length - 1]!.end - 1));
  const rows: number[] = [];
  for (let h = hourOf(items[0]!.start); h <= lastHour; h = nextHour(h)) rows.push(h);
  const rowOf = (t: number) => rows.indexOf(hourOf(t));
  const pieces: Piece[] = runs.flatMap((g) => {
    const out: Piece[] = [];
    for (let t = g.start; t < g.end; ) {
      const h = hourOf(t);
      const to = Math.min(g.end, nextHour(h));
      out.push({ row: rows.indexOf(h), from: t - h, to: to - h, act: g.act, start: g.start, end: g.end });
      t = to;
    }
    return out;
  });

  const W = 600;
  const left = 64;
  const TW = W - left - 12;
  const top = 22;
  const RH = 30;
  const gap = 6;
  const H = top + rows.length * (RH + gap);
  const x = (sec: number) => left + (sec / 3600) * TW;
  const y = (row: number) => top + row * (RH + gap);
  const range = (a: number, b: number) => `${fmtTime(a, TIME_FORMAT)} – ${fmtTime(b, TIME_FORMAT)}`;

  // "Descanso …" in the break's first row with room: after the block that ends it, else the next row.
  const breakLabels = breaks.flatMap((b) => {
    if (b.end - b.start < 180) return [];
    const text = `Descanso ${fmtMin(minutes(b.start, b.end))}`;
    const h = hourOf(b.start);
    const h2 = nextHour(h);
    if (x(Math.min(b.end, h2) - h) - x(b.start - h) >= textW(text) + 16)
      return [{ key: b.start, row: rowOf(b.start), x: x(b.start - h) + 8, text }];
    if (h2 < b.end && x(Math.min(b.end, nextHour(h2)) - h2) - left >= textW(text) + 16)
      return [{ key: b.start, row: rowOf(h2), x: left + 8, text }];
    return [];
  });

  const total = ss.reduce((n, it) => n + it.end - it.start, 0);
  const longest = breaks.reduce((n, it) => Math.max(n, it.end - it.start), 0);
  const summary = [
    `${ss.length} ${ss.length === 1 ? 'sesión' : 'sesiones'}`,
    fmtMin(Math.round(total / 60)),
    breaks.length ? `descanso más largo ${fmtMin(minutes(0, longest))}` : '',
  ]
    .filter(Boolean)
    .join(' · ');
  const said = items
    .map((it) =>
      it.kind === 'break'
        ? `descanso ${fmtMin(minutes(it.start, it.end))}`
        : `${range(it.start, it.end)}: ${it.segments
            .map((g) => `${actName(g.act)} ${fmtMin(minutes(g.start, g.end))}`)
            .join(', ')}`,
    )
    .join('; ');
  return (
    <figure className="chart-box">
      <figcaption>Últimas 24 horas</figcaption>
      <Line text={`${summary}.`} />
      <svg viewBox={`0 0 ${W} ${H}`} className="chart day" role="img" aria-label={`Últimas 24 horas: ${said}`}>
        {[15, 30, 45].map((m) => (
          <text key={m} x={x(m * 60)} y={top - 8} textAnchor="middle" className="axis">
            {`:${m}`}
          </text>
        ))}
        {rows.map((h, r) => (
          <g key={h}>
            <text x={left - 8} y={y(r) + RH / 2 + 5} textAnchor="end" className="axis">
              {fmtHour(new Date(h * 1000).getHours(), TIME_FORMAT)}
            </text>
            <rect x={left} y={y(r)} width={TW} height={RH} rx={4} className="hour-row" />
          </g>
        ))}
        {[15, 30, 45].map((m) => (
          <line key={m} x1={x(m * 60)} x2={x(m * 60)} y1={top} y2={H - gap} className="grid quarter" />
        ))}
        {pieces.map((p) => {
          const px = x(p.from);
          const w = Math.max(3, x(p.to) - px);
          const name = actName(p.act);
          const emoji = actEmoji(p.act);
          const len = fmtMin(minutes(p.start, p.end));
          const label = [`${emoji} ${name} · ${len}`, `${emoji} ${len}`, emoji].find((s) => textW(s) + 12 <= w);
          return (
            <g key={`${p.start}-${p.row}`}>
              <rect x={px} y={y(p.row)} width={w} height={RH} rx={4} className={`seg act-${colors.get(p.act)}`}>
                <title>{`${name}, ${range(p.start, p.end)}, ${len}`}</title>
              </rect>
              {label && (
                <text x={px + 6} y={y(p.row) + RH / 2 + 5} className="seg-label">
                  {label}
                </text>
              )}
            </g>
          );
        })}
        {breakLabels.map((b) => (
          <text key={b.key} x={b.x} y={y(b.row) + RH / 2 + 5} className="axis break-label">
            {b.text}
          </text>
        ))}
      </svg>
      <p className="heat-legend small" aria-hidden="true">
        {[...colors].map(([act, i]) => (
          <span key={act} className="legend-item">
            <span className={`swatch act-${i}`} /> {actName(act)}
          </span>
        ))}
      </p>
    </figure>
  );
}
