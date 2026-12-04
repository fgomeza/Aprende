// Content rules the activities rely on (see docs/spec.md › Content).
import { existsSync, readFileSync } from 'node:fs';
import { allTopics, subjects } from '@/content';
import { SCREENS } from '@/content/activities';

const topics = allTopics();
const RESERVED = [...Object.keys(SCREENS), 'perfiles', 'contenido'];
const REFRI = [
  'congelador',
  'superior',
  'central',
  'inferior',
  'puerta-arriba',
  'puerta-medio',
  'puerta-abajo',
];
const norm = (x: string) => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

describe('curriculum', () => {
  const subjectIds = subjects().map((s) => s.id);
  const topicIds = topics.map((t) => t.id);

  it('subject ids and topic ids are unique, also across subjects', () => {
    expect(new Set(subjectIds).size).toBe(subjectIds.length);
    expect(new Set(topicIds).size).toBe(topicIds.length);
  });

  it('no topic or subject id is a screen, a reserved route or the other kind of id', () => {
    for (const id of [...topicIds, ...subjectIds]) expect(RESERVED, id).not.toContain(id);
    for (const id of subjectIds) expect(topicIds, id).not.toContain(id);
  });

  it('every subject has a name, an emoji, topics and its material', () => {
    for (const s of subjects()) {
      expect(s.name && s.emoji, s.id).toBeTruthy();
      expect(s.topics.length, s.id).toBeGreaterThan(0);
      expect(existsSync(`public/${s.source}`), s.source).toBe(true);
    }
  });
});

