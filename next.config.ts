import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    async redirects() {
        return ["personajes", "staff"].map((segment) => ({
            source: `/anime/:id/${segment}`,
            has: [{ type: "query" as const, key: "pagina", value: "(?<pagina>\\d+)" }],
            destination: `/anime/:id/${segment}/:pagina`,
            permanent: true,
        }));
    },
    experimental: {
        serverActions: {
            bodySizeLimit: "50mb",
        },
    },
    images: {
        // Vercel's optimization quota runs out fast; this loader picks the CDN's own
        // pre-sized variant per srcset width instead (see utils/imageLoader.ts).
        loader: "custom",
        loaderFile: "./utils/imageLoader.ts",
        remotePatterns: [
            {
                protocol: "https",
                hostname: "s4.anilist.co",
                pathname: "/**",
            },
            {
                protocol: "https",
                hostname: "cdn.myanimelist.net",
                pathname: "/**",
            },
            {
                protocol: "https",
                hostname: "i.ytimg.com",
                pathname: "/**",
            },
            {
                protocol: "https",
                hostname: "res.cloudinary.com",
                pathname: "/**",
            },
        ],
    },
};

export default nextConfig;
