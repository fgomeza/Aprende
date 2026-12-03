import { render, screen } from '@testing-library/react';
import { AskQuiz } from '@/components/ask/AskQuiz';
import { getTopic } from '@/content';
import { quizItems } from '@/domain/quiz';

const item = (topic: string, id: string) =>
  quizItems(getTopic(topic)!).find((i) => i.pid === `${topic}.${id}`)!;

describe('<AskQuiz>', () => {
  it('shows the text of a reading question, open by default', () => {
    render(<AskQuiz item={item('lectura', 'luly-paso')} />);
    expect(screen.getByText('📖 Lectura: Luly, la luciérnaga')).toBeInTheDocument();
    expect(screen.getByText('Luly se puso a llorar.')).toBeVisible();
  });

  it('a spelling question reads its instruction, not the word, and options have no 🔊', () => {
    render(<AskQuiz item={item('ortografia', 'pinguino')} />);
    expect(
      screen.getByRole('button', { name: 'Escuchar: Escoge la sílaba que falta en la palabra.' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Escuchar: .*pin/ })).toBeNull();
    expect(screen.getAllByRole('button', { name: /^Escuchar/ })).toHaveLength(1);
  });
});
