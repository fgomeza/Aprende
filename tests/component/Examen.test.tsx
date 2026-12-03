import { fireEvent, render, screen, within } from '@testing-library/react';
import { Examen } from '@/components/screens/Examen';
import { index } from '@/domain/quiz';
import { build } from '@/domain/exam';
import { grade, topicScores } from '@/domain/stats';
import { resetExamSession, startSession } from '@/state/exam-session';
import { StoresProvider } from '@/state/StoresContext';
import { createStores } from '@/state/stores';

// "No entendí" uses the router, which isn't mounted in tests.
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: () => {} }) }));

afterEach(() => resetExamSession());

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

describe('<Examen> taking it', () => {
  it('marks answered circles without showing right or wrong', () => {
    const stores = createStores(null, { subjects: ['ciencias'], topicsOf: () => null });
    const topics = ['piel', 'salud'];
    const items = build(topics, 20, stores.progress);
    const e = items[0]!;
    // Question 1 answered wrong, question 2 is next.
    startSession({
      id: 'x',
      subject: 'ciencias',
      topics,
      items,
      answers: [
        {
          pid: e.pid,
          kind: e.kind,
          topic: e.topic,
          pts: 0,
          max: e.max,
          q: 'q',
          given: 'g',
          answer: 'a',
          why: '',
        },
      ],
      i: 1,
    });
    render(
      <StoresProvider stores={stores}>
        <Examen />
      </StoresProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: /Continuar mi examen/ }));
    const circles = within(screen.getByRole('list', { name: 'Preguntas del examen' })).getAllByRole(
      'listitem',
    );
    expect(circles[0]).toHaveClass('answered');
    expect(circles[0]).not.toHaveClass('wrong');
    expect(circles[0]).toHaveAttribute('aria-label', 'Pregunta 1: respondida');
    expect(circles[0]).toHaveTextContent('1');
    expect(circles[1]).toHaveClass('pending', 'now');
  });
});

describe('<Examen> report', () => {
  it('repeats the same exam, reshuffled', () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const stores = createStores(null, { subjects: ['ciencias'], topicsOf: () => null });
    const topics = ['piel', 'salud'];
    const items = build(topics, 20, stores.progress);
    // Every question answered, on the last one: continuing finishes it.
    startSession({
      id: 'x',
      subject: 'ciencias',
      topics,
      items,
      answers: items.map((e) => ({
        pid: e.pid,
        kind: e.kind,
        topic: e.topic,
        pts: 0,
        max: e.max,
        q: 'q',
        given: 'g',
        answer: 'a',
        why: '',
      })),
      i: items.length - 1,
    });
    render(
      <StoresProvider stores={stores}>
        <Examen />
      </StoresProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: /Continuar mi examen/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Repetir este examen' }));
    expect(screen.getByText(`Pregunta 1 de ${items.length}`)).toBeInTheDocument();
    expect(stores.history.exams()).toHaveLength(1);
  });
});
