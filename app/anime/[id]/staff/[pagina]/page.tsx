import StaffPage, { generateMetadata as baseMetadata } from "@/app/anime/[id]/staff/page";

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
    return StaffPage(props);
}
