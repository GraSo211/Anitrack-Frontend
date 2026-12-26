"use client";

import { useEffect, useRef } from "react";
import Button from "@/components/general-components/Button";
import type { RoundSummary } from "@/types/games/Game";
import { formatPoints } from "@/utils/games/games";

interface RoundFooterProps {
    round: RoundSummary;
    last: boolean;
    onNext: () => void;
}

/** Puntos de la ronda recién cerrada y el paso a la siguiente. */
export default function RoundFooter({ round, last, onNext }: RoundFooterProps) {
    const button = useRef<HTMLButtonElement>(null);
    // el formulario desapareció: sin esto, quien usa teclado pierde el foco
    useEffect(() => button.current?.focus({ preventScroll: true }), []);

    return (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p role="status" className="text-heading-md tabular-nums text-text-primary">
                {round.voided ? "Ronda anulada: " : ""}+{formatPoints(round.points)}
            </p>
            <Button ref={button} size="lg" onClick={onNext}>{last ? "Ver resultado" : "Siguiente ronda"}</Button>
        </div>
    );
}
