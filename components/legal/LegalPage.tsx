import type { ReactNode } from "react";

interface Props {
    title: string;
    updated: string;
    children: ReactNode;
}

export default function LegalPage({ title, updated, children }: Props) {
    return (
        <article className="container py-12">
            <div className="max-w-2xl">
                <h1 className="text-display-md text-text-primary">{title}</h1>
                <p className="mt-2 text-body-sm text-text-tertiary">Última actualización: {updated}</p>
                <div className="mt-8 space-y-4 text-body-md text-text-secondary [&_a]:text-accent-ink [&_a]:underline [&_h2]:pt-4 [&_h2]:text-heading-md [&_h2]:text-text-primary [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
                    {children}
                </div>
            </div>
        </article>
    );
}
