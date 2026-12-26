import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { getPublicProfile } from "@/actions/user/getPublicProfile";
import PublicProfileView from "@/components/user/PublicProfileView";
import { pageMetadata } from "@/utils/pageMetadata";

type Props = { params: Promise<{ usuario: string }> };

/** Once per visit: the metadata and the page need the same profile. */
const loadProfile = cache(async (username: string) => {
  await connection();
  return (await getPublicProfile(username)) ?? notFound();
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await loadProfile((await params).usuario);
  return pageMetadata({
    path: `/u/${username}`,
    title: `Perfil de ${username}`,
    description: `Mirá las estadísticas de anime, los favoritos y lo que está viendo ${username}.`,
    robots: { index: false, follow: false },
  });
}

export default async function Page({ params }: Props) {
  return <PublicProfileView profile={await loadProfile((await params).usuario)} />;
}
