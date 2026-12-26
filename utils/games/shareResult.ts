import type { Play } from "@/types/games/Game";
import { GAMES, formatPoints } from "@/utils/games/games";

/** Texto para compartir. Solo puntos: no puede arruinarle el reto a nadie. */
export function shareResult(play: Play, siteUrl: string): string {
    const [, month, day] = play.day.split("-");
    const lines = [`Anitrack · ${GAMES[play.game].name} ${day}/${month} · ${formatPoints(play.score)}`];
    if (play.summary.length > 1) {
        lines.push(play.summary.map((round) => round.points.toLocaleString("es-AR")).join(" + "));
    }
    lines.push(`${siteUrl}/juegos/${play.game}`);
    return lines.join("\n");
}
