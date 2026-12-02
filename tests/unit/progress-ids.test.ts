import fixture from '../fixtures/progress-ids.json';
import { allTopics } from '@/content';
import { pool } from '@/domain/quiz';

// Saved progress is keyed by these ids. Removing or renaming one silently loses a child's history.
describe('progress ids', () => {
  const now = new Set(allTopics().flatMap((t) => pool(t).map((e) => e.pid)));

  it('keeps every id the HTML app saved', () => {
    const missing = fixture.ids.filter((id) => !now.has(id));
    expect(missing).toEqual([]);
  });

  it('has no duplicates', () => {
    const all = allTopics().flatMap((t) => pool(t).map((e) => e.pid));
    expect(all.length).toBe(now.size);
  });
});
