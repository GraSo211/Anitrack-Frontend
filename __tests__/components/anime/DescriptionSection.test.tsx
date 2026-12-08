import { render, screen, fireEvent, act } from "@testing-library/react";
import DescriptionSection from "@/components/anime/DescriptionSection";
import { refreshAnimeTranslation } from "@/actions/anime/refreshAnimeTranslation";

const refresh = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
jest.mock("@/actions/anime/refreshAnimeTranslation", () => ({ refreshAnimeTranslation: jest.fn() }));

const refreshMock = refreshAnimeTranslation as jest.Mock;

describe("DescriptionSection", () => {
    it("sin original no muestra aviso ni botón", () => {
        render(<DescriptionSection description="A boy<br>wants" />);
        expect(screen.getByText(/A boy/)).toBeInTheDocument();
        expect(screen.queryByText("Traducción automática")).not.toBeInTheDocument();
        expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("con traducción alterna entre traducción y original", () => {
        render(<DescriptionSection description="Un chico &amp; rey" original="A boy &amp; king" />);
        expect(screen.getByText("Un chico & rey")).toBeInTheDocument();
        expect(screen.getByText("Traducción automática")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Ver original" }));
        expect(screen.getByText("A boy & king")).toBeInTheDocument();
        expect(screen.getByText("Original en inglés")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Ver traducción" }));
        expect(screen.getByText("Un chico & rey")).toBeInTheDocument();
    });

    describe("con traducción pendiente", () => {
        beforeEach(() => {
            jest.useFakeTimers();
            refresh.mockClear();
            refreshMock.mockReset();
        });
        afterEach(() => jest.useRealTimers());

        it("reintenta hasta que la traducción está lista y refresca la página", async () => {
            refreshMock.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
            render(<DescriptionSection description="A boy" translationPending={{ anilistId: 21, malId: 5 }} />);

            await act(async () => { await jest.advanceTimersByTimeAsync(3_000); });
            expect(refreshMock).toHaveBeenCalledWith(21, 5);
            expect(refresh).not.toHaveBeenCalled();

            await act(async () => { await jest.advanceTimersByTimeAsync(10_000); });
            expect(refreshMock).toHaveBeenCalledTimes(2);
            expect(refresh).toHaveBeenCalledTimes(1);

            await act(async () => { await jest.advanceTimersByTimeAsync(60_000); });
            expect(refreshMock).toHaveBeenCalledTimes(2);
        });

        it("deja de intentar después del último reintento", async () => {
            refreshMock.mockResolvedValue(false);
            render(<DescriptionSection description="A boy" translationPending={{ anilistId: 21, malId: null }} />);

            await act(async () => { await jest.advanceTimersByTimeAsync(120_000); });
            expect(refreshMock).toHaveBeenCalledTimes(3);
            expect(refresh).not.toHaveBeenCalled();
        });

        it("sin pendiente no consulta nada", async () => {
            render(<DescriptionSection description="A boy" />);

            await act(async () => { await jest.advanceTimersByTimeAsync(120_000); });
            expect(refreshMock).not.toHaveBeenCalled();
        });
    });
});
