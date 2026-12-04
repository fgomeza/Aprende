import { render, screen } from '@testing-library/react';
import { Resultados } from '@/components/screens/Resultados';
import { Uso } from '@/components/screens/Uso';
import { index } from '@/domain/quiz';
import { StoresProvider } from '@/state/StoresContext';
import { createStores } from '@/state/stores';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: () => {} }) }));

// Thursday 3 Dec 2026, 18:00 local.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 3, 18));
});
afterEach(() => vi.useRealTimers());

function storesWithUse() {
  let now = new Date(2026, 11, 1, 17).getTime(); // Tuesday afternoon
  const stores = createStores(null, { subjects: ['ciencias', 'espanol'], topicsOf: () => null }, () => now);
  stores.usage.enter('ciencias', 'recordar');
  now += 9 * 60_000;
  stores.usage.mark();
  now = new Date(2026, 11, 3, 9).getTime(); // Thursday morning
  stores.usage.enter('ciencias', 'lectura');
  stores.usage.enter('espanol', 'recordar'); // another subject: not counted
  return stores;
}

describe('<Uso>', () => {
  it('summarizes this week and draws the three charts for the subject', () => {
    render(
      <StoresProvider stores={storesWithUse()}>
        <Uso subject="ciencias" />
      </StoresProvider>,
    );
    expect(
      screen.getByText(
        'Esta semana: 2 días · 11 min. Último día de uso: hoy. Último día sin usarla: ayer. Sesión media: 6 min.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /^Minutos cada día: 2 de 81 días con uso/ })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /semana del 30\/11\/2026 11 min$/ })).toBeInTheDocument();
    expect(
      screen.getByRole('img', {
        name: 'Minutos por día de la semana y hora: Martes tarde 10 min, Jueves mañana 1 min',
      }),
    ).toBeInTheDocument();
  });

  it('says so when there is no use yet', () => {
    render(
      <StoresProvider stores={createStores(null)}>
        <Uso subject="ciencias" />
      </StoresProvider>,
    );
    expect(screen.getByText('Todavía no hay datos de uso.')).toBeInTheDocument();
  });

  it('shows in Mis resultados', () => {
    const stores = storesWithUse();
    const pid = [...index().values()].find((e) => e.topic === 'piel')!.pid;
    stores.progress.record(pid, true);
    render(
      <StoresProvider stores={stores}>
        <Resultados />
      </StoresProvider>,
    );
    expect(screen.getByRole('heading', { name: '¿Cuándo uso Aprende?' })).toBeInTheDocument();
    expect(screen.getByText(/^Esta semana: 2 días/)).toBeInTheDocument();
  });
});
