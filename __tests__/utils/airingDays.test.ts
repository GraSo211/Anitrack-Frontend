import { daysStartingToday } from "@/utils/airingDays";

describe("daysStartingToday", () => {
    afterEach(() => jest.useRealTimers());

    it("empieza por hoy y recorre los siete días en orden", () => {
        jest.useFakeTimers().setSystemTime(new Date(2026, 11, 8, 12));
        expect(daysStartingToday().map((d) => d.key)).toEqual([
            "tuesday",
            "wednesday",
            "thursday",
            "friday",
            "saturday",
            "sunday",
            "monday",
        ]);
    });
});
