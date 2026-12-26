import type { Metadata } from "next";
import CharactersGame from "@/components/games/characters/CharactersGame";
import { pageMetadata } from "@/utils/pageMetadata";

export const metadata: Metadata = pageMetadata({
    path: "/juegos/personajes",
    title: "Adiviná el personaje de anime",
    description: "Cuatro rondas diarias de personajes de anime: decí quiénes son y de qué serie vienen.",
});

export default function Page() {
    return <CharactersGame />;
}
