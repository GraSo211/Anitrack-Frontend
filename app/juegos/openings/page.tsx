import type { Metadata } from "next";
import OpeningGame from "@/components/games/openings/OpeningGame";
import { pageMetadata } from "@/utils/pageMetadata";

export const metadata: Metadata = pageMetadata({
    path: "/juegos/openings",
    title: "Adiviná el anime por su opening",
    description: "Cinco openings por día, de fácil a difícil. Reconocé el anime solo con la canción o pedí ver el video.",
});

export default function Page() {
    return <OpeningGame />;
}
