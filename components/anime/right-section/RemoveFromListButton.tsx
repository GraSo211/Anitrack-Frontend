"use client";
import { useState } from "react";
import { FiTrash2 } from "react-icons/fi";
import Button from "@/components/general-components/Button";
import { useAnimeStatus } from "./AnimeStatusContext";

export default function RemoveFromListButton() {
    const { loading, remove } = useAnimeStatus();
    const [confirming, setConfirming] = useState(false);

    if (!confirming) {
        return (
            <Button variant="ghost" size="sm" leftIcon={<FiTrash2 className="w-4 h-4" aria-hidden="true" />} disabled={loading} onClick={() => setConfirming(true)}>
                Quitar de la lista
            </Button>
        );
    }

    const confirm = async () => {
        await remove();
        setConfirming(false);
    };

    return (
        <div role="group" aria-label="Confirmar" className="flex flex-wrap items-center gap-2">
            <p className="text-body-sm text-text-secondary">¿Quitarlo? Se borran tu progreso y tu puntaje</p>
            <Button variant="danger" size="sm" disabled={loading} onClick={confirm}>Quitar</Button>
            <Button variant="ghost" size="sm" autoFocus disabled={loading} onClick={() => setConfirming(false)}>Cancelar</Button>
        </div>
    );
}
