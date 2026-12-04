'use client';

import { addDays, fmtDate, weekday, weekStart } from '@/domain/dates';
import {
  BANDS,
  minutesByDay,
  minutesByWeek,
  sessions,
  usageSummary,
  weekdayBands,
  type Session,
} from '@/domain/usage';
import { useStores } from '@/state/StoresContext';
import { Line } from '../ui/Line';

// "¿Cuándo uso Aprende?": a summary line, a calendar of the last 12 weeks, minutes per week and
// weekday × time of day. `subject: null` covers every subject (for a whole-app screen).
const WEEKS = 12;
const BAND_WEEKS = 8;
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

export function Uso({ subject }: { subject: string | null }) {
  const { usage, history } = useStores();
  const today = history.today();
  const ss = sessions(usage.marks(), subject);
  if (!ss.length) return <Line text="Todavía no hay datos de uso." />;
  const s = usageSummary(ss, today);
  const parts = [
    `Esta semana: ${s.weekDays} ${s.weekDays === 1 ? 'día' : 'días'} · ${fmtMin(s.weekMinutes)}.`,
    s.lastUsed && `Último día de uso: ${dayName(s.lastUsed, today)}.`,
    s.lastIdle && `Último día sin usarla: ${dayName(s.lastIdle, today)}.`,
    `Sesión media: ${fmtMin(s.avgMinutes)}.`,
  ];
  return (
    <div className="usage">
      <Line text={parts.filter(Boolean).join(' ')} />
      <Calendar ss={ss} today={today} />
      <WeekBars ss={ss} today={today} />
      <BandGrid ss={ss} today={today} />
    </div>
  );
}

// One column per week (Monday on top), one cell per day shaded by minutes, month names on top.
function Calendar({ ss, today }: { ss: Session[]; today: string }) {
  const first = addDays(weekStart(today), -7 * (WEEKS - 1));
  const days = minutesByDay(ss, first, today);
  const cell = 18;
  const gap = 3;
  const left = 22;
  const top = 18;
  const W = left + WEEKS * (cell + gap) + 4;
  const H = top + 7 * (cell + gap) + 2;
  const used = [...days].filter(([, m]) => m > 0);
  return (
    <figure className="chart-box">
      <figcaption>Minutos cada día (últimas {WEEKS} semanas)</figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="chart heat"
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
        {Array.from({ length: WEEKS }, (_, w) => {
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
                if (d > today) return null;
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

// Minutes in each of the last 12 weeks: one series, bars on a common baseline.
function WeekBars({ ss, today }: { ss: Session[]; today: string }) {
  const weeks = minutesByWeek(ss, WEEKS, today);
  const max = Math.max(...weeks.map((w) => w.minutes));
  const step = max <= 30 ? 10 : max <= 90 ? 30 : max <= 240 ? 60 : 120;
  const top = Math.max(step, Math.ceil(max / step) * step);
  const W = 600;
  const H = 200;
  const pad = { t: 22, b: 30, l: 40, r: 10 };
  const ih = H - pad.t - pad.b;
  const slot = (W - pad.l - pad.r) / weeks.length;
  const bw = Math.min(32, slot - 8);
  const y = (v: number) => pad.t + ih * (1 - v / top);
  return (
    <figure className="chart-box">
      <figcaption>Minutos cada semana</figcaption>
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
              {w.minutes > 0 && (
                <text x={cx} y={yv - 6} textAnchor="middle" className="val">
                  {w.minutes}
                </text>
              )}
              {i % 2 === (weeks.length - 1) % 2 && (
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

// Weekday × time of day over the last 8 weeks, shaded relative to the busiest cell.
function BandGrid({ ss, today }: { ss: Session[]; today: string }) {
  const since = addDays(weekStart(today), -7 * (BAND_WEEKS - 1));
  const grid = weekdayBands(ss, since);
  const max = Math.max(1, ...grid.flat());
  const cw = 64;
  const ch = 24;
  const gap = 3;
  const left = 80;
  const top = 20;
  const W = left + BANDS.length * (cw + gap) + 4;
  const H = top + 7 * (ch + gap) + 2;
  const busy = grid.flatMap((row, d) =>
    row.map((m, b) => ({ m, label: `${DAY_NAMES[d]} ${BANDS[b]!.toLowerCase()}` })).filter((c) => c.m > 0),
  );
  return (
    <figure className="chart-box">
      <figcaption>¿A qué hora? Minutos por día de la semana (últimas {BAND_WEEKS} semanas)</figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="chart heat bands"
        role="img"
        aria-label={`Minutos por día de la semana y hora${
          busy.length ? `: ${busy.map((c) => `${c.label} ${fmtMin(c.m)}`).join(', ')}` : ': sin uso'
        }`}
      >
        {BANDS.map((b, i) => (
          <text key={b} x={left + i * (cw + gap) + cw / 2} y={top - 6} textAnchor="middle" className="axis">
            {b}
          </text>
        ))}
        {grid.map((row, d) => (
          <g key={d}>
            <text x={left - 6} y={top + d * (ch + gap) + ch - 7} textAnchor="end" className="axis">
              {DAY_NAMES[d]}
            </text>
            {row.map((m, b) => (
              <rect
                key={b}
                x={left + b * (cw + gap)}
                y={top + d * (ch + gap)}
                width={cw}
                height={ch}
                rx={3}
                className={`heat-${m ? Math.max(1, Math.ceil((3 * m) / max)) : 0}`}
              >
                <title>{`${DAY_NAMES[d]}, ${BANDS[b]!.toLowerCase()}: ${m ? fmtMin(m) : 'sin uso'}`}</title>
              </rect>
            ))}
          </g>
        ))}
      </svg>
      <p className="small">
        Más oscuro: más minutos. Mañana hasta las 12, mediodía 12–15, tarde 15–20, noche desde las 20.
      </p>
    </figure>
  );
}
