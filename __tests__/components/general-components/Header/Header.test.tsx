import { render, screen } from '@testing-library/react';
import Header from '@/components/general-components/Header/Header';

// Mock zustand
jest.mock('@/stores/sidebar', () => ({
  useSidebarStore: jest.fn(),
}));

// Mock next/link
jest.mock('next/link', () => {
  return function MockLink({ children, href }: { children: React.ReactNode; href: string }) {
    return <a href={href}>{children}</a>;
  };
});

// Mock Search component
jest.mock('@/components/general-components/Header/Search', () => {
  return function MockSearch() {
    return <div data-testid="search">Search</div>;
  };
});

// Mock IoMenu icon
jest.mock('react-icons/io5', () => ({
  IoMenu: () => <div data-testid="menu-icon">Menu</div>,
}));

import { useSidebarStore } from '@/stores/sidebar';
import { useSessionStore } from '@/stores/session';
import { act, waitFor } from '@testing-library/react';

describe('Header Component', () => {
  beforeEach(() => {
    (useSidebarStore as unknown as jest.Mock).mockImplementation((selector) =>
      selector({ toggle: jest.fn() })
    );
  });

  it('should render logo', () => {
    render(<Header isAuthenticated={false} />);

    expect(screen.getByText('Anitrack')).toBeInTheDocument();
  });

  it('should render login link when not authenticated', () => {
    render(<Header isAuthenticated={false} />);

    expect(screen.getByText('Iniciar sesión')).toBeInTheDocument();
  });

  it('should render profile link when authenticated', () => {
    render(<Header isAuthenticated={true} />);

    expect(screen.getByText('Mi Perfil')).toBeInTheDocument();
  });

  it('should render navigation links', () => {
    render(<Header isAuthenticated={false} />);

    expect(screen.getByText('Animes')).toBeInTheDocument();
    expect(screen.getByText('En emisión')).toBeInTheDocument();
  });

  it('muestra Recomendaciones solo con sesión', () => {
    const { rerender } = render(<Header isAuthenticated={false} />);
    expect(screen.queryByText('Recomendaciones')).not.toBeInTheDocument();

    rerender(<Header isAuthenticated={true} />);
    expect(screen.getByText('Recomendaciones').closest('a')).toHaveAttribute('href', '/recomendaciones');
  });

  it('should render search on large screens', () => {
    render(<Header isAuthenticated={false} />);

    expect(screen.getByTestId('search')).toBeInTheDocument();
  });

  it('should have correct link hrefs', () => {
    render(<Header isAuthenticated={false} />);

    expect(screen.getByText('Anitrack').closest('a')).toHaveAttribute('href', '/');
    expect(screen.getByText('Animes').closest('a')).toHaveAttribute('href', '/animes');
  });

  describe('sin prop isAuthenticated (sesion consultada en el cliente)', () => {
    const originalFetch = global.fetch;
    afterEach(() => {
      global.fetch = originalFetch;
      act(() => useSessionStore.setState({ status: 'loading' }));
    });

    const mockSession = (authenticated: boolean) => {
      global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ authenticated }) }) as unknown as typeof fetch;
    };

    it('no muestra ni login ni perfil mientras carga', async () => {
      let respond: (value: unknown) => void = () => {};
      global.fetch = jest.fn(() => new Promise((resolve) => (respond = resolve))) as unknown as typeof fetch;
      render(<Header />);
      expect(screen.queryByText('Iniciar sesión')).not.toBeInTheDocument();
      expect(screen.queryByText('Mi Perfil')).not.toBeInTheDocument();
      await waitFor(() => expect(global.fetch).toHaveBeenCalled());
      respond({ ok: true, json: async () => ({ authenticated: false }) });
      await waitFor(() => expect(screen.getByText('Iniciar sesión')).toBeInTheDocument());
    });

    it('muestra el login si /api/session dice que no hay sesion', async () => {
      mockSession(false);
      render(<Header />);
      await waitFor(() => expect(screen.getByText('Iniciar sesión')).toBeInTheDocument());
      expect(global.fetch).toHaveBeenCalledWith('/api/session', expect.anything());
    });

    it('muestra el perfil si hay sesion', async () => {
      mockSession(true);
      render(<Header />);
      await waitFor(() => expect(screen.getByText('Mi Perfil')).toBeInTheDocument());
    });
  });
});
