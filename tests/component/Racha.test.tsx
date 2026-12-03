import { act, fireEvent, render, screen } from '@testing-library/react';
import { Racha } from '@/components/screens/Racha';
import { HomeMenu } from '@/components/screens/HomeMenu';
import { getTopic } from '@/content';
import { index } from '@/domain/quiz';
import { StoresProvider } from '@/state/StoresContext';
import { createStores } from '@/state/stores';
import { requestUpdateCheck } from '@/lib/update';

// "No entendí" and the idle timeout use the router, which isn't mounted in tests.
const push = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/lib/update', () => ({ requestUpdateCheck: vi.fn() }));

// With Math.random fixed at 0 every pick is the first candidate and every shuffle is the same, so
// a question's right option can be worked out from its index entry.
beforeEach(() => {
  vi.spyOn(Math, 'random').mockReturnValue(0);
});
afterEach(() => {
  vi.restoreAllMocks();
  push.mockClear();
  vi.mocked(requestUpdateCheck).mockClear();
});

function setup() {
  const stores = createStores(null, { subjects: ['ciencias'], topicsOf: () => null });
  render(
    <StoresProvider stores={stores}>
      <Racha />
    </StoresProvider>,
  );
  return stores;
}

/** Question text → its right option's text, as AskQuiz shows them under the fixed Math.random. */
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
const streak = () => screen.getByText(/Racha: \d+/).textContent;
const crumbs = () => screen.getByRole('navigation', { name: 'Dónde estás' }).textContent;
const subName = (topic: string, sub: string) => getTopic(topic)!.subs!.find((s) => s.id === sub)!.name;
const reading = () => screen.queryByRole('button', { name: /Siguiente|A responder/ });

function readToEnd() {
  while (!screen.queryByRole('button', { name: /A responder/ })) {
    fireEvent.click(screen.getByRole('button', { name: /Siguiente/ }));
  }
  fireEvent.click(screen.getByRole('button', { name: /A responder/ }));
}

function answer(right: boolean, key = answers()) {
  const q = heading();
  const ok = key.get(q)!;
  expect(ok).toBeDefined();
  const choice = screen
    .getAllByRole('button')
    .filter((b) => b.classList.contains('choice'))
    .find((b) => (b.textContent === ok) === right)!;
  fireEvent.click(choice);
  fireEvent.click(screen.getByRole('button', { name: /Seguir/ }));
  return q;
}

