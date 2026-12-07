import Link from "next/link";
import type { ReactNode } from "react";

interface Props {
    heading: string;
    title: string;
    animePath: string;
    page: number;
    hasNextPage: boolean;
    basePath: string;
    children: ReactNode;
}

const navLink =
    "rounded-lg border border-border-default bg-bg-secondary px-4 py-2 text-sm text-text-primary hover:bg-bg-tertiary";

export default function PeoplePageLayout({ heading, title, animePath, page, hasNextPage, basePath, children }: Props) {
    const prevHref = page > 2 ? `${basePath}?pagina=${page - 1}` : basePath;

    return (
        <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <header className="mb-6">
                <Link href={animePath} className="text-sm text-text-secondary hover:text-text-primary">
                    ← Volver a {title}
                </Link>
                <h1 className="mt-2 text-2xl font-bold text-text-primary">{heading}</h1>
            </header>

            {children}

            <nav aria-label="Paginación" className="mt-8 flex items-center justify-center gap-4">
                {page > 1 && (
                    <Link href={prevHref} className={navLink}>
                        Anterior
                    </Link>
                )}
                <span className="text-sm text-text-secondary">Página {page}</span>
                {hasNextPage && (
                    <Link href={`${basePath}?pagina=${page + 1}`} className={navLink}>
                        Siguiente
                    </Link>
                )}
            </nav>
        </main>
    );
}
