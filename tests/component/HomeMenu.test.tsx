import { fireEvent, render, screen } from '@testing-library/react';
import { HomeMenu, type HomeSubject } from '@/components/screens/HomeMenu';
import { index } from '@/domain/quiz';
import { StoresProvider } from '@/state/StoresContext';
import { createStores } from '@/state/stores';

const two: HomeSubject[] = [
  { id: 'ciencias', label: 'Ciencias', emoji: '🔬', topics: [{ id: 'piel', title: 'La piel', emoji: '🖐️' }] },
  {
    id: 'espanol',
    label: 'Español',
    emoji: '📚',
    topics: [{ id: 'silaba', title: 'La sílaba', emoji: '👏' }],
  },
];

function renderMenu(subjects: HomeSubject[], before?: (stores: ReturnType<typeof createStores>) => void) {
  const stores = createStores(null, { subjects: subjects.map((s) => s.id), topicsOf: () => null });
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

  it('each topic row shows its stars and % right, or "Sin datos"', () => {
    renderMenu(two.slice(0, 1));
    const row = screen.getByRole('link', { name: /La piel/ });
    expect(row).toHaveTextContent('Sin datos');
    expect(row.querySelector('.how-pct')).toHaveClass('how-pct', { exact: true });
  });

  it('a topic with answers shows its % right and stars', () => {
    const pid = [...index().values()].find((e) => e.topic === 'piel')!.pid;
    renderMenu(two.slice(0, 1), (stores) => stores.progress.record(pid, true));
    const row = screen.getByRole('link', { name: /La piel/ });
    expect(row).toHaveTextContent('100 %');
    expect(row.querySelector('.how-pct')).toHaveClass('ok');
    expect(screen.getByRole('img', { name: '3 de 3 estrellas' })).toBeInTheDocument();
  });
});
