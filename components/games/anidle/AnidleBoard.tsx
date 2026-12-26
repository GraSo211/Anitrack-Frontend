import { clsx } from "clsx";
import { FiArrowDown, FiArrowUp, FiCheck, FiMinus, FiX } from "react-icons/fi";
import type { AnidleCell, AnidleKey, AnidleView } from "@/types/games/Game";

const COLUMNS: Record<AnidleKey, string> = {
    genres: "Géneros", studio: "Estudio", year: "Año", season: "Temporada",
    format: "Formato", source: "Origen", episodes: "Episodios", score: "Puntaje",
};

const LABELS: Record<string, string> = {
    WINTER: "Invierno", SPRING: "Primavera", SUMMER: "Verano", FALL: "Otoño",
    TV: "Serie", TV_SHORT: "Serie corta", MOVIE: "Película", OVA: "OVA", ONA: "ONA", SPECIAL: "Especial", MUSIC: "Musical",
    ORIGINAL: "Original", MANGA: "Manga", LIGHT_NOVEL: "Novela ligera", VISUAL_NOVEL: "Novela visual", VIDEO_GAME: "Videojuego",
    NOVEL: "Novela", WEB_NOVEL: "Novela web", GAME: "Juego", COMIC: "Cómic", MULTIMEDIA_PROJECT: "Proyecto multimedia",
    PICTURE_BOOK: "Libro ilustrado", LIVE_ACTION: "Imagen real", DOUJINSHI: "Doujinshi", ANIME: "Anime", OTHER: "Otro",
};

function outcome(cell: AnidleCell) {
    if (cell.value === null) return { text: "Sin dato", Icon: FiMinus };
    if (cell.match === "EXACT") return { text: "Coincide", Icon: FiCheck };
    if (cell.match === "PARTIAL") return { text: "Parcial", Icon: FiMinus };
    if (cell.direction === "UP") return { text: "Más alto", Icon: FiArrowUp };
    if (cell.direction === "DOWN") return { text: "Más bajo", Icon: FiArrowDown };
    return { text: "No coincide", Icon: FiX };
}

const display = ({ key, value }: AnidleCell) => {
    if (value === null) return "—";
    if (Array.isArray(value)) return value.join(", ");
    return key === "studio" ? String(value) : LABELS[value] ?? String(value);
};

function Cell({ cell }: { cell: AnidleCell }) {
    const { text, Icon } = outcome(cell);
    return (
        <td
            className={clsx(
                "min-w-28 rounded-md px-3 py-2 align-top",
                cell.match === "EXACT" ? "bg-status-success-subtle" : cell.match === "PARTIAL" ? "bg-status-warning-subtle" : "bg-bg-tertiary"
            )}
        >
            <span className="block text-body-sm text-text-primary">{display(cell)}</span>
            <span className="mt-0.5 flex items-center gap-1 text-caption text-text-secondary">
                <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                {text}
            </span>
        </td>
    );
}

/** Intentos de Anidle, del último al primero. */
export default function AnidleBoard({ view }: { view: AnidleView }) {
    if (view.guesses.length === 0) return null;
    return (
        <div
            role="region"
            aria-label="Tus intentos"
            tabIndex={0}
            className="overflow-x-auto rounded-lg border border-border-default bg-bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50"
        >
            <table className="w-full border-separate border-spacing-1 text-left">
                <thead>
                    <tr>
                        <th scope="col" className="sticky left-0 z-10 bg-bg-secondary px-3 py-2 text-caption font-medium text-text-secondary">Anime</th>
                        {view.guesses[0].cells.map((cell) => (
                            <th key={cell.key} scope="col" className="px-3 py-2 text-caption font-medium text-text-secondary">{COLUMNS[cell.key]}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {view.guesses.toReversed().map((guess) => (
                        <tr key={guess.anime.id}>
                            <th scope="row" className="sticky left-0 z-10 w-36 min-w-32 max-w-40 bg-bg-secondary px-3 py-2 align-top text-body-sm font-medium text-text-primary">
                                {guess.anime.title}
                            </th>
                            {guess.cells.map((cell) => <Cell key={cell.key} cell={cell} />)}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
