import { fireEvent, render, screen } from '@testing-library/react';
import { ExamReport } from '@/components/screens/ExamReport';
import { index } from '@/domain/quiz';
import type { SavedExam } from '@/domain/types';
import { StoresProvider } from '@/state/StoresContext';
import { createStores } from '@/state/stores';

// "No entendí" uses the router, which isn't mounted in tests.
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: () => {} }) }));

// With Math.random fixed at 0 every shuffle is the same, so a question's right option can be
// worked out from its index entry.
beforeEach(() => {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

const quizPids = (sub: string) =>
  [...index().values()]
    .filter((e) => e.topic === 'piel' && e.sub === sub && e.kind === 'quiz')
    .map((e) => e.pid);

/** Question text → its right option's text. */
function answers() {
  const out = new Map<string, string>();
  for (const e of index().values()) {
    if (e.kind !== 'quiz') continue;
    const s = e.item.ask();
    out.set(s.q, s.choices.find((c) => c.id === s.answer)!.text);
  }
  return out;
}

const heading = () => screen.getByRole('heading', { level: 1 }).textContent!;
const stars = () => screen.getByRole('img', { name: /listas/ }).getAttribute('aria-label');
const reading = () => screen.queryByRole('button', { name: /Siguiente|A responder/ });
const back = () => screen.queryByRole('button', { name: /Volver a leer/ });
const firstCard = () => screen.queryByText(/ · 1 de \d+$/);

function readToEnd() {
  while (!screen.queryByRole('button', { name: /A responder/ })) {
    fireEvent.click(screen.getByRole('button', { name: /Siguiente/ }));
  }
  fireEvent.click(screen.getByRole('button', { name: /A responder/ }));
}

function pick(right: boolean) {
  const ok = answers().get(heading())!;
  expect(ok).toBeDefined();
  const choice = screen
    .getAllByRole('button')
    .filter((b) => b.classList.contains('choice'))
    .find((b) => (b.textContent === ok) === right)!;
  fireEvent.click(choice);
}

describe('<ExamReport> "Practicar mis errores"', () => {
  it('reads each subtopic first, can go back until answered, and reads again before a retry', () => {
    const [a1, a2] = quizPids('que-es');
    const [b1] = quizPids('tacto');
    const missed = (pid: string) => ({
      pid,
      kind: 'quiz' as const,
      topic: 'piel',
      pts: 0,
      max: 1,
      q: pid,
      given: '',
      answer: '',
      why: '',
    });
    // Interleaved on purpose: the round regroups them by subtopic.
    const exam: SavedExam = {
      date: '2026-12-03',
      topics: ['piel'],
      points: 0,
      max: 3,
      nota: 0,
      answers: [missed(a1!), missed(b1!), missed(a2!)],
    };
    const stores = createStores(null, { subjects: ['ciencias'], topicsOf: () => null });
    render(
      <StoresProvider stores={stores}>
        <ExamReport exam={exam} onAnother={() => {}} />
      </StoresProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Practicar mis errores' }));

    // The first subtopic's material, from its first card, with the stars above.
    expect(firstCard()).toBeInTheDocument();
    expect(stars()).toBe('0 de 3 listas');
    readToEnd();
    const q1 = heading();

    // Back to the material and forward again: the same question.
    fireEvent.click(back()!);
    expect(firstCard()).toBeInTheDocument();
    readToEnd();
    expect(heading()).toBe(q1);

    // Answered (wrong): no way back.
    pick(false);
    expect(back()).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Seguir/ }));

    // Same subtopic: straight to its next question.
    expect(reading()).toBeNull();
    pick(true);
    fireEvent.click(screen.getByRole('button', { name: /Seguir/ }));
    expect(stars()).toBe('1 de 3 listas');

    // Another subtopic: its material first.
    expect(firstCard()).toBeInTheDocument();
    readToEnd();
    pick(true);
    fireEvent.click(screen.getByRole('button', { name: /Seguir/ }));
    expect(stars()).toBe('2 de 3 listas');

    // The missed question comes back, after its material again.
    expect(firstCard()).toBeInTheDocument();
    readToEnd();
    expect(heading()).toBe(q1);
    pick(true);
    fireEvent.click(screen.getByRole('button', { name: /Seguir/ }));
    expect(screen.getByText('Acertaste 2 de 3 a la primera.')).toBeInTheDocument();
  });
});
