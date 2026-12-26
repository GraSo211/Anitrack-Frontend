import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import MarkPreviousEpisodeButton from "@/components/airingAnime/MarkPreviousEpisodeButton";
import { addAnimeToList } from "@/actions/anime-list/addAnimeToList";
import { getMyAnimeStatus } from "@/actions/anime-list/getMyAnimeStatus";
import { localToday } from "@/utils/autoDates";
import type { AnimeStatus } from "@/types/anime/Anime";
import { modifyAnimeToList } from "@/actions/anime-list/modifyAnimeToList";

jest.mock("@/actions/anime-list/addAnimeToList");
jest.mock("@/actions/anime-list/modifyAnimeToList");
jest.mock("@/actions/anime-list/getMyAnimeStatus", () => ({ getMyAnimeStatus: jest.fn() }));

const mockedAdd = addAnimeToList as jest.MockedFunction<typeof addAnimeToList>;
const mockedModify =
    modifyAnimeToList as jest.MockedFunction<typeof modifyAnimeToList>;

const mockedStatus = getMyAnimeStatus as jest.Mock;
const saved = (changes: Partial<AnimeStatus> = {}): AnimeStatus => ({
    status: "watching", score: 7, numEpisodes: 3, rewatching: false, timesRewatched: 0, comments: "", startDate: "2026-01-01", finishDate: null, ...changes,
});

describe("MarkPreviousEpisodeButton", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockedStatus.mockResolvedValue(saved());
        mockedAdd.mockResolvedValue({
            status: "watching",
            score: 0,
            numEpisodes: 0,
            rewatching: false,
            timesRewatched: 0,
            comments: "", startDate: null, finishDate: null,
        });
        mockedModify.mockResolvedValue({
            status: "watching",
            score: 0,
            numEpisodes: 5,
            rewatching: false,
            timesRewatched: 0,
            comments: "", startDate: null, finishDate: null,
        });
    });

    it("renders nothing without a token", () => {
        render(
            <MarkPreviousEpisodeButton
                idMal={100}
                inList={false}
                nextEpisode={6}
            />,
        );

        expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("renders nothing when there is no previous episode", () => {
        render(
            <MarkPreviousEpisodeButton
                isAuthenticated
                idMal={100}
                inList={false}
                nextEpisode={1}
            />,
        );

        expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("renders nothing when idMal is missing", () => {
        render(
            <MarkPreviousEpisodeButton
                isAuthenticated
                idMal={null}
                inList={false}
                nextEpisode={6}
            />,
        );

        expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("marks the previous episode for an anime already in the list", async () => {
        render(
            <MarkPreviousEpisodeButton
                isAuthenticated
                idMal={100}
                inList
                episodesWatched={3}
                nextEpisode={6}
            />,
        );

        fireEvent.click(
            screen.getByRole("button", {
                name: "Marcar episodio 5 como visto",
            }),
        );

        await waitFor(() =>
            expect(mockedModify).toHaveBeenCalledWith(
                100,
                { status: "watching", numEpisodes: 5 },
            ),
        );
        expect(mockedAdd).not.toHaveBeenCalled();
        expect(
            screen.getByRole("button", {
                name: "Al día con el episodio 5",
            }),
        ).toBeDisabled();
    });

    it("adds to the list first when the anime is not followed", async () => {
        render(
            <MarkPreviousEpisodeButton
                isAuthenticated
                idMal={200}
                inList={false}
                nextEpisode={6}
            />,
        );

        fireEvent.click(
            screen.getByRole("button", {
                name: "Marcar episodio 5 como visto",
            }),
        );

        await waitFor(() =>
            expect(mockedAdd).toHaveBeenCalledWith(200),
        );
        expect(mockedModify).toHaveBeenCalledWith(200, { status: "watching", numEpisodes: 5, startDate: localToday() });
    });

    it("is disabled when already up to date", () => {
        render(
            <MarkPreviousEpisodeButton
                isAuthenticated
                idMal={100}
                inList
                episodesWatched={5}
                nextEpisode={6}
            />,
        );

        expect(
            screen.getByRole("button", {
                name: "Al día con el episodio 5",
            }),
        ).toBeDisabled();
    });

    const markFollowed = () => {
        render(<MarkPreviousEpisodeButton isAuthenticated idMal={100} inList episodesWatched={0} nextEpisode={6} />);
        fireEvent.click(screen.getByRole("button", { name: "Marcar episodio 5 como visto" }));
    };

    it("pone la fecha de inicio con los primeros episodios", async () => {
        mockedStatus.mockResolvedValue(saved({ numEpisodes: 0, startDate: null }));
        markFollowed();
        await waitFor(() =>
            expect(mockedModify).toHaveBeenCalledWith(100, { status: "watching", numEpisodes: 5, startDate: localToday() }),
        );
    });

    it("no baja el progreso si en MyAnimeList ya va mas adelante", async () => {
        mockedStatus.mockResolvedValue(saved({ numEpisodes: 8 }));
        markFollowed();
        expect(await screen.findByRole("button", { name: "Al día con el episodio 5" })).toBeDisabled();
        expect(mockedModify).not.toHaveBeenCalled();
    });

    it.each([["no puede leer el progreso", null], ["ya no esta en la lista", saved({ status: null })]])(
        "si %s no guarda nada",
        async (_, answer) => {
            mockedStatus.mockResolvedValue(answer);
            markFollowed();
            await waitFor(() => expect(screen.getByRole("button")).toBeEnabled());
            expect(mockedModify).not.toHaveBeenCalled();
        },
    );
});
