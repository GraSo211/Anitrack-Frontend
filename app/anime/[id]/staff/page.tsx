import { getAnimeStaff } from "@/actions/anime/getAnimeStaff";
import PeoplePageLayout from "@/components/anime/people/PeoplePageLayout";
import StaffCard from "@/components/anime/people/StaffCard";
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
    return peopleGenerateMetadata(props, "staff", "Staff", getAnimeStaff);
}

export default async function page(props: Props) {
    const { title, pagina, result, basePath, animePath } = await loadPeoplePage(props, "staff", getAnimeStaff);

    return (
        <PeoplePageLayout
            heading={`Staff de ${title}`}
            title={title}
            animePath={animePath}
            page={pagina}
            hasNextPage={result.hasNextPage && result.items.length > 0}
            basePath={basePath}
        >
            {result.items.length === 0 ? (
                <p className="text-center text-text-secondary">No hay más miembros del staff.</p>
            ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {result.items.map((item) => (
                        <StaffCard key={item.id} member={item} />
                    ))}
                </div>
            )}
        </PeoplePageLayout>
    );
}
