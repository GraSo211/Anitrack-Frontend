import type { Metadata } from "next";
import GamesHub from "@/components/games/GamesHub";
import { openGraph } from "@/utils/openGraph";

const TITLE = "Juegos de anime diarios";
const DESCRIPTION = "Adiviná animes por sus escenas, personajes, openings y pistas. Un reto nuevo por día y un ranking para cada juego.";

export const metadata: Metadata = {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: "/juegos" },
    openGraph: openGraph({ url: "/juegos", title: `${TITLE} | Anitrack`, description: DESCRIPTION }),
};

export default function Page() {
    return <GamesHub />;
}
