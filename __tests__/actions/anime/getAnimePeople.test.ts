import { getAnimeCharacters } from '@/actions/anime/getAnimeCharacters';
import { getAnimeStaff } from '@/actions/anime/getAnimeStaff';

const page = { items: [], page: 2, hasNextPage: true, total: 500 };

describe('getAnimeCharacters / getAnimeStaff', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    global.fetch = jest.fn();
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('pide la página de personajes con revalidate de un día', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({ ok: true, json: async () => page });

    const result = await getAnimeCharacters(154587, 2);

    expect(result).toEqual(page);
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/anime/154587/characters?page=2'),
      expect.objectContaining({ method: 'GET', next: { revalidate: 86400 } })
    );
  });

  it('404 devuelve null', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({ ok: false, status: 404 });
    expect(await getAnimeCharacters(1, 1)).toBeNull();
  });

  it('400 (página fuera de rango) devuelve null en ambas acciones', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({ ok: false, status: 400 });
    expect(await getAnimeCharacters(1, 999)).toBeNull();
    expect(await getAnimeStaff(1, 999)).toBeNull();
  });

  it('otro error lanza', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({ ok: false, status: 500 });
    await expect(getAnimeCharacters(1, 1)).rejects.toThrow();
  });

  it('getAnimeStaff usa /staff', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({ ok: true, json: async () => page });

    await getAnimeStaff(154587, 1);

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/anime/154587/staff?page=1'),
      expect.objectContaining({ next: { revalidate: 86400 } })
    );
  });
});
