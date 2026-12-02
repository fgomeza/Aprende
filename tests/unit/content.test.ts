// Content rules from the HTML app's tests.js (ac4033b) that the new features rely on.
import { readFileSync } from 'node:fs';
import { allTopics } from '@/content';
import { SCREENS } from '@/content/activities';

const topics = allTopics();
const material = readFileSync('public/contenido/ciencias.html', 'utf8');
const norm = (x: string) => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

describe('content', () => {
  it('no topic id is a screen or reserved route', () => {
    for (const t of topics) expect([...Object.keys(SCREENS), 'perfiles', 'contenido']).not.toContain(t.id);
  });

  for (const t of topics) {
    describe(t.id, () => {
      it('every lesson card names a subtopic that exists', () => {
        for (const l of t.lessons) expect(t.subs?.map((s) => s.id)).toContain(l.sub);
      });

      it('micro-lessons are short (1 to 5 cards) and link to a section of the material', () => {
        for (const s of t.subs ?? []) {
          const n = t.lessons.filter((l) => l.sub === s.id).length;
          if (n) expect(n, `${s.id}`).toBeLessThanOrEqual(5);
          expect(s.source, s.id).toMatch(/^[a-z]+-[a-z-]+$/);
          expect(material, `#${s.source}`).toContain(`id="${s.source}"`);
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

      it('has 5+ key words, each defined, tied to real questions and used in the topic', () => {
        const terms = t.terms ?? [];
        expect(terms.length).toBeGreaterThanOrEqual(5);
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
