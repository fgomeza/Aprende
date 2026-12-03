import { render, screen } from '@testing-library/react';
import { AskOrder } from '@/components/ask/AskOrder';
import { AskQuiz } from '@/components/ask/AskQuiz';
import { EntryQuestion } from '@/components/ask/EntryQuestion';
import { getReading, getTopic } from '@/content';
import { pool, quizItems } from '@/domain/quiz';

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

describe('<AskOrder> with a reading', () => {
  it('shows the story the sequence comes from', () => {
    const t = getTopic('textos')!;
    const set = t.order!.find((o) => o.id === 'topito')!;
    render(<AskOrder set={set} reading={getReading('textos', set.reading)} />);
    expect(screen.getByText('📖 Lectura: Topito, el conejo')).toBeInTheDocument();
    expect(screen.getByText('Había una vez un pequeño conejo llamado Topito.')).toBeVisible();
  });
});

describe('<EntryQuestion> (Examen, Mezclado, Repaso)', () => {
  it('a story sequence and a story question both show the story', () => {
    const entries = pool(getTopic('textos')!);
    for (const pid of ['textos.orden.topito', 'textos.topito-cae']) {
      const { unmount } = render(<EntryQuestion entry={entries.find((e) => e.pid === pid)!} />);
      expect(screen.getByText('Había una vez un pequeño conejo llamado Topito.'), pid).toBeVisible();
      unmount();
    }
  });
});
