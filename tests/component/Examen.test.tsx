import { fireEvent, render, screen, within } from '@testing-library/react';
import { Examen } from '@/components/screens/Examen';
import { index } from '@/domain/quiz';
import { grade, topicScores } from '@/domain/stats';
import { StoresProvider } from '@/state/StoresContext';
import { createStores } from '@/state/stores';

describe('<Examen> setup', () => {
  it('lists the topics with their grades, as toggles', () => {
    const stores = createStores(null, { subjects: ['ciencias'], topicsOf: () => null });
    const pid = [...index().values()].find((e) => e.topic === 'piel')!.pid;
    stores.progress.record(pid, true);
    render(
      <StoresProvider stores={stores}>
        <Examen />
      </StoresProvider>,
    );
    const group = screen.getByRole('group', { name: 'Temas del examen' });
    const piel = within(group)
      .getAllByRole('button')
      .find((b) => b.hasAttribute('aria-pressed') && b.textContent?.includes('La piel'))!;
    expect(piel).toBeDefined();
    const p = topicScores(stores.history.events(), index(), ['piel'], stores.history.today()).piel!.pct!;
    expect(piel).toHaveTextContent(`${p} %`);
    expect(piel.querySelector('.how-pct')).toHaveClass(grade(p)!);
    expect(piel).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(piel);
    expect(piel).toHaveAttribute('aria-pressed', 'true');
    expect(piel).toHaveTextContent('✓');
    expect(within(group).getAllByText('Sin datos').length).toBeGreaterThan(0);
  });
});
