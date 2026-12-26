import { cookies } from "next/headers";
import type { Metadata } from "next";
import { pageMetadata } from "@/utils/pageMetadata";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { FiInbox, FiAlertCircle, FiStar } from "react-icons/fi";
import { getRecommendations } from "@/actions/recommendations/getRecommendations";
import EmptyState from "@/components/general-components/EmptyState";
import RecommendationCard from "@/components/recommendations/RecommendationCard";

export const metadata: Metadata = pageMetadata({
    path: "/recomendaciones",
    title: "Recomendaciones",
    description: "Animes sugeridos a partir de los que te gustaron.",
    robots: { index: false, follow: false },
});

const RECOMMENDATIONS_COUNT = 30;

const actionClassName =
  "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md text-body-sm font-medium bg-accent-primary text-text-light hover:bg-accent-primary-hover transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50";

export default async function Page() {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  if (!token) {
    redirect("/iniciar-sesion");
  }

  const result = await getRecommendations(token, RECOMMENDATIONS_COUNT);
  const basedOn = result?.basedOn ?? 0;

  return (
    <div className="container py-12">
      <h1 className="text-display-md text-text-primary">Recomendaciones</h1>
      {basedOn > 0 && (
        <p className="mt-1 text-body-md text-text-secondary">
          {basedOn === 1 ? "Basadas en 1 anime que te gustó" : `Basadas en ${basedOn} animes que te gustaron`}
        </p>
      )}

      {!result ? (
        <EmptyState
          className="mt-8"
          icon={<FiAlertCircle className="w-10 h-10" />}
          title="Error al cargar tus recomendaciones"
          description="No pudimos obtener tus recomendaciones. Intentá nuevamente más tarde."
        />
      ) : basedOn === 0 ? (
        <EmptyState
          className="mt-8"
          icon={<FiStar className="w-10 h-10" />}
          title="Todavía no podemos recomendarte animes"
          description="Puntuá con 7 o más los animes que te gustaron y vas a ver sugerencias acá."
          action={
            <Link href="/mi-lista" className={actionClassName}>
              Ir a mi lista
            </Link>
          }
        />
      ) : result.recommendations.length === 0 ? (
        <EmptyState
          className="mt-8"
          icon={<FiInbox className="w-10 h-10" />}
          title="No hay sugerencias nuevas"
          description="Por ahora no encontramos animes nuevos para recomendarte."
          action={
            <Link href="/animes" className={actionClassName}>
              Explorar animes
            </Link>
          }
        />
      ) : (
        <ul className="mt-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 xl:gap-6">
          {result.recommendations.map((recommendation) => (
            <li key={recommendation.anime.id} className="grid min-w-0">
              <RecommendationCard {...recommendation} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
