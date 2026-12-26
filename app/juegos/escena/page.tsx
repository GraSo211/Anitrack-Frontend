import type { Metadata } from "next";
import SceneGame from "@/components/games/scene/SceneGame";
import { pageMetadata } from "@/utils/pageMetadata";

export const metadata: Metadata = pageMetadata({
    path: "/juegos/escena",
    title: "Adiviná el anime por la escena",
    description: "Cinco capturas por día, de fácil a difícil. Reconocé el anime con la menor cantidad de pistas.",
});

export default function Page() {
    return <SceneGame />;
}