describe('<Racha>', () => {
  it('reads first, then asks; a wrong answer stays in the subtopic and comes back later', () => {
    const stores = setup();
    const key = answers();
    // Math.random = 0: the first subtopic is piel › que-es (3 questions), then piel › tacto.
    expect(streak()).toBe('🔥 Racha: 0');
    expect(reading()).toBeInTheDocument();
    expect(crumbs()).toContain('Ciencias');
    expect(crumbs()).toContain('La piel');
    expect(crumbs()).toContain(subName('piel', 'que-es'));
    readToEnd();

    answer(true, key);
    expect(streak()).toBe('🔥 Racha: 1');
    expect(stores.racha.best('ciencias')?.n).toBe(1);

    const missed = answer(false, key);
    // Still the same subtopic: its next question, not a new reading, and the streak is kept.
    expect(streak()).toBe('🔥 Racha: 1');
    expect(reading()).toBeNull();
    expect(crumbs()).toContain(subName('piel', 'que-es'));

    answer(true, key);
    // Its questions are done: a new subtopic to read.
    expect(reading()).toBeInTheDocument();
    expect(crumbs()).toContain(subName('piel', 'tacto'));
    readToEnd();
    for (let i = 0; i < 2; i++) answer(true, key);
    expect(streak()).toBe('🔥 Racha: 4');
    // After 3 other answers, the missed question is asked again, and the breadcrumb names its subtopic.
    expect(heading()).toBe(missed);
    expect(crumbs()).toContain(subName('piel', 'que-es'));

    fireEvent.click(screen.getByRole('button', { name: 'Terminar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Sí, terminar' }));
    expect(screen.getByRole('heading', { name: '¡Racha de 4!' })).toBeInTheDocument();
    expect(screen.getByText('🔥 4 ⭐ récord')).toBeInTheDocument();
    expect(stores.racha.runs('ciencias')).toHaveLength(1);
  });

  it('"Terminar" asks first; staying keeps the run going', () => {
    setup();
    readToEnd();
    answer(true);
    const q = heading();
    fireEvent.click(screen.getByRole('button', { name: 'Terminar' }));
    const dialog = screen.getByRole('alertdialog', { name: '¿Terminar tu racha?' });
    expect(dialog).toHaveTextContent('Si sales, tu racha de 1 termina.');
    expect(screen.getByRole('button', { name: 'Seguir aprendiendo' })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Seguir aprendiendo' }));
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(heading()).toBe(q);
    expect(streak()).toBe('🔥 Racha: 1');
    // Escape stays too.
    fireEvent.click(screen.getByRole('button', { name: 'Terminar' }));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(streak()).toBe('🔥 Racha: 1');
  });

  it('"Volver a leer" shows the material from the start, then the same question; not once answered', () => {
    setup();
    const back = () => screen.queryByRole('button', { name: /Volver a leer/ });
    readToEnd();
    answer(true);
    const q = heading();
    fireEvent.click(back()!);
    expect(screen.getByText(/^.* · 1 de \d+$/)).toBeInTheDocument();
    expect(crumbs()).toContain(subName('piel', 'que-es'));
    readToEnd();
    expect(heading()).toBe(q);
    expect(streak()).toBe('🔥 Racha: 1');
    const ok = answers().get(q)!;
    fireEvent.click(screen.getAllByRole('button').find((b) => b.textContent === ok)!);
    expect(back()).toBeNull();
  });

  it('every answer is saved as practice', () => {
    const stores = setup();
    readToEnd();
    answer(false);
    expect(stores.history.events()).toHaveLength(1);
    expect(stores.history.events()[0]![2]).toBe(0);
  });
});

describe('<HomeMenu> racha tile', () => {
  it('shows the record, or an invitation before any run', () => {
    const stores = createStores(null, { subjects: ['ciencias'], topicsOf: () => null });
    const subjects = [{ id: 'ciencias', label: 'Ciencias', emoji: '🔬', topics: [] }];
    const { unmount } = render(
      <StoresProvider stores={stores}>
        <HomeMenu subjects={subjects} />
      </StoresProvider>,
    );
    expect(screen.getByRole('link', { name: /Aprende y practica/ })).toHaveAttribute('href', '/racha');
    expect(screen.getByText(/Empieza tu racha/)).toBeInTheDocument();
    unmount();
    stores.racha.save('ciencias', 'r1', 12);
    render(
      <StoresProvider stores={stores}>
        <HomeMenu subjects={subjects} />
      </StoresProvider>,
    );
    expect(screen.getByText(/Tu récord: 12/)).toBeInTheDocument();
  });
});

describe('<Racha> left alone', () => {
  const MIN = 60_000;
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });
  const wait = (ms: number) =>
    act(() => {
      vi.advanceTimersByTime(ms);
    });
  const notice = () => screen.queryByRole('alertdialog', { name: '¿Sigues ahí?' });

  it('counts down after 24 idle minutes; a tap keeps the run', () => {
    setup();
    wait(24 * MIN - 1000);
    expect(notice()).toBeNull();
    wait(1000);
    expect(notice()!.textContent).toContain('Tu racha terminará en 60 segundos.');
    wait(30_000);
    expect(notice()!.textContent).toContain('en 30 segundos');
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Seguir aprendiendo' }));
    expect(notice()).toBeNull();
    wait(24 * MIN - 1000);
    expect(notice()).toBeNull();
    expect(push).not.toHaveBeenCalled();
  });

  it('after the minute, goes home and checks for an update', () => {
    setup();
    wait(25 * MIN);
    expect(push).toHaveBeenCalledWith('/');
    expect(requestUpdateCheck).toHaveBeenCalledTimes(1);
    wait(30 * MIN);
    expect(push).toHaveBeenCalledTimes(1);
  });

  it('ends at once when the app comes back after a long pause', () => {
    setup();
    act(() => {
      vi.setSystemTime(Date.now() + 3 * 60 * MIN);
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(push).toHaveBeenCalledWith('/');
  });

  it('does nothing once the run has ended', () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: 'Terminar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Sí, terminar' }));
    wait(30 * MIN);
    expect(notice()).toBeNull();
    expect(push).not.toHaveBeenCalled();
  });
});
