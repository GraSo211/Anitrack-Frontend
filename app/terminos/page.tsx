import type { Metadata } from "next";
import LegalPage from "@/components/legal/LegalPage";
import { pageMetadata } from "@/utils/pageMetadata";

export const metadata: Metadata = pageMetadata({
    path: "/terminos",
    title: "Términos de uso",
    description: "Las condiciones para usar Anitrack y de dónde salen los datos que muestra.",
});

export default function Page() {
    return (
        <LegalPage title="Términos de uso" updated="26 de diciembre de 2026">
            <p>Al usar Anitrack aceptás estas condiciones.</p>

            <h2>Qué es Anitrack</h2>
            <p>
                Anitrack es un proyecto personal y no oficial para seguir los animes que mirás. No está afiliado a
                MyAnimeList ni a AniList, ni cuenta con su respaldo.
            </p>

            <h2>Tu cuenta</h2>
            <p>
                Entrás con tu cuenta de MyAnimeList y tenés que cumplir también las condiciones de ese sitio. Los
                cambios que hacés en tu lista desde Anitrack se guardan en MyAnimeList.
            </p>

            <h2>Uso permitido</h2>
            <p>
                No uses Anitrack para dañar el servicio, sobrecargarlo, entrar a cuentas ajenas o alterar los rankings
                de los juegos.
            </p>

            <h2>Contenido de terceros</h2>
            <p>
                Los títulos, las imágenes, los videos y la música pertenecen a sus dueños. La información sale de
                MyAnimeList y AniList. El audio de los juegos viene de AnimeThemes y es solo para uso no comercial.
            </p>

            <h2>Sin garantías</h2>
            <p>
                El servicio se ofrece como está. Puede tener errores, cambiar o dejar de funcionar, y depende de
                sitios que Anitrack no controla.
            </p>

            <h2>Contacto</h2>
            <p>
                Para consultas o reclamos, escribí en{" "}
                <a href="https://github.com/GraSo211/Anitrack-Frontend" target="_blank" rel="noopener noreferrer">
                    el GitHub del proyecto
                </a>
                .
            </p>
        </LegalPage>
    );
}
