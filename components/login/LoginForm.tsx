"use client";

import React, { useState } from "react";
import { FiCheck } from "react-icons/fi";
import Button from "@/components/general-components/Button";

const BENEFITS = [
    "Marcá episodios y puntuá sin salir de Anitrack",
    "Filtrá el calendario para ver solo lo que estás siguiendo",
    "Importá tu lista desde un CSV cuando quieras",
];

export default function LoginForm() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleMALLogin = async () => {
        if (isLoading) return;
        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/auth/mal/url`, {
                credentials: "include"
            });

            if (!response.ok) throw new Error(`MAL auth url failed: ${response.status}`);

            const data = await response.json();
            if (!data?.url) throw new Error("MAL auth url missing");

            window.location.href = data.url;
        } catch (err) {
            console.error("Login error:", err);
            setError("No pudimos iniciar sesión. Intentá de nuevo.");
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col">
            <h1 className="text-heading-lg text-text-primary">Iniciá sesión</h1>
            <p className="mt-2 text-body-md text-text-secondary">
                Usá tu cuenta de MyAnimeList. Tu lista se sincroniza en los dos sentidos.
            </p>

            <ul className="mt-6 flex flex-col gap-3 text-body-sm text-text-secondary">
                {BENEFITS.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-3">
                        <FiCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink" aria-hidden="true" />
                        {benefit}
                    </li>
                ))}
            </ul>

            <Button
                type="button"
                variant="primary"
                size="lg"
                fullWidth
                isLoading={isLoading}
                onClick={handleMALLogin}
                className="mt-8"
                leftIcon={
                    <img
                        src="https://cdn.myanimelist.net/img/sp/icon/apple-touch-icon-256.png"
                        height={256}
                        width={256}
                        alt=""
                        className="w-5 h-5 rounded-sm"
                    />
                }
            >
                Continuar con MyAnimeList
            </Button>

            {error && (
                <p role="alert" className="mt-3 text-body-sm text-status-error">
                    {error}
                </p>
            )}

            <p className="mt-6 border-t border-border-subtle pt-4 text-caption text-text-tertiary">
                MyAnimeList te pide permiso y te devuelve acá. Anitrack nunca ve tu contraseña.
            </p>
        </div>
    );
}
