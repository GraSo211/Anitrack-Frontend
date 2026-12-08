import { render, screen } from '@testing-library/react';
import AnimeStatus from '@/components/anime-general/info/AnimeStatus';

describe('AnimeStatus Component', () => {
  it.each([
    ['RELEASING', 'En emisión', 'releasing'],
    ['FINISHED', 'Finalizado', 'finished'],
    ['NOT_YET_RELEASED', 'Próximamente', 'upcoming'],
    ['CANCELLED', 'Cancelado', 'cancelled'],
    ['HIATUS', 'En pausa', 'paused'],
  ])('%s se muestra como "%s" con el color de estado %s', (status, label, token) => {
    render(<AnimeStatus status={status} />);

    const badge = screen.getByRole('status', { name: `Estado: ${label}` });
    expect(badge).toHaveTextContent(label);
    expect(badge).toHaveClass(`text-anime-${token}`);
  });

  it('no renderiza nada para un estado desconocido', () => {
    const { container } = render(<AnimeStatus status="UNKNOWN" />);

    expect(container.firstChild).toBeNull();
  });

  it('es una pastilla redondeada con borde', () => {
    render(<AnimeStatus status="FINISHED" />);

    const badge = screen.getByRole('status');
    expect(badge).toHaveClass('rounded-full');
    expect(badge).toHaveClass('border');
  });

  it('solo el estado en emision late por defecto', () => {
    const { container, rerender } = render(<AnimeStatus status="RELEASING" />);
    expect(container.querySelector('.animate-pulse')).toBeInTheDocument();

    rerender(<AnimeStatus status="FINISHED" />);
    expect(container.querySelector('.animate-pulse')).not.toBeInTheDocument();
  });

  it('showPulse pisa el valor por defecto', () => {
    const { container, rerender } = render(<AnimeStatus status="FINISHED" showPulse />);
    expect(container.querySelector('.animate-pulse')).toBeInTheDocument();

    rerender(<AnimeStatus status="RELEASING" showPulse={false} />);
    expect(container.querySelector('.animate-pulse')).not.toBeInTheDocument();
  });
});
