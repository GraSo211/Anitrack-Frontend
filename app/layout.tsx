import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/general-components/Header/Header";
import Footer from "../components/general-components/Footer";
import { JetBrains_Mono, Montserrat } from "next/font/google";
import SideBar from "@/components/general-components/Sidebar";
import { getSiteUrl } from "@/utils/siteUrl";
import { openGraph } from "@/utils/openGraph";

const montserrat = Montserrat({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-montserrat",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
});

const SITE_DESCRIPTION = "Lleva el control de tus animes vistos, descubre los estrenos de la temporada y organiza tu lista de pendientes en un solo lugar. Regístrate y personaliza tu perfil.";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Anitrack - Tu rastreador de anime",
    template: "%s | Anitrack",
  },
  description: SITE_DESCRIPTION,
  applicationName: "Anitrack",
  creator: "Anitrack",
  category: "entertainment",
  keywords: ["anime", "tracker", "rastreador de anime", "lista de anime", "anime en emisión", "calendario de anime", "estrenos de temporada", "anilist", "myanimelist"],
  authors: [{ name: "Anitrack" }],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: openGraph({ url: "/", title: "Anitrack - Tu rastreador de anime", description: SITE_DESCRIPTION }),
  twitter: {
    card: "summary_large_image",
    title: "Anitrack - Tu rastreador de anime",
    description: SITE_DESCRIPTION,
    images: ["/opengraph-image"],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAFAFA" },
    { media: "(prefers-color-scheme: dark)", color: "#111112" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var s=(JSON.parse(localStorage.getItem("theme-storage")||"{}").state||{}).theme;var t=s==="light"||s==="dark"?s:s==="system"&&matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";document.documentElement.dataset.theme=t}catch(e){}`,
          }}
        />
      </head>
      <body
        className={`${montserrat.variable} ${jetbrainsMono.variable} ${montserrat.className} antialiased grid grid-rows-[auto_1fr_auto] min-h-dvh bg-bg text-text`}
      >
        {/* Skip link for accessibility */}
        <a href="#main-content" className="skip-link">
          Saltar al contenido principal
        </a>

        <Header />
        <SideBar />

        <main id="main-content" className="w-full min-w-0 focus:outline-none" tabIndex={-1}>
          {children}
        </main>

        <Footer />
      </body>
    </html>
  );
}
