import { render, screen } from '@testing-library/react';
import { Line } from '@/components/ui/Line';

describe('<Line>', () => {
  it('renders the text and a read-aloud button labelled with it', () => {
    render(<Line as="h1" text="¿Qué quieres aprender?" />);
    expect(screen.getByRole('heading', { level: 1, name: '¿Qué quieres aprender?' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Escuchar: ¿Qué quieres aprender?' })).toBeInTheDocument();
  });
});
