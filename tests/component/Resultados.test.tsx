import { fireEvent, render, screen, within } from '@testing-library/react';
import { Resultados } from '@/components/screens/Resultados';
import { getTopic } from '@/content';
import { index } from '@/domain/quiz';
import { StoresProvider } from '@/state/StoresContext';
import { createStores } from '@/state/stores';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: () => {} }) }));

// Thursday 3 Dec 2026, 18:00 local.
const NOW = new Date(2026, 11, 3, 18).getTime();
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
});
afterEach(() => vi.useRealTimers());

const pids = [...index().values()].filter((e) => e.topic === 'piel').map((e) => e.pid);
const title = getTopic('piel')!.title;

/** Answers right to piel's questions, `minutesAgo` each. */
function storesWith(minutesAgo: number[]) {
  let now = NOW;
  const stores = createStores(null, { subjects: ['ciencias', 'espanol'], topicsOf: () => null }, () => now);
  minutesAgo.forEach((m, k) => {
    now = NOW - m * 60_000;
    stores.progress.record(pids[k]!, true);
  });
  now = NOW;
  render(
    <StoresProvider stores={stores}>
      <Resultados />
    </StoresProvider>,
  );
}
const row = () => screen.getByRole('link', { name: new RegExp(title) });

describe('Mis resultados › ¿Cuánto mejoré?', () => {
  it('replaces ¿Cómo voy? and compares today with before, then the last 30 minutes', () => {
    storesWith([120, 10, 5]);
    expect(screen.getByRole('heading', { name: '¿Cuánto mejoré?' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: '¿Cómo voy?' })).not.toBeInTheDocument();

    // Hoy (the default): every answer is today, so piel starts at 0.
    expect(screen.getByRole('button', { name: '✓ Hoy' })).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByText(/^En este tiempo: 3 respuestas, 100 % bien\. ¡Subiste en 1 tema!$/),
    ).toBeInTheDocument();
    const today = row().textContent!;
    expect(today).toMatch(/▲ \+\d+/);
    expect(today).toMatch(/0 % →/);

    // 30 min: the answer 2 hours ago is the starting point.
    fireEvent.click(screen.getByRole('button', { name: '30 min' }));
    expect(screen.getByRole('button', { name: '✓ 30 min' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/^En este tiempo: 2 respuestas/)).toBeInTheDocument();
    const half = row().textContent!;
    expect(half).toMatch(/▲ \+\d+/);
    expect(half).not.toMatch(/(^|\D)0 % →/);
    expect(within(row()).getByText(/^\d+ %$/).textContent).toBe(today.match(/→ (\d+ %)/)![1]);
  });

  it('opens on the first longer period with answers when today has none', () => {
    storesWith([24 * 60]); // yesterday
    expect(screen.getByRole('button', { name: '✓ 3 días' })).toHaveAttribute('aria-pressed', 'true');
    expect(row().textContent).toMatch(/▲ \+\d+/);
    fireEvent.click(screen.getByRole('button', { name: 'Hoy' }));
    expect(screen.getByText('No practicaste en este tiempo.')).toBeInTheDocument();
  });

  it('opens on Hoy, empty, when no period has answers', () => {
    storesWith([40 * 24 * 60]);
    expect(screen.getByRole('button', { name: '✓ Hoy' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('No practicaste en este tiempo.')).toBeInTheDocument();
  });
});
