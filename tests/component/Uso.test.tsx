import { fireEvent, render, screen } from '@testing-library/react';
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
        name: 'Minutos por día de la semana y hora: Martes 12 PM – 6 PM 10 min, Jueves 6 AM – 12 PM 1 min',
      }),
    ).toBeInTheDocument();
  });

  it('switches every chart to this year', () => {
    render(
      <StoresProvider stores={storesWithUse()}>
        <Uso subject="ciencias" />
      </StoresProvider>,
    );
    expect(screen.getByRole('button', { name: '✓ 12 semanas' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByText(/\(últimas 12 semanas\)$/)).toHaveLength(3);
    fireEvent.click(screen.getByRole('button', { name: 'Este año' }));
    expect(screen.getByRole('button', { name: '✓ Este año' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByText(/\(este año\)$/)).toHaveLength(3);
    // 1 Jan to 3 Dec 2026.
    expect(screen.getByRole('img', { name: /^Minutos cada día: 2 de 337 días con uso/ })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /^Minutos cada semana: semana del 29\/12\/2025 0 min,.*11 min$/ })).toBeInTheDocument();
  });

  it('draws the last 24 hours as a day schedule, with breaks', () => {
    let now = new Date(2026, 11, 2, 20).getTime(); // Wednesday evening
    const stores = createStores(null, { subjects: ['ciencias'], topicsOf: () => null }, () => now);
    stores.usage.enter('ciencias', 'lectura');
    now += 5 * 60_000;
    stores.usage.enter('ciencias', 'recordar');
    now += 3 * 60_000;
    stores.usage.mark();
    now = new Date(2026, 11, 3, 17, 30).getTime(); // Thursday, 21 h later
    stores.usage.enter('ciencias', 'unir');
    now = new Date(2026, 11, 3, 18).getTime();
    render(
      <StoresProvider stores={stores}>
        <Uso subject="ciencias" />
      </StoresProvider>,
    );
    expect(
      screen.getByText('2 sesiones · 10 min · descanso más largo 21 h 21 min.'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('img', {
        name:
          'Últimas 24 horas: 8:00 PM – 8:09 PM: Lecturas 5 min, Recordar 4 min; descanso 21 h 21 min; ' +
          '5:30 PM – 5:31 PM: Une con una línea 1 min',
      }),
    ).toBeInTheDocument();
    // Rows from 8 PM Wednesday to 6 PM Thursday, to scale.
    const hours = [...document.querySelectorAll('svg.day text.axis')].map((t) => t.textContent);
    expect(hours.filter((h) => / [AP]M$/.test(h ?? ''))).toHaveLength(23);
    expect(screen.getByText('Descanso 21 h 21 min')).toBeInTheDocument();
    // 5 minutes is too narrow for more than the emoji.
    expect(screen.getByText('📜')).toBeInTheDocument();
    for (const name of ['Lecturas', 'Recordar', 'Une con una línea']) expect(screen.getByText(name)).toBeInTheDocument();
    expect(screen.queryByText('Ver como lista')).not.toBeInTheDocument();
  });

  it('puts several activities of one hour side by side, each its own colour', () => {
    let now = new Date(2026, 11, 3, 14).getTime();
    const stores = createStores(null, { subjects: ['ciencias'], topicsOf: () => null }, () => now);
    for (const act of ['examen', 'racha', 'conocer', 'recordar']) {
      stores.usage.enter('ciencias', act);
      for (let i = 0; i < 3; i++) {
        now += 5 * 60_000;
        stores.usage.mark();
      }
    }
    now = new Date(2026, 11, 3, 18).getTime();
    render(
      <StoresProvider stores={stores}>
        <Uso subject="ciencias" />
      </StoresProvider>,
    );
    const segs = [...document.querySelectorAll('svg.day rect.seg')].map((r) => r.getAttribute('class'));
    expect(new Set(segs).size).toBe(4);
    const labels = [...document.querySelectorAll('svg.day text.seg-label')].map((t) => t.textContent);
    expect(labels).toEqual(['📝 15 min', '🔥 15 min', '📖 15 min', '🧠 16 min']); // the last run gets the session's extra minute
  });

  it('says when the last 24 hours have no use', () => {
    let now = new Date(2026, 11, 1, 17).getTime(); // Tuesday
    const stores = createStores(null, { subjects: ['ciencias'], topicsOf: () => null }, () => now);
    stores.usage.enter('ciencias', 'recordar');
    now = new Date(2026, 11, 3, 18).getTime(); // Thursday
    render(
      <StoresProvider stores={stores}>
        <Uso subject="ciencias" />
      </StoresProvider>,
    );
    expect(screen.getByText('Sin uso en las últimas 24 horas.')).toBeInTheDocument();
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
