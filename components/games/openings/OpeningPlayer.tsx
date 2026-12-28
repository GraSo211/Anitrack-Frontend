import ClipPlayer from "@/components/games/openings/ClipPlayer";

interface OpeningPlayerProps {
    clip: string;
    video?: string | null;
    blurred?: boolean;
}

/** El video si ya se desbloqueó; si no hay o no carga, la canción. */
export default function OpeningPlayer({ clip, video, blurred = false }: OpeningPlayerProps) {
    const song = <ClipPlayer key={clip} token={clip} />;
    if (!video) return song;
    return <ClipPlayer key={video} token={video} kind={blurred ? "blurred" : "video"} fallback={song} />;
}
