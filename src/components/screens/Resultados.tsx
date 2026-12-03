'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { getTopic } from '@/content';
import { fmtDate } from '@/domain/dates';
import { PASS } from '@/domain/exam';
import { index, type PoolEntry } from '@/domain/quiz';
import {
  confusions,
  filterEvents,
  filterExams,
  mastery,
  mostMissed,
  pct,
  since,
  sizes,
  stars,
  status,
  strongest,
  summarize,
  weakest,
  type Tally,
} from '@/domain/stats';
import type { SavedExam } from '@/domain/types';
import { useStores, useSubject } from '@/state/StoresContext';
import { EntryQuestion } from '../ask/EntryQuestion';
import { PracticeRounds } from '../ask/PracticeRounds';
import { Emoji } from '../ui/Emoji';
import { Line } from '../ui/Line';
import { StatusChip } from '../ui/StatusChip';
import { SubjectTag } from '../ui/SubjectTag';
import { Tile } from '../ui/Tile';
import { ExamReport } from './ExamReport';

type Range = 'todo' | '2s';
// Kept while the page is open.
const remembered: { range: Range } = { range: 'todo' };
function rememberRange(r: Range) {
  remembered.range = r;
}

function subName(topicId: string, subId: string | undefined) {
  return getTopic(topicId)?.subs?.find((x) => x.id === subId)?.name ?? 'Otros';
}
const starText = (n: number) => '★'.repeat(n) + '☆'.repeat(3 - n);
const pctText = (t: Tally | undefined) => {
  const p = pct(t);
  return p === null ? '—' : `${p} %`;
};
const ratio = (t: Tally | undefined) => (t && t.total ? `${t.right} de ${t.total} (${pct(t)} %)` : '—');

