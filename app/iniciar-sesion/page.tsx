import LoginForm from "@/components/login/LoginForm";
import type { Metadata } from "next";
import { pageMetadata } from "@/utils/pageMetadata";
import React from "react";

export const metadata: Metadata = pageMetadata({
    path: "/iniciar-sesion",
    title: "Iniciar sesión",
    description: "Iniciá sesión con tu cuenta de MyAnimeList y sincronizá tu lista de animes con Anitrack para seguir tu progreso desde cualquier dispositivo.",
    robots: { index: false, follow: true },
});

export default function page() {
    return (
        <div className="min-h-[calc(100dvh-var(--header-height))] w-full flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-md rounded-2xl border border-border-default bg-bg-secondary p-6 sm:p-8">
                <LoginForm />
            </div>
        </div>
    );
}
