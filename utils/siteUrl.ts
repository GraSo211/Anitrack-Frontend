const LOCAL_URL = "http://localhost:3000";

/**
 * Absolute base URL of the site, used for canonicals, Open Graph, sitemap and robots.
 * Falls back to Vercel's production domain so a missing NEXT_PUBLIC_SITE_URL
 * doesn't leave production pointing at localhost.
 */
export function getSiteUrl(env: NodeJS.ProcessEnv = process.env): string {
    const explicit = env.NEXT_PUBLIC_SITE_URL?.trim();
    if (explicit) return explicit.replace(/\/+$/, "");

    const vercel = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
    if (vercel) return `https://${vercel.replace(/\/+$/, "")}`;

    return LOCAL_URL;
}
