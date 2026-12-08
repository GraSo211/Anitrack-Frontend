interface Props {
    season?: string;
    seasonYear?: number;
    countryOfOrigin?: string;
    isAdult?: boolean;
    studio?: string;
    source?: string;
    episodes?: number;
    duration?: number;
    startDate?: { day?: number; month?: number; year?: number };
    endDate?: { day?: number; month?: number; year?: number };
    nextAiringEpisode?: { airingAt?: number; episode?: number };
}

const SEASONS: Record<string, string> = {
    WINTER: "Invierno",
    SPRING: "Primavera",
    SUMMER: "Verano",
    FALL: "Otoño",
};

const SOURCES: Record<string, string> = {
    ORIGINAL: "Original",
    MANGA: "Manga",
    LIGHT_NOVEL: "Novela ligera",
    VISUAL_NOVEL: "Novela visual",
    VIDEO_GAME: "Videojuego",
    NOVEL: "Novela",
    WEB_NOVEL: "Novela web",
    DOUJINSHI: "Doujinshi",
    ANIME: "Anime",
    LIVE_ACTION: "Live action",
    GAME: "Juego",
    COMIC: "Cómic",
    MULTIMEDIA_PROJECT: "Proyecto multimedia",
    PICTURE_BOOK: "Libro ilustrado",
    OTHER: "Otro",
};

const COUNTRIES: Record<string, string> = {
    JP: "Japón",
    CN: "China",
    KR: "Corea del Sur",
    TW: "Taiwán",
};

const formatDate = (d?: { day?: number; month?: number; year?: number }) => {
    if (!d?.day || !d?.month || !d?.year) return "Desconocido";
    return new Date(d.year, d.month - 1, d.day).toLocaleDateString("es", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

const formatAiringSlot = (unix: number) => {
    const date = new Date(unix * 1000);
    const day = date.toLocaleDateString("es", { weekday: "short", day: "numeric", month: "short" });
    const time = date.toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit", hour12: false });
    return `${day} · ${time}`;
};

function Row({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div className="flex items-baseline justify-between gap-4 py-2 border-b border-border-subtle last:border-b-0">
            <dt className="text-text-tertiary">{label}</dt>
            <dd className="text-right text-text-primary tabular-nums">{value}</dd>
        </div>
    );
}

export default function MetadataCard({
    season,
    seasonYear,
    countryOfOrigin,
    isAdult,
    studio,
    source,
    episodes,
    duration,
    startDate,
    endDate,
    nextAiringEpisode,
}: Props) {
    const seasonLabel = season && seasonYear ? `${SEASONS[season] ?? season} ${seasonYear}` : null;

    return (
        <section>
            <h2 className="text-heading-md text-text-primary mb-3">Información</h2>

            {nextAiringEpisode?.airingAt && (
                <div className="mb-3 rounded-lg bg-bg-tertiary border border-border-default px-3 py-2">
                    <p className="text-caption text-text-tertiary">Próximo episodio</p>
                    <p suppressHydrationWarning className="mt-0.5 font-mono text-body-sm text-text-primary tabular-nums">
                        <span className="text-accent-ink">EP {String(nextAiringEpisode.episode ?? "").padStart(2, "0")}</span>
                        {" · "}
                        {formatAiringSlot(nextAiringEpisode.airingAt)}
                    </p>
                </div>
            )}

            <dl className="text-body-sm">
                {seasonLabel && <Row label="Temporada" value={seasonLabel} />}
                <Row label="Estudio" value={studio || "Desconocido"} />
                <Row label="Fuente" value={source ? SOURCES[source] ?? source : "Desconocida"} />
                <Row label="Episodios" value={episodes ?? "—"} />
                <Row label="Duración" value={duration ? `${duration} min` : "—"} />
                <Row label="Inicio" value={formatDate(startDate)} />
                {endDate && <Row label="Fin" value={formatDate(endDate)} />}
                {countryOfOrigin && <Row label="País" value={COUNTRIES[countryOfOrigin] ?? countryOfOrigin} />}
                {isAdult && <Row label="Clasificación" value={<span className="text-status-error">+18</span>} />}
            </dl>
        </section>
    );
}
