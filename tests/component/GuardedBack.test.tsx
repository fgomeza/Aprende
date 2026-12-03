import { fireEvent, render, screen, within } from '@testing-library/react';
import { Examen } from '@/components/screens/Examen';
import { GuardedBack } from '@/components/ui/GuardedBack';
import { resetExamSession } from '@/state/exam-session';
import { StoresProvider } from '@/state/StoresContext';
import { createStores } from '@/state/stores';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

beforeEach(() => {
  push.mockClear();
  resetExamSession();
});

function setup() {
  const stores = createStores(null, { subjects: ['ciencias'], topicsOf: () => null });
  render(
    <StoresProvider stores={stores}>
      <GuardedBack href="/" label="Inicio" />
      <Examen />
    </StoresProvider>,
  );
}

const inicio = () => screen.getByRole('link', { name: '⬅ Inicio' });

function startExam() {
  const group = screen.getByRole('group', { name: 'Temas del examen' });
  const toggles = within(group)
    .getAllByRole('button')
    .filter((b) => b.hasAttribute('aria-pressed'));
  fireEvent.click(toggles[0]!);
  fireEvent.click(toggles[1]!);
  fireEvent.click(screen.getByRole('button', { name: 'Empezar examen ➜' }));
}

describe('<GuardedBack> on Examen', () => {
  it('leaves without asking before the exam starts', () => {
    setup();
    // A plain link: the click isn't stopped, so nothing asks.
    expect(fireEvent.click(inicio())).toBe(true);
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });

  it('asks while taking the exam; staying keeps it, leaving goes home', () => {
    setup();
    startExam();
    expect(screen.getByText(/Pregunta 1 de \d+/)).toBeInTheDocument();

    expect(fireEvent.click(inicio())).toBe(false);
    const dialog = screen.getByRole('alertdialog', { name: '¿Salir del examen?' });
    expect(dialog).toHaveTextContent(/Llevas 0 de \d+ preguntas/);
    fireEvent.click(screen.getByRole('button', { name: 'Seguir con el examen' }));
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(screen.getByText(/Pregunta 1 de \d+/)).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();

    fireEvent.click(inicio());
    fireEvent.click(screen.getByRole('button', { name: 'Sí, salir' }));
    expect(push).toHaveBeenCalledWith('/');
  });
});
