import type { Metadata } from "next";
import CharactersGame from "@/components/games/characters/CharactersGame";
import { openGraph } from "@/utils/openGraph";

const TITLE = "Adiviná el personaje de anime";
const DESCRIPTION = "Cuatro rondas diarias de personajes de anime: decí quiénes son y de qué serie vienen.";

export const metadata: Metadata = {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: "/juegos/personajes" },
    openGraph: openGraph({ url: "/juegos/personajes", title: `${TITLE} | Anitrack`, description: DESCRIPTION }),
};

export default function Page() {
    return <CharactersGame />;
}
