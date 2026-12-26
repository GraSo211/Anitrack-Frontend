import type { Metadata } from "next";
import AnidleGame from "@/components/games/anidle/AnidleGame";
import { pageMetadata } from "@/utils/pageMetadata";

export const metadata: Metadata = pageMetadata({
    path: "/juegos/anidle",
    title: "Anidle: adiviná el anime del día",
    description: "Un anime secreto por día y diez intentos. Cada respuesta te acerca con pistas de género, estudio, año y más.",
});

export default function Page() {
    return <AnidleGame />;
}
