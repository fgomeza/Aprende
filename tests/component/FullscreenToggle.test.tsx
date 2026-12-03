import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FullscreenToggle } from '@/components/FullscreenToggle';

function stubApi(enabled: boolean) {
  let current: Element | null = null;
  Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, get: () => enabled });
  Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => current });
  const request = vi.fn(async () => {
    current = document.documentElement;
    document.dispatchEvent(new Event('fullscreenchange'));
  });
  const exit = vi.fn(async () => {
    current = null;
    document.dispatchEvent(new Event('fullscreenchange'));
  });
  document.documentElement.requestFullscreen = request;
  document.exitFullscreen = exit;
  window.matchMedia = vi.fn(() => ({ matches: false }) as MediaQueryList);
  return { request, exit };
}

describe('<FullscreenToggle>', () => {
  it('is hidden where the Fullscreen API is missing (iPhone)', () => {
    stubApi(false);
    render(<FullscreenToggle />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('enters and leaves full screen, following the browser state', async () => {
    const { request, exit } = stubApi(true);
    render(<FullscreenToggle />);
    await userEvent.click(screen.getByRole('button', { name: 'Pantalla completa' }));
    expect(request).toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Salir de pantalla completa' }));
    expect(exit).toHaveBeenCalled();
    await act(async () => {});
    expect(screen.getByRole('button', { name: 'Pantalla completa' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });
});
