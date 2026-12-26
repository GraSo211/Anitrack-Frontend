import type { Metadata } from "next";
import LegalPage from "@/components/legal/LegalPage";
import { pageMetadata } from "@/utils/pageMetadata";

export const metadata: Metadata = pageMetadata({
    path: "/privacidad",
    title: "Política de privacidad",
    description: "Qué datos guarda Anitrack, para qué los usa y cómo quitarle el acceso a tu cuenta.",
});

export default function Page() {
    return (
        <LegalPage title="Política de privacidad" updated="26 de diciembre de 2026">
            <h2>Tu cuenta de MyAnimeList</h2>
            <p>
                Iniciás sesión en MyAnimeList y ese sitio le da a Anitrack un permiso para leer tu perfil y para leer y
                cambiar tu lista. Anitrack nunca ve tu contraseña. Tu lista se guarda en MyAnimeList, no en la base de
                datos de Anitrack.
            </p>

            <h2>Qué guarda Anitrack</h2>
            <p>
                Si jugás a los juegos diarios, se guardan tus partidas y puntajes. Si lo hacés con tu cuenta, también
                tu identificador, nombre y foto de MyAnimeList, porque el nombre y la foto aparecen en los rankings.
            </p>

            <h2>Perfil público</h2>
            <p>
                Tu perfil solo es público si lo activás. En ese caso Anitrack guarda tu identificador, nombre y foto de
                MyAnimeList, los favoritos que elijas y si querés mostrar tus juegos. Cualquiera con el enlace puede ver tus estadísticas, géneros,
                favoritos y lo que estás viendo; nunca tu cumpleaños, tu ubicación ni lo que escribís en las notas. Al apagarlo se borran esos
                datos y la página deja de existir, aunque otras apps pueden conservar por un tiempo la vista previa del enlace.
            </p>

            <h2>Recap del año</h2>
            <p>
                Tu recap solo lo ves vos. Anitrack lo arma con tu lista cada vez que lo abrís y guarda únicamente tu
                identificador de MyAnimeList y los animes que agregaste o sacaste a mano. La imagen para compartir no se guarda
                y solo la ven otros si se la mandás.
            </p>

            <h2>Calendario de episodios</h2>
            <p>
                Si agregás tus episodios a un calendario, el enlace lleva tu nombre de usuario de MyAnimeList y muestra los
                próximos episodios de lo que estás viendo. Solo funciona si tu lista es pública, y cualquiera que conozca tu
                nombre de usuario puede abrirlo. Anitrack no guarda quién se suscribe; tu app de calendario pide el
                enlace cada tanto.
            </p>

            <h2>Qué guarda tu navegador</h2>
            <ul>
                <li><code>access_token</code>: mantiene tu sesión iniciada.</li>
                <li><code>refresh_token</code>: renueva la sesión sin que vuelvas a entrar. Dura 30 días.</li>
                <li><code>session_fresh</code>: indica que la sesión se renovó hace poco. Dura 7 días.</li>
                <li><code>game_guest</code>: identifica tus partidas cuando jugás sin cuenta.</li>
                <li>El tema visual y el volumen de los juegos, que quedan solo en tu dispositivo.</li>
            </ul>

            <h2>Servicios de terceros</h2>
            <p>
                Anitrack usa datos de MyAnimeList, AniList y AnimeThemes. Las imágenes se cargan desde MyAnimeList,
                AniList, YouTube y Cloudinary, que pueden recibir tu dirección IP. Los tráilers se abren en el sitio que
                los publica. Los proveedores de alojamiento también procesan datos técnicos de cada visita.
            </p>

            <h2>Cómo quitar el acceso</h2>
            <p>
                Cerrar sesión borra las cookies de tu sesión. Para retirar el permiso por completo, revocá el acceso de
                Anitrack desde la configuración de tu cuenta de MyAnimeList.
            </p>

            <h2>Contacto</h2>
            <p>
                Para pedir que se borren tus partidas o tus cambios del recap, o hacer una consulta, escribí en{" "}
                <a href="https://github.com/GraSo211/Anitrack-Frontend" target="_blank" rel="noopener noreferrer">
                    el GitHub del proyecto
                </a>
                . Es un espacio público: no compartas datos personales ahí.
            </p>
        </LegalPage>
    );
}