// Mis resultados, for the current subject only: the top is for the child (stars per topic, what to practice, what they know);
// then exams (chart + list, each opens its report); then a collapsed detail for adults.
export function Resultados() {
  const router = useRouter();
  const { history } = useStores();
  const [subject] = useSubject();
  const [range, setRangeState] = useState<Range>(remembered.range);
  const [report, setReport] = useState<SavedExam | null>(null);
  // A short round on the questions behind one confusion.
  const [practice, setPractice] = useState<PoolEntry[] | null>(null);
  // A status line under the title, e.g. after deleting an exam.
  const [notice, setNotice] = useState<string | null>(null);
  const setRange = (r: Range) => {
    rememberRange(r);
    setRangeState(r);
  };

  if (report) {
    return (
      <ExamReport
        exam={report}
        back={{ label: '⬅ Mis resultados', onClick: () => setReport(null) }}
        onAnother={() => router.push('/examen')}
        onDelete={() => {
          setReport(null);
          setNotice('Examen borrado.');
        }}
      />
    );
  }
  if (practice) {
    return (
      <PracticeRounds
        items={practice}
        size={Math.min(6, practice.length)}
        show={(e, opts) => <EntryQuestion entry={e} {...opts} />}
        doneTitle="¡Bien practicado!"
        end={(first, size) => `Acertaste ${first} de ${size} a la primera.`}
        extra={
          <button type="button" className="big plain" onClick={() => setPractice(null)}>
            Volver a mis resultados
          </button>
        }
      />
    );
  }

  const from = range === '2s' ? since(14, history.today()) : null;
  const idx = index();
  const topics = subject.topics;
  const mine = new Set(topics.map((t) => t.id));
  // Only this subject's answers and exams.
  const all = history.events().filter((e) => mine.has(idx.get(e[1])?.topic ?? ''));
  const events = filterEvents(all, from);
  const exams = filterExams(history.exams(), from).filter((x) => x.topics.some((id) => mine.has(id)));
  const sum = summarize(events, idx);
  // Mastery is a state, so it always uses every answer, whatever the period filter says.
  const m = mastery(all, idx);
  const sz = sizes(idx);

  const header = (
    <>
      <Emoji>📊</Emoji>
      <Line as="h1" text="Mis resultados" focus />
      <SubjectTag />
      <div className="row filter" role="group" aria-label="Periodo">
        {(
          [
            ['todo', 'Todo'],
            ['2s', 'Últimas 2 semanas'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className="big plain toggle-f"
            aria-pressed={range === id}
            onClick={() => setRange(id)}
          >
            {range === id ? '✓ ' : ''}
            {label}
          </button>
        ))}
      </div>
      {notice && (
        <p role="status" className="notice">
          {notice}
        </p>
      )}
    </>
  );

  if (!sum.all.total && !exams.length) {
    return (
      <>
        {header}
        <Line
          text={
            range === '2s'
              ? 'No hay resultados en las últimas 2 semanas.'
              : 'Todavía no hay resultados. ¡Juega o haz un examen!'
          }
        />
      </>
    );
  }

  const weak = weakest(sum, 3)
    .filter((s) => pct(s)! < PASS)
    .slice(0, 3);
  // Confusions: pairs the child mixes up, each with a short practice round.
  const conf = confusions(events, idx, 2).slice(0, 4);
  const strong = strongest(sum, 3)
    .filter((s) => pct(s)! >= PASS)
    .slice(0, 3);

  return (
    <>
      {header}

      {/* 1. For the child */}
      <Line as="h2" text="¿Cómo voy?" />
      <div className="how">
        {topics.map((t) => {
          const p = pct(sum.topics[t.id]);
          const n = stars(p);
          return (
            <Link key={t.id} className="how-row" href={`/${t.id}`}>
              <Emoji>{t.emoji}</Emoji>
              <span className="how-title">{t.title}</span>
              <span
                className="stars"
                role="img"
                aria-label={p === null ? 'Sin datos' : `${n} de 3 estrellas`}
              >
                {p === null ? '' : starText(n)}
              </span>
              <span className="how-pct">{p === null ? 'Sin datos' : `${p} %`}</span>
            </Link>
          );
        })}
      </div>

      <Line as="h2" text="Practica esto" />
      {weak.length ? (
        <nav className="menu">
          {weak.map((s) => {
            const t = getTopic(s.topic)!;
            return (
              <Tile
                key={`${s.topic}/${s.sub}`}
                href={`/${s.topic}`}
                emoji={t.emoji}
                text={`${t.title}: ${subName(s.topic, s.sub)} · ${pct(s)} %`}
              />
            );
          })}
        </nav>
      ) : (
        <Line text="¡Vas muy bien! No hay nada flojo por ahora." />
      )}
      {strong.length > 0 && (
        <>
          <Line as="h2" text="¡Ya sabes!" />
          <ul className="know">
            {strong.map((s) => (
              <li key={`${s.topic}/${s.sub}`}>
                ⭐ {getTopic(s.topic)!.title}: {subName(s.topic, s.sub)} · {pct(s)} %
              </li>
            ))}
          </ul>
        </>
      )}

      {conf.length > 0 && (
        <>
          <Line as="h2" text="Lo que confundes" />
          <div className="confusions">
            {conf.map((c) => (
              <div className="confusion" key={`${c.topic}|${c.right}|${c.picked}`}>
                <Line
                  text={`Confundes "${c.right.toLowerCase()}" con "${c.picked.toLowerCase()}" (${c.n} veces)`}
                />
                <button
                  type="button"
                  className="big plain"
                  onClick={() =>
                    setPractice(c.pids.map((p) => idx.get(p)).filter((e): e is PoolEntry => !!e))
                  }
                >
                  Practicar esto
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {/* 2. Exams */}
      <Line as="h2" text="Exámenes" />
      {!exams.length ? (
        <p>
          <span>Todavía no hay exámenes en este periodo. </span>
          <Link href="/examen">Hacer un examen</Link>
        </p>
      ) : (
        <>
          <Chart exams={exams.slice(-12)} />
          <div className="exam-list">
            {exams
              .slice()
              .reverse()
              .map((x, k) => {
                const pass = x.nota >= PASS;
                return (
                  <button
                    key={k}
                    type="button"
                    className={`exam-row ${pass ? 'pass' : 'fail'}`}
                    onClick={() => setReport(x)}
                  >
                    <span className="ex-date">{fmtDate(x.date)}</span>
                    <span className="ex-topics">
                      {x.topics.map((id) => getTopic(id)?.title ?? id).join(', ')}
                    </span>
                    <span className="ex-nota">
                      {pass ? '✓ ' : '✗ '}
                      {x.nota}
                    </span>
                  </button>
                );
              })}
          </div>
        </>
      )}

      {/* 3. Detail for adults */}
      <details className="adult">
        <summary>Detalle para adultos</summary>
        <table className="tbl">
          <caption>Por actividad</caption>
          <tbody>
            <tr>
              <th>Actividad</th>
              <th>Aciertos</th>
            </tr>
            {(
              [
                ['recordar', 'Recordar'],
                ['clasificar', 'Clasificar'],
                ['ordenar', 'Ordenar'],
                ['examen', 'Examen'],
              ] as const
            ).map(([id, name]) => (
              <tr key={id}>
                <td>{name}</td>
                <td>{ratio(sum.activities[id])}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <Doubts since={from} index={idx} topics={mine} />
        {topics.map((t) => {
          const ts = sum.topics[t.id];
          if (!ts) return null;
          const missed = mostMissed(sum, t.id).slice(0, 6);
          return (
            <details key={t.id} className="adult-topic">
              <summary>
                {t.emoji} {t.title} · {pctText(ts)} · {ts.total} respuestas
              </summary>
              <table className="tbl">
                <tbody>
                  <tr>
                    <th>Subtema</th>
                    <th>Estado</th>
                    <th>Práctica</th>
                    <th>Examen</th>
                    <th>Total</th>
                  </tr>
                  {(t.subs ?? []).map((s) => {
                    const ss = sum.subs[`${t.id}/${s.id}`];
                    if (!ss) return null;
                    return (
                      <tr key={s.id}>
                        <td>{s.name}</td>
                        <td>
                          <StatusChip status={status(m, t.id, s.id, sz.get(`${t.id}/${s.id}`))} />
                        </td>
                        <td>{ratio(ss.p)}</td>
                        <td>{ratio(ss.e)}</td>
                        <td>
                          <span className="bar" aria-hidden="true">
                            <span style={{ width: `${pct(ss) ?? 0}%` }} />
                          </span>
                          <span> {pctText(ss)}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {missed.length > 0 && (
                <>
                  <p className="small">Preguntas más falladas:</p>
                  <ul className="missed">
                    {missed.map((i) => (
                      <li key={i.pid}>
                        <span>{i.label}</span>
                        <span className="small">
                          {' '}
                          — falló {i.total - i.right} de {i.total} · última vez {fmtDate(i.last)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </details>
          );
        })}
      </details>
    </>
  );
}

// "No entendí": recent doubts, grouped by subtopic, newest first (follows the period filter).
function Doubts({
  since: from,
  index: idx,
  topics,
}: {
  since: string | null;
  index: ReadonlyMap<string, PoolEntry>;
  topics: ReadonlySet<string>;
}) {
  const { history } = useStores();
  const groups = new Map<string, { topic: string; sub: string; n: number; last: string; qs: Set<string> }>();
  for (const d of history.doubts()) {
    if ((from && d[0] < from) || !getTopic(d[1]) || !topics.has(d[1])) continue;
    const k = `${d[1]}/${d[2]}`;
    let g = groups.get(k);
    if (!g) groups.set(k, (g = { topic: d[1], sub: d[2], n: 0, last: '', qs: new Set() }));
    g.n++;
    if (d[0] > g.last) g.last = d[0];
    const e = d[3] ? idx.get(d[3]) : undefined;
    if (e) g.qs.add(e.label);
  }
  const list = [...groups.values()]
    .sort((a, b) => (a.last < b.last ? 1 : a.last > b.last ? -1 : b.n - a.n))
    .slice(0, 8);
  return (
    <>
      <p className="caption">Dijo &quot;No entendí&quot;</p>
      {!list.length ? (
        <p className="small">Nada por ahora.</p>
      ) : (
        <ul className="missed">
          {list.map((g) => {
            const qs = [...g.qs];
            return (
              <li key={`${g.topic}/${g.sub}`}>
                <strong>
                  {getTopic(g.topic)!.title}: {subName(g.topic, g.sub)}
                </strong>
                <span className="small">
                  {' '}
                  — {g.n} {g.n === 1 ? 'vez' : 'veces'} · última {fmtDate(g.last)}
                  {qs.length ? ` · ${qs.slice(0, 2).join(' / ')}` : ''}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

// One series (the nota of each exam): one hue, rounded bar tops on a common baseline,
// a dashed line at the pass mark, value labels, and a native tooltip per bar.
function Chart({ exams }: { exams: SavedExam[] }) {
  // Width follows the number of exams so text stays readable when the chart shrinks on a phone.
  const W = Math.min(600, Math.max(340, 60 * exams.length + 40));
  const H = 220;
  const top = 22;
  const bottom = 30;
  const left = 30;
  const right = 10;
  const ih = H - top - bottom;
  const slot = (W - left - right) / exams.length;
  const bw = Math.min(40, slot - 8);
  const y = (v: number) => top + ih * (1 - v / 100);
  return (
    <figure className="chart-box">
      <figcaption>Nota de cada examen</figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="chart"
        role="img"
        aria-label={`Nota de cada examen: ${exams.map((x) => `${fmtDate(x.date)} ${x.nota}`).join(', ')}`}
      >
        {[0, 50, 100].map((v) => (
          <g key={v}>
            <line x1={left} x2={W - right} y1={y(v)} y2={y(v)} className="grid" />
            <text x={left - 6} y={y(v) + 4} textAnchor="end" className="axis">
              {v}
            </text>
          </g>
        ))}
        {exams.map((x, i) => {
          const cx = left + slot * i + slot / 2;
          const x0 = cx - bw / 2;
          const yv = y(x.nota);
          const base = y(0);
          const r = Math.min(4, (base - yv) / 2);
          const d = `M${x0},${base}V${yv + r}Q${x0},${yv} ${x0 + r},${yv}H${x0 + bw - r}Q${x0 + bw},${yv} ${x0 + bw},${yv + r}V${base}Z`;
          return (
            <g key={i}>
              <path className="bar-mark" d={d}>
                <title>{`${fmtDate(x.date)}: nota ${x.nota} (${x.points} de ${x.max} puntos)`}</title>
              </path>
              <text x={cx} y={yv - 6} textAnchor="middle" className="val">
                {x.nota}
              </text>
              <text x={cx} y={H - 10} textAnchor="middle" className="axis">
                {fmtDate(x.date).slice(0, 5)}
              </text>
            </g>
          );
        })}
        <line x1={left} x2={W - right} y1={y(PASS)} y2={y(PASS)} className="pass-line" />
        <text x={W - right} y={y(PASS) - 5} textAnchor="end" className="axis">
          Aprobar: {PASS}
        </text>
      </svg>
    </figure>
  );
}