for (const s of subjects()) {
  const material = readFileSync(`public/${s.source}`, 'utf8');
  describe(`content: ${s.id}`, () => {
    it('every topic links to a section of its own material', () => {
      for (const t of s.topics) expect(material, `${t.id} → #${t.source}`).toContain(`id="${t.source}"`);
    });

    for (const t of s.topics) {
      describe(t.id, () => {
        it('every lesson card names a subtopic that exists', () => {
          for (const l of t.lessons) expect(t.subs?.map((s) => s.id)).toContain(l.sub);
        });

        it('micro-lessons have 1 to 8 cards and link to a section of the material', () => {
          for (const s of t.subs ?? []) {
            const n = t.lessons.filter((l) => l.sub === s.id).length;
            if (n) expect(n, `${s.id}`).toBeLessThanOrEqual(8);
            expect(s.source, s.id).toMatch(/^[a-z]+-[a-z-]+$/);
            expect(material, `#${s.source}`).toContain(`id="${s.source}"`);
          }
        });

        it('every card has lines or a table, and each table row has one cell per header', () => {
          for (const l of t.lessons) {
            expect(l.lines.length + (l.table?.rows.length ?? 0), l.title).toBeGreaterThan(0);
            for (const r of l.table?.rows ?? [])
              expect(r.length, `${l.title}: ${r[0]}`).toBe(l.table!.head.length);
          }
        });

        it('every sort, order and match set names a subtopic; match sets have 4+ pairs with distinct sides', () => {
          const subs = (t.subs ?? []).map((x) => x.id);
          for (const set of [...(t.sort ?? []), ...(t.order ?? []), ...(t.match ?? [])])
            expect(subs, `${t.id}.${set.id}`).toContain(set.sub);
          for (const m of t.match ?? []) {
            expect(m.pairs.length, m.id).toBeGreaterThanOrEqual(4);
            expect(m.ask, m.id).toContain('{}');
            for (const side of [0, 1, 2] as const)
              expect(new Set(m.pairs.map((p) => p[side])).size, `${m.id} side ${side}`).toBe(m.pairs.length);
          }
        });

        it('a fridge set has every zone, in place, each with its rule and an example', () => {
          for (const set of t.sort ?? []) {
            if (set.layout !== 'refri') continue;
            expect(set.groups.map((g) => g[0])).toEqual(REFRI);
            for (const z of REFRI) {
              expect(set.rules?.[z], z).toBeTruthy();
              expect(
                set.items.some((i) => i[2] === z),
                z,
              ).toBe(true);
            }
          }
        });

        it('fichas have a color, sabor and tamaño row each; respuesta corta is a multiple choice', () => {
          const rows = new Map<string, string[]>();
          for (const q of t.quiz) {
            if ('vf' in q) continue;
            if (q.ficha) rows.set(q.ficha[0], [...(rows.get(q.ficha[0]) ?? []), q.ficha[1]]);
            if (q.recall) expect(q.cat, q.id).toBeFalsy();
          }
          for (const [food, r] of rows) expect(r.sort(), food).toEqual(['Color', 'Sabor', 'Tamaño']);
        });

        it('spelling sort sets show a gap and keep the full word for after', () => {
          for (const set of t.sort ?? []) {
            for (const i of set.items) {
              if (!set.spell) {
                expect(i[1], `${set.id}.${i[0]}`).not.toContain('_');
                continue;
              }
              expect(i[1], `${set.id}.${i[0]}`).toContain('_');
              expect(i[4], `${set.id}.${i[0]}`).toBeTruthy();
            }
          }
        });

        it('every question belongs to exactly one subtopic', () => {
          for (const q of t.quiz) {
            const n = (t.subs ?? []).filter((x) => x.quiz.includes(q.id)).length;
            expect(n, `${t.id}.${q.id}`).toBe(1);
          }
        });

        it('readings are short, in their own subtopic, with 3+ questions of that subtopic', () => {
          const ids = new Set((t.readings ?? []).map((r) => r.id));
          for (const q of t.quiz) if (q.reading) expect(ids, `${q.id} → ${q.reading}`).toContain(q.reading);
          for (const o of t.order ?? [])
            if (o.reading) expect(ids, `${o.id} → ${o.reading}`).toContain(o.reading);
          for (const r of t.readings ?? []) {
            const sub = t.subs?.find((x) => x.id === r.sub);
            expect(sub, r.id).toBeDefined();
            const qs = t.quiz.filter((q) => q.reading === r.id);
            expect(qs.length, r.id).toBeGreaterThanOrEqual(3);
            for (const q of qs) expect(sub!.quiz, `${r.id} → ${q.id}`).toContain(q.id);
            for (const line of r.text) expect(line.split(/\s+/).length, line).toBeLessThanOrEqual(15);
          }
        });

        it('options of a question have similar length', () => {
          for (const q of t.quiz) {
            if ('vf' in q) continue;
            const L = q.choices.map((c) => c[1]);
            const ch = L.map((x) => x.length);
            const w = L.map((x) => x.split(/\s+/).length);
            const ok = Math.max(...ch) <= 1.5 * Math.min(...ch) || Math.max(...w) - Math.min(...w) <= 2;
            expect(ok, `${t.id}.${q.id}: ${L.join(' | ')}`).toBe(true);
          }
        });

        it('has 3+ key words, each defined, tied to real questions and used in the topic', () => {
          const terms = t.terms ?? [];
          expect(terms.length).toBeGreaterThanOrEqual(3);
          const text = norm(
            JSON.stringify(t.lessons) +
              JSON.stringify(t.quiz.map((q) => ('vf' in q ? [q.vf, q.why] : [q.q, q.choices, q.why]))) +
              JSON.stringify(t.sort ?? []) +
              JSON.stringify(t.order ?? []),
          );
          const ids = new Set<string>();
          for (const w of terms) {
            expect(ids.has(w.id), w.id).toBe(false);
            ids.add(w.id);
            expect(w.word && w.def, w.id).toBeTruthy();
            expect(w.def.split(/\s+/).length, w.def).toBeLessThanOrEqual(16);
            for (const q of w.quiz)
              expect(
                t.quiz.some((x) => x.id === q),
                `${w.id} → ${q}`,
              ).toBe(true);
            expect(text, w.word).toContain(norm(w.word).split(' ')[0]!);
          }
        });
      });
    }
  });
}
