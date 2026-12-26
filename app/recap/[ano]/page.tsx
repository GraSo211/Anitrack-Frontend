import type { Metadata } from "next";
import Link from "next/link";
import { notFound, unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { FiAlertCircle } from "react-icons/fi";
import { getRecap } from "@/actions/user/recap";
import EmptyState from "@/components/general-components/EmptyState";
import RecapPage from "@/components/recap/RecapPage";
import { pageMetadata } from "@/utils/pageMetadata";
import { parseRecapYear } from "@/utils/recapSeason";

type Props = { params: Promise<{ ano: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const year = parseRecapYear((await params).ano) ?? notFound();
  return pageMetadata({
    path: `/recap/${year}`,
    title: `Tu ${year} en anime`,
    description: "Cuánto anime viste en el año, tus géneros y tus mejores notas.",
    robots: { index: false, follow: false },
  });
}

export default async function Page({ params }: Props) {
  await connection();
  const year = parseRecapYear((await params).ano) ?? notFound();

  const view = await getRecap(year).catch((error) => {
    unstable_rethrow(error);
    console.error("Fallo de fetch getRecap:", error);
    return undefined;
  });
  if (view === null) notFound();
  if (view) return <RecapPage view={view} />;

  return (
    <div className="container flex min-h-[60vh] items-center justify-center py-12">
      <EmptyState
        icon={<FiAlertCircle className="h-10 w-10" />}
        title="No se pudo cargar tu recap"
        description="Puede que MyAnimeList no esté respondiendo. Probá de nuevo en un rato."
        action={
          <a href={`/recap/${year}`} className="rounded-md text-body-sm text-accent-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/60">
            Reintentar
          </a>
        }
      />
      <Link href="/perfil" className="sr-only focus:not-sr-only">Volver a mi perfil</Link>
    </div>
  );
}
