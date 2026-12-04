'use client';

import type { Topic } from '@/content/types';
import { focusOnMount } from '@/lib/focus';

// Hoja de repaso: one printable page per topic, built from its data (the same as the lessons,
// which come from the subject's material): key ideas per subtopic, the readings, the sorting
// tables, the pairs, the sequences in order and the topic's words. "Imprimir" uses the browser's print
// dialog; the print stylesheet fits most topics on one A4 page (topics whose cards hold long tables,
// like Hogar's, may take two).
export function Hoja({ topic }: { topic: Topic }) {
  return (
    <>
      <button type="button" className="big no-print" onClick={() => window.print()}>
        🖨️ Imprimir
      </button>
      <article className="sheet">
        <h1 tabIndex={-1} ref={focusOnMount}>
          {topic.emoji} {topic.title}
        </h1>
        <p className="small">Hoja de repaso</p>

        <section className="sheet-ideas">
          {(topic.subs ?? []).map((s) => {
            const cards = topic.lessons.filter((l) => l.sub === s.id);
            if (!cards.length) return null;
            return (
              <div className="sheet-block" key={s.id}>
                <h2>{s.name}</h2>
                <ul>
                  {/* One bullet per card: its title in bold (so "No tienen forma propia" keeps its subject), then its lines. */}
                  {cards.map((c) => (
                    <li key={c.title}>
                      <strong>{c.title}: </strong>
                      <span>{c.lines.join(' ')}</span>
                      {c.table && (
                        <table className="tbl sheet-table">
                          <tbody>
                            <tr>
                              {c.table.head.map((h) => (
                                <th key={h}>{h}</th>
                              ))}
                            </tr>
                            {c.table.rows.map((r) => (
                              <tr key={r.join('|')}>
                                {r.map((cell, k) => (
                                  <td key={k}>{cell}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </section>

        {(topic.readings ?? []).map((r) => (
          <div className="sheet-block" key={r.id}>
            <h2>
              {r.emoji} {r.title}
            </h2>
            <p>{r.text.join(' ')}</p>
          </div>
        ))}

        {(topic.sort ?? []).map((set) => (
          <div className="sheet-block" key={set.id}>
            {set.groups.length > 4 ? (
              // Many groups (the fridge's 7 zones): one row per group.
              <table className="tbl sheet-table">
                <caption>{set.title}</caption>
                <tbody>
                  {set.groups.map((g) => (
                    <tr key={g[0]}>
                      <th>{g[1]}</th>
                      <td>
                        {set.items
                          .filter((i) => i[2] === g[0])
                          .map((i) => i[4] ?? i[1])
                          .join(', ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="tbl sheet-table">
                <caption>{set.title}</caption>
                <tbody>
                  <tr>
                    {set.groups.map((g) => (
                      <th key={g[0]}>{g[1]}</th>
                    ))}
                  </tr>
                  <tr>
                    {set.groups.map((g) => (
                      <td key={g[0]}>
                        {set.items
                          .filter((i) => i[2] === g[0])
                          .map((i) => i[4] ?? i[1])
                          .join(', ')}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            )}
          </div>
        ))}

        {(topic.match ?? []).map((set) => (
          <div className="sheet-block" key={set.id}>
            <table className="tbl sheet-table">
              <caption>{set.title}</caption>
              <tbody>
                <tr>
                  <th>{set.left}</th>
                  <th>{set.right}</th>
                </tr>
                {set.pairs.map((p) => (
                  <tr key={p[0]}>
                    <td>{p[1]}</td>
                    <td>{p[2]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}

        {(topic.order ?? []).map((set) => (
          <div className="sheet-block" key={set.id}>
            <h2>{set.title}</h2>
            <ol className="sheet-seq">
              {set.steps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
          </div>
        ))}

        {!!topic.terms?.length && (
          <div className="sheet-block">
            <h2>Palabras clave</h2>
            <dl className="words sheet-words">
              {topic.terms.map((w) => (
                <div key={w.id} style={{ display: 'contents' }}>
                  <dt>{w.word}</dt>
                  <dd>{w.def + (w.alias ? ` ${w.alias}` : '')}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </article>
    </>
  );
}
