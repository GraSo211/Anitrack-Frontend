import type { Metadata } from "next";
import GamesHub from "@/components/games/GamesHub";
import { pageMetadata } from "@/utils/pageMetadata";

export const metadata: Metadata = pageMetadata({
    path: "/juegos",
    title: "Juegos de anime diarios",
    description: "Adiviná animes por sus escenas, personajes, openings y pistas. Un reto nuevo por día y un ranking para cada juego.",
});

export default function Page() {
    return <GamesHub />;
}
