import type { Metadata } from "next";
import OpeningGame from "@/components/games/openings/OpeningGame";
import { openGraph } from "@/utils/openGraph";

const TITLE = "Adiviná el anime por su opening";
const DESCRIPTION = "Cinco openings por día, de fácil a difícil. Reconocé el anime con la menor cantidad de segundos.";

export const metadata: Metadata = {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: "/juegos/openings" },
    openGraph: openGraph({ url: "/juegos/openings", title: `${TITLE} | Anitrack`, description: DESCRIPTION }),
};

export default function Page() {
    return <OpeningGame />;
}
