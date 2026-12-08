import { refreshAnimeTranslation } from "@/actions/anime/refreshAnimeTranslation";
import { getAnimeById } from "@/actions/anime/getAnimeById";
import { getAnimeByMalId } from "@/actions/anime/getAnimeByMalId";
import { updateTag } from "next/cache";

jest.mock("next/cache", () => ({ updateTag: jest.fn() }));
jest.mock("@/actions/anime/getAnimeById", () => ({ getAnimeById: jest.fn() }));
jest.mock("@/actions/anime/getAnimeByMalId", () => ({ getAnimeByMalId: jest.fn() }));

const cachedById = getAnimeById as jest.Mock;
const cachedByMal = getAnimeByMalId as jest.Mock;
const updateTagMock = updateTag as jest.Mock;

describe("refreshAnimeTranslation", () => {
    const originalEnv = process.env;

    beforeEach(() => {
        jest.resetAllMocks();
        process.env = { ...originalEnv, BACKEND_URL: "http://localhost:8080" };
        global.fetch = jest.fn();
    });

    afterAll(() => {
        process.env = originalEnv;
    });

    it("expira los caches pendientes cuando la traducción ya está lista", async () => {
        cachedById.mockResolvedValue({ id: 21, description: "A boy", descriptionTranslationPending: true });
        cachedByMal.mockResolvedValue({ id: 21, description: "A boy", descriptionTranslationPending: true });
        (global.fetch as jest.Mock).mockResolvedValue({ ok: true, json: async () => ({ descriptionTranslated: true }) });

        await expect(refreshAnimeTranslation(21, 5)).resolves.toBe(true);

        expect(global.fetch).toHaveBeenCalledWith("http://localhost:8080/api/v1/anime/21", { cache: "no-store" });
        expect(updateTagMock).toHaveBeenCalledWith("anime:a-21");
        expect(updateTagMock).toHaveBeenCalledWith("anime:m-5");
    });

    it("no expira nada si la traducción sigue sin estar", async () => {
        cachedById.mockResolvedValue({ id: 21, description: "A boy", descriptionTranslationPending: true });
        (global.fetch as jest.Mock).mockResolvedValue({ ok: true, json: async () => ({ descriptionTranslated: false }) });

        await expect(refreshAnimeTranslation(21, null)).resolves.toBe(false);
        expect(updateTagMock).not.toHaveBeenCalled();
    });

    it("no toca el backend ni el cache si lo cacheado ya está traducido", async () => {
        cachedById.mockResolvedValue({ id: 21, descriptionTranslated: true, descriptionTranslationPending: false });
        cachedByMal.mockResolvedValue({ id: 21, descriptionTranslated: true, descriptionTranslationPending: false });

        await expect(refreshAnimeTranslation(21, 5)).resolves.toBe(true);
        expect(global.fetch).not.toHaveBeenCalled();
        expect(updateTagMock).not.toHaveBeenCalled();
    });

    it("ignora el cache por MAL id si es de otro anime", async () => {
        cachedById.mockResolvedValue({ id: 21, descriptionTranslationPending: false });
        cachedByMal.mockResolvedValue({ id: 99, description: "A boy", descriptionTranslationPending: true });

        await expect(refreshAnimeTranslation(21, 5)).resolves.toBe(false);
        expect(updateTagMock).not.toHaveBeenCalled();
    });

    it("trata como pendiente una copia cacheada sin el campo (respuesta del backend anterior)", async () => {
        cachedById.mockResolvedValue({ id: 21, description: "A boy", descriptionTranslated: false });
        (global.fetch as jest.Mock).mockResolvedValue({ ok: true, json: async () => ({ descriptionTranslated: true }) });

        await expect(refreshAnimeTranslation(21, null)).resolves.toBe(true);
        expect(updateTagMock).toHaveBeenCalledWith("anime:a-21");
    });

    it("rechaza ids inválidos", async () => {
        await expect(refreshAnimeTranslation(-1, null)).resolves.toBe(false);
        await expect(refreshAnimeTranslation(1.5, null)).resolves.toBe(false);
        expect(cachedById).not.toHaveBeenCalled();
    });

    it("devuelve false si el backend falla", async () => {
        cachedById.mockResolvedValue({ id: 21, description: "A boy", descriptionTranslationPending: true });
        (global.fetch as jest.Mock).mockRejectedValue(new Error("down"));
        jest.spyOn(console, "error").mockImplementation(() => {});

        await expect(refreshAnimeTranslation(21, null)).resolves.toBe(false);
    });
});
