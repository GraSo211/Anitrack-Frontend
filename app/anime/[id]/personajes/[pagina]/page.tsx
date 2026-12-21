import CharactersPage, { generateMetadata as baseMetadata } from "@/app/anime/[id]/personajes/page";

interface Props {
    params: Promise<{ id: string; pagina: string }>;
}

export function generateStaticParams() {
    return [];
}

export function generateMetadata(props: Props) {
    return baseMetadata(props);
}

export default function page(props: Props) {
    return CharactersPage(props);
}
