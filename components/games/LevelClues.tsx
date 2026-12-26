import type { LevelView } from "@/types/games/Game";

/** Pistas de texto desbloqueadas. */
export default function LevelClues({ view, extra = [] }: { view: LevelView; extra?: [label: string, value: string | null][] }) {
    const clues = ([["Año", view.year?.toString() ?? null], ...extra, ["Título", view.titleMask]] as [string, string | null][])
        .filter(([, value]) => value);
    if (clues.length === 0) return null;
    return (
        <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-3 text-body-sm">
            {clues.map(([label, value]) => (
                <div key={label}>
                    <dt className="text-text-tertiary">{label}</dt>
                    <dd className={label === "Título" ? "break-words font-mono text-body-md tracking-wider text-text-primary" : "text-body-md text-text-primary"}>{value}</dd>
                </div>
            ))}
        </dl>
    );
}
