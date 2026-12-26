const FIRST_YEAR = 2026;

/** Same time zone the backend uses to open each recap. */
const localDate = (now: Date) => {
    const [year, month] = now.toLocaleDateString("en-CA", { timeZone: "America/Argentina/Buenos_Aires" }).split("-").map(Number);
    return { year, month };
};

/** Newest recap that can be opened: each one opens in December and stays open. */
export function latestRecapYear(now = new Date()): number | null {
    const { year, month } = localDate(now);
    const latest = month === 12 ? year : year - 1;
    return latest >= FIRST_YEAR ? latest : null;
}

/** Recap to announce on the home page, only during December and January. */
export function bannerRecapYear(now = new Date()): number | null {
    const { month } = localDate(now);
    return month === 12 || month === 1 ? latestRecapYear(now) : null;
}

/** Year in a /recap/{year} address; the backend decides whether it is open. */
export const parseRecapYear = (value: string): number | null => (/^20\d{2}$/.test(value) ? Number(value) : null);
