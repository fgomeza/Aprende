import { fireEvent, render, screen, within } from '@testing-library/react';
import { EntryQuestion } from '@/components/ask/EntryQuestion';
import { Refrigerador } from '@/components/ask/Refrigerador';
import { Ficha } from '@/components/activities/Ficha';
import { Unir } from '@/components/activities/Unir';
import { getTopic } from '@/content';
import { pool } from '@/domain/quiz';
import { StoresProvider } from '@/state/StoresContext';
import { createStores } from '@/state/stores';

// "No entendí" uses the router, which isn't mounted in tests.
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

function withStores(ui: React.ReactNode) {
  const stores = createStores(null, { subjects: ['hogar'], topicsOf: () => null });
  render(<StoresProvider stores={stores}>{ui}</StoresProvider>);
  return stores;
}
const conservar = getTopic('conservar')!;
const refri = conservar.sort!.find((s) => s.layout === 'refri')!;
const zone = (name: string) => screen.getByRole('button', { name: new RegExp(`^${name}`) });

describe('<Refrigerador>', () => {
  it('works food → zone and zone → food; a miss is recorded once and the food waits', () => {
    const stores = withStores(<Refrigerador topic={conservar} set={refri} />);
    const tray = screen.getByLabelText('Alimentos por guardar');
    const foods = within(tray)
      .getAllByRole('button')
      .filter((b) => !b.className.includes('speak'));
    expect(foods).toHaveLength(7);
    const item = (b: HTMLElement) => refri.items.find((i) => i[1] === b.textContent)!;
    const names = new Map(refri.groups);

    // food → wrong zone: the rule of the tapped zone, the food waits.
    const first = foods[0]!;
    const a = item(first);
    const wrong = refri.groups.find((g) => g[0] !== a[2])!;
    fireEvent.click(first);
    expect(first).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(zone(wrong[1]));
    expect(screen.getByText(new RegExp(`Casi. ${wrong[1]}: `))).toBeInTheDocument();
    expect(stores.progress.get(`conservar.sort.refri.${a[0]}`)).toMatchObject({ seen: 1, missed: 1 });
    expect(within(tray).getByRole('button', { name: new RegExp(`^${a[1]}`) })).toBeDisabled();

    // zone → food, right: placed, and the waiting food can be tried again.
    const second = foods[1]!;
    const b = item(second);
    fireEvent.click(zone(names.get(b[2])!));
    fireEvent.click(second);
    expect(screen.getByText(`¡Muy bien! ${b[1]}: ${names.get(b[2])}.`)).toBeInTheDocument();
    expect(within(tray).getByRole('button', { name: new RegExp(`^${a[1]}`) })).toBeEnabled();

    // The retry is right but not recorded again.
    fireEvent.click(within(tray).getByRole('button', { name: new RegExp(`^${a[1]}`) }));
    fireEvent.click(zone(names.get(a[2])!));
    expect(stores.progress.get(`conservar.sort.refri.${a[0]}`)).toMatchObject({ seen: 1, missed: 1 });
  });

  it('asked alone, the zones keep their order', () => {
    const e = pool(conservar).find((x) => x.pid === 'conservar.sort.refri.jugo')!;
    render(<EntryQuestion entry={e} />);
    const groups = screen.getAllByRole('button').filter((b) => b.className.includes('group'));
    expect(groups.map((g) => g.textContent)).toEqual(refri.groups.map((g) => g[1]));
  });
});

describe('<Unir>', () => {
  it('joins a right pair, and a wrong one says what the left card goes with', () => {
    const prof = getTopic('profesiones')!;
    const stores = withStores(<Unir topic={prof} />);
    fireEvent.click(screen.getByRole('button', { name: 'Profesión y lo que hace' }));
    const set = prof.match![0]!;
    const cols = document.querySelectorAll('.match-col');
    const left = within(cols[0] as HTMLElement)
      .getAllByRole('button')
      .filter((b) => b.className.includes('match-card'));
    const pairOf = (text: string) => set.pairs.find((p) => p[1] === text)!;
    const p = pairOf(left[0]!.textContent!);
    const other = set.pairs.find((x) => x !== p && screen.queryByRole('button', { name: x[2] }))!;
    fireEvent.click(left[0]!);
    fireEvent.click(screen.getByRole('button', { name: other[2] }));
    expect(screen.getByText(`Casi. ${p[1]}: ${p[2]}.`)).toBeInTheDocument();
    expect(stores.progress.get(`profesiones.par.que-hace.${p[0]}`)).toMatchObject({ seen: 1, missed: 1 });
    // Right side first this time.
    fireEvent.click(screen.getByRole('button', { name: p[2] }));
    fireEvent.click(screen.getByRole('button', { name: p[1] }));
    expect(screen.getByText(`¡Muy bien! ${p[1]}: ${p[2]}.`)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: p[1] })).toBeNull();
    expect(stores.progress.get(`profesiones.par.que-hace.${p[0]}`)).toMatchObject({ seen: 1, missed: 1 });
  });
});

describe('<Ficha>', () => {
  it('fills the three rows in any order and shows the full card', () => {
    const t = getTopic('caracteristicas')!;
    const stores = withStores(<Ficha topic={t} />);
    const food = screen.getByRole('heading', { level: 1 }).textContent!;
    for (const label of ['Tamaño', 'Color', 'Sabor']) {
      const row = screen.getByRole('region', { name: label });
      const b = within(row)
        .getAllByRole('button')
        .find((x) => x.className.includes('choice'))!;
      fireEvent.click(b);
      expect(
        within(row)
          .queryAllByRole('button')
          .filter((x) => x.className.includes('choice')),
      ).toHaveLength(0);
    }
    expect(screen.getByRole('button', { name: 'Otra ficha ➜' })).toBeInTheDocument();
    const id = t.quiz.find((q) => !('vf' in q) && q.ficha?.[0] === food && q.ficha[1] === 'Sabor')!.id;
    expect(stores.progress.get(`caracteristicas.${id}`).seen).toBe(1);
  });
});

describe('Respuesta corta', () => {
  const e = pool(getTopic('conservar')!).find((x) => x.pid === 'conservar.congelador')!;
  it('in practice it has no options and reveals every accepted answer', () => {
    render(<EntryQuestion entry={e} />);
    expect(screen.getByText('Respuesta corta')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '👀 Ver respuesta' }));
    expect(screen.getByText(/^Carnes, pollo, pescado, helados, hielo/)).toBeInTheDocument();
  });
  it('in the exam it is a multiple choice', () => {
    render(<EntryQuestion entry={e} exam />);
    expect(screen.queryByText('Respuesta corta')).toBeNull();
    expect(screen.getAllByRole('button').filter((b) => b.className.includes('choice'))).toHaveLength(3);
  });
});
