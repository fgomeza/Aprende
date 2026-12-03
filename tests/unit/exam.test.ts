// Exam building helpers.
import { build, repeat } from '@/domain/exam';
import { createStores } from '@/state/stores';

describe('repeat', () => {
  const stores = createStores(null, { subjects: ['ciencias'], topicsOf: () => null });
  const items = build(['piel', 'salud'], 20, stores.progress);
  const answers = items.map((e) => ({ pid: e.pid }));

  it('asks the same questions, skipping ones no longer in the content', () => {
    const again = repeat({ answers: [...answers, { pid: 'nope.1' }] } as never);
    expect(again.map((e) => e.pid).sort()).toEqual(items.map((e) => e.pid).sort());
  });

  it('shuffles the order', () => {
    let s = 1;
    const rng = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const order = repeat({ answers } as never, rng).map((e) => e.pid);
    expect(order).not.toEqual(items.map((e) => e.pid));
  });
});
