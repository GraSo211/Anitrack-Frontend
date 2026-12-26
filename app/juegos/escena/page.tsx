import type { Metadata } from "next";
import SceneGame from "@/components/games/scene/SceneGame";
import { openGraph } from "@/utils/openGraph";

const TITLE = "Adiviná el anime por la escena";
const DESCRIPTION = "Cinco capturas por día, de fácil a difícil. Reconocé el anime con la menor cantidad de pistas.";

export const metadata: Metadata = {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: "/juegos/escena" },
    openGraph: openGraph({ url: "/juegos/escena", title: `${TITLE} | Anitrack`, description: DESCRIPTION }),
};

export default function Page() {
    return <SceneGame />;
}
