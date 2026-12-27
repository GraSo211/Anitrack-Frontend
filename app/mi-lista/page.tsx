import { cookies } from "next/headers"
import type { Metadata } from "next"
import { pageMetadata } from "@/utils/pageMetadata";
import { getAnimeListEnriched } from "@/actions/anime-list/getAnimeListEnriched"
import { getAllGenres } from '@/actions/animes/getAllGenres';
import { getAllTags } from '@/actions/animes/getAllTags';
import { connection } from "next/server";
import { redirect } from "next/navigation";
import AnimeListWithFilters from "@/components/anime-general/animeList/AnimeListWithFilters";
import EmptyState from "@/components/general-components/EmptyState";
import Link from "next/link";
import { FiInbox, FiAlertCircle } from "react-icons/fi";
import { isListStatus } from "@/components/anime-general/animeList/listStatus";

export const metadata: Metadata = pageMetadata({
    path: "/mi-lista",
    title: "Mi lista",
    description: "Gestioná los animes que estás viendo, los pendientes y los terminados, con tu progreso y tus puntuaciones en un solo lugar.",
    robots: { index: false, follow: false },
});

export default async function Page({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  if (!token) {
    redirect("/iniciar-sesion");
  }

  const { status } = await searchParams ?? "";
  const initialListStatus = isListStatus(status) ? status : null;

  const animeListResult = await getAnimeListEnriched(token);
  const genres = await getAllGenres();
  const tags = await getAllTags();

  if (!animeListResult) {
    return (
      <div className="container py-12 flex justify-center items-center min-h-[60vh]">
        <EmptyState
          icon={<FiAlertCircle className="w-10 h-10" />}
          title="Error al cargar tu lista"
          description="No pudimos obtener tus animes. Intentá nuevamente más tarde."
        />
      </div>
    );
  }

  const animeList = animeListResult.animeList;

  if (animeList.length === 0) {
    return (
      <div className="container py-12 flex justify-center items-center min-h-[60vh]">
        <EmptyState
          icon={<FiInbox className="w-10 h-10" />}
          title="Tu lista está vacía"
          description="Todavía no agregaste ningún anime a tu lista."
          action={
            <Link
              href="/animes"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md text-body-sm font-medium bg-accent-primary text-text-light hover:bg-accent-primary-hover transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50"
            >
              Explorar animes
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <AnimeListWithFilters
      animeList={animeListResult}
      genres={genres}
      tags={tags}
      initialListStatus={initialListStatus}
    />
  );
}
