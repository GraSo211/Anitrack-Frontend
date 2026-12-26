import { bannerRecapYear, latestRecapYear } from "@/utils/recapSeason";

describe("temporada del recap", () => {
  it.each([
    ["2026-12-01T02:59:00Z", null, null],
    ["2026-12-01T03:00:00Z", 2026, 2026],
    ["2027-01-31T12:00:00Z", 2026, 2026],
    ["2027-02-01T12:00:00Z", null, 2026],
    ["2027-12-05T12:00:00Z", 2027, 2027],
  ])("%s", (now, banner, latest) => {
    expect(bannerRecapYear(new Date(now))).toBe(banner);
    expect(latestRecapYear(new Date(now))).toBe(latest);
  });
});
