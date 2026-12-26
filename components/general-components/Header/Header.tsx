"use client";

import Link from "next/link";
import React from "react";
import Search from "./Search";
import { IoMenu } from "react-icons/io5";
import { FiThumbsUp } from "react-icons/fi";
import { clsx } from "clsx";
import { useSidebarStore } from "@/stores/sidebar";
import { useCurrentUser } from "../useCurrentUser";
import { useSession } from "../useSession";
import ThemeToggle from "../ThemeToggle";
import Button from "../Button";
import { logout } from "@/utils/logout";

interface HeaderProps {
  /** Overrides the session lookup (tests). Omitted, the header asks /api/session. */
  isAuthenticated?: boolean;
}

const navLinks = [
  { href: "/animes", label: "Animes" },
  { href: "/en-emision", label: "En emisión" },
  { href: "/juegos", label: "Juegos" },
];

/**
 * Header Component - Anitrack Design System v2.0
 *
 * Navegación principal con:
 * - Barra sólida
 * - Altura consistente (64px)
 * - Search integrado
 * - Accesibilidad completa (ARIA)
 */
export default function Header({ isAuthenticated: isAuthenticatedProp }: HeaderProps) {
  const isOpen = useSidebarStore((state) => state.isOpen);
  const toggle = useSidebarStore((state) => state.toggle);
  const session = useSession(isAuthenticatedProp === undefined);
  const sessionLoading = isAuthenticatedProp === undefined && session === "loading";
  const isAuthenticated = isAuthenticatedProp ?? session === "authenticated";
  const { user } = useCurrentUser(isAuthenticated);

  return (
    <header
      className={clsx(
        "sticky top-0 z-50 w-full",
        "border-b border-border-default",
        "bg-bg-primary"
      )}
      role="banner"
    >
      <div className="container">
        <div className="flex items-center justify-between h-[var(--header-height)]">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link
              href="/"
              className={clsx(
                "text-lg font-semibold leading-none text-text-primary",
                "hover:opacity-80 transition-opacity duration-fast",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50",
                "rounded-lg px-2 py-1 -ml-2"
              )}
              aria-label="Anitrack - Inicio"
            >
              Anitrack
            </Link>
          </div>

          {/* Desktop Search */}
          <div className="hidden lg:flex flex-1 min-w-0 max-w-lg mx-4 xl:mx-8">
            <Search />
          </div>

          {/* Desktop Navigation */}
          <nav
            className="hidden lg:flex items-center gap-1 whitespace-nowrap"
            aria-label="Navegación principal"
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={clsx(
                  "px-3 py-2 rounded-lg",
                  "text-body-sm font-medium text-text-secondary",
                  "hover:text-text-primary hover:bg-bg-tertiary",
                  "transition-colors duration-fast",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/30"
                )}
              >
                {link.label}
              </Link>
            ))}

            {isAuthenticated && (
              <Link
                href="/recomendaciones"
                title="Recomendaciones"
                className={clsx(
                  "px-3 py-2 rounded-lg",
                  "text-body-sm font-medium text-text-secondary",
                  "hover:text-text-primary hover:bg-bg-tertiary",
                  "transition-colors duration-fast",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/30"
                )}
              >
                <FiThumbsUp className="w-5 h-5 xl:hidden" aria-hidden="true" />
                <span className="max-xl:sr-only">Recomendaciones</span>
              </Link>
            )}

            {sessionLoading ? (
              <div className="ml-2 h-8 w-32 rounded-lg bg-bg-tertiary animate-pulse" aria-hidden="true" />
            ) : isAuthenticated ? (
              <>
                {user?.admin && (
                  <Link
                    href="/administrador"
                    className={clsx(
                      "ml-2 px-4 py-2 rounded-lg",
                      "text-body-sm font-medium text-text-primary",
                      "bg-bg-tertiary border border-border-default",
                      "hover:bg-bg-quaternary hover:border-border-strong",
                      "transition-colors duration-fast",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/30"
                    )}
                  >
                    Panel admin
                  </Link>
                )}
                <Link
                  href="/perfil"
                  className={clsx(
                    "ml-2 px-4 py-2 rounded-lg",
                    "text-body-sm font-medium",
                    "bg-accent-primary text-text-light",
                    "hover:bg-accent-primary-hover",
                    "transition-colors duration-fast",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50"
                  )}
                >
                  Mi Perfil
                </Link>
                <Button variant="ghost" size="sm" onClick={logout} className="ml-2">Cerrar sesión</Button>
              </>
            ) : (
              <Link href="/iniciar-sesion" className="ml-2">
                <Button variant="primary" size="sm">
                  Iniciar sesión
                </Button>
              </Link>
            )}

            <div className="ml-3 pl-3 border-l border-border-default">
              <ThemeToggle variant="icon" />
            </div>
          </nav>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-2">
            <ThemeToggle variant="icon" />
            <button
              onClick={toggle}
              aria-label={isOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
              aria-expanded={isOpen}
              aria-controls="mobile-sidebar"
              className={clsx(
                "p-2.5 rounded-lg",
                "text-text-secondary hover:text-text-primary",
                "hover:bg-bg-tertiary",
                "transition-colors duration-fast",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/30"
              )}
            >
              <IoMenu className="w-6 h-6" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
