import type { Metadata } from "next";
import AnidleGame from "@/components/games/anidle/AnidleGame";
import { openGraph } from "@/utils/openGraph";

const TITLE = "Anidle: adiviná el anime del día";
const DESCRIPTION = "Un anime secreto por día y diez intentos. Cada respuesta te acerca con pistas de género, estudio, año y más.";

export const metadata: Metadata = {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: "/juegos/anidle" },
    openGraph: openGraph({ url: "/juegos/anidle", title: `${TITLE} | Anitrack`, description: DESCRIPTION }),
};

export default function Page() {
    return <AnidleGame />;
}
