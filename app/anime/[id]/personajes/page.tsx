import { getAnimeCharacters } from "@/actions/anime/getAnimeCharacters";
import PeoplePageLayout from "@/components/anime/people/PeoplePageLayout";
import CharacterCard from "@/components/anime/people/CharacterCard";
import {
    loadPeoplePage,
    peopleGenerateMetadata,
} from "@/components/anime/people/loadPeoplePage";

interface Props {
    params: Promise<{ id: string }>;
}

export function generateStaticParams() {
    return [];
}

export function generateMetadata(props: Props) {
    return peopleGenerateMetadata(props, "personajes", "Personajes", getAnimeCharacters);
}

export default async function page(props: Props) {
    const { title, pagina, result, basePath, animePath } = await loadPeoplePage(
        props,
        "personajes",
        getAnimeCharacters,
    );

    return (
        <PeoplePageLayout
            heading={`Personajes de ${title}`}
            title={title}
            animePath={animePath}
            page={pagina}
            hasNextPage={result.hasNextPage && result.items.length > 0}
            basePath={basePath}
        >
            {result.items.length === 0 ? (
                <p className="text-center text-text-secondary">No hay más personajes.</p>
            ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {result.items.map((item) => (
                        <CharacterCard key={item.id} character={item} showRole />
                    ))}
                </div>
            )}
        </PeoplePageLayout>
    );
}
