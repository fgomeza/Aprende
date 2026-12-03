import { fireEvent, render, screen } from '@testing-library/react';
import { HomeMenu, type HomeSubject } from '@/components/screens/HomeMenu';
import { addDays, isoDay } from '@/domain/dates';
import { index } from '@/domain/quiz';
import { HOY_ENABLED } from '@/lib/features';
import { grade, stars, topicScores } from '@/domain/stats';
import { StoresProvider } from '@/state/StoresContext';
import { createStores } from '@/state/stores';
import { fakeStore } from '../unit/helpers';

const two: HomeSubject[] = [
  { id: 'ciencias', label: 'Ciencias', emoji: '🔬', topics: [{ id: 'piel', title: 'La piel', emoji: '🖐️' }] },
  {
    id: 'espanol',
    label: 'Español',
    emoji: '📚',
    topics: [{ id: 'silaba', title: 'La sílaba', emoji: '👏' }],
  },
];

function renderMenu(
  subjects: HomeSubject[],
  before?: (stores: ReturnType<typeof createStores>) => void,
  store: Parameters<typeof createStores>[0] = null,
) {
  const stores = createStores(store, { subjects: subjects.map((s) => s.id), topicsOf: () => null });
  before?.(stores);
  render(
    <StoresProvider stores={stores}>
      <HomeMenu subjects={subjects} />
    </StoresProvider>,
  );
  return stores;
}

describe('<HomeMenu>', () => {
  it('with one subject there is no switch, only its topics', () => {
    renderMenu(two.slice(0, 1));
    expect(screen.queryByRole('group', { name: 'Materia' })).toBeNull();
    expect(screen.getByRole('link', { name: /La piel/ })).toBeInTheDocument();
  });

  it('switching subject shows its topics and saves the choice', () => {
    const stores = renderMenu(two);
    const espanol = screen.getByRole('button', { name: /Español/ });
    expect(espanol).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('link', { name: /La piel/ })).toBeInTheDocument();
    fireEvent.click(espanol);
    expect(espanol).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('link', { name: /La sílaba/ })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /La piel/ })).toBeNull();
    expect(stores.subject.get()).toBe('espanol');
  });

  it.skipIf(HOY_ENABLED)('with Hoy off, Repaso de hoy is a home tile', () => {
    renderMenu(two.slice(0, 1));
    expect(screen.getByRole('link', { name: /Repaso de hoy/ })).toHaveAttribute('href', '/repaso');
  });

  it('each topic row shows its stars and % right, or "Sin datos"', () => {
    renderMenu(two.slice(0, 1));
    const row = screen.getByRole('link', { name: /La piel/ });
    expect(row).toHaveTextContent('Sin datos');
    expect(row.querySelector('.how-pct')).toHaveClass('how-pct', { exact: true });
  });

  it('a topic with one right answer shows its expected grade, not 100 %', () => {
    const pid = [...index().values()].find((e) => e.topic === 'piel')!.pid;
    const stores = renderMenu(two.slice(0, 1), (st) => st.progress.record(pid, true));
    const p = topicScores(stores.history.events(), index(), ['piel'], stores.history.today()).piel!.pct!;
    expect(p).toBeGreaterThan(0);
    expect(p).toBeLessThan(65);
    const row = screen.getByRole('link', { name: /La piel/ });
    expect(row).toHaveTextContent(`${p} %`);
    expect(row.querySelector('.how-pct')).toHaveClass(grade(p)!);
    expect(screen.getByRole('img', { name: `${stars(p)} de 3 estrellas` })).toBeInTheDocument();
    expect(row).not.toHaveTextContent('Repasar');
  });

  it('a topic not practiced for 14 days says "Repasar"', () => {
    const pid = [...index().values()].find((e) => e.topic === 'piel')!.pid;
    const old = addDays(isoDay(), -14);
    renderMenu(
      two.slice(0, 1),
      undefined,
      fakeStore({ 'aprende.log.v1': JSON.stringify({ v: 1, e: [[old, pid, 1, 'p']] }) }),
    );
    expect(screen.getByRole('link', { name: /La piel/ })).toHaveTextContent('🕒 Repasar');
  });
});
