import { afterAll, describe, expect, it } from "vitest";
import { nextDayStart, parseDay } from "./date-day";

const previousZone = process.env["TZ"];
process.env["TZ"] = "America/New_York";
afterAll(() => {
  if (previousZone === undefined) delete process.env["TZ"];
  else process.env["TZ"] = previousZone;
});

describe("picked days as local instants", () => {
  it.each([
    ["2026-04-30", "2026-04-30T04:00:00.000Z", "2026-05-01T04:00:00.000Z"],
    ["2026-12-31", "2026-12-31T05:00:00.000Z", "2027-01-01T05:00:00.000Z"],
    ["2028-02-29", "2028-02-29T05:00:00.000Z", "2028-03-01T05:00:00.000Z"],
  ])("a month, year or leap-day boundary: %s", (day, start, end) => {
    expect(parseDay(day)?.toISOString()).toBe(start);
    expect(nextDayStart(day)?.toISOString()).toBe(end);
  });
  it("the spring clock change is 23 hours, not 24", () => {
    expect(parseDay("2026-03-08")?.toISOString()).toBe("2026-03-08T05:00:00.000Z");
    expect(nextDayStart("2026-03-08")?.toISOString()).toBe("2026-03-09T04:00:00.000Z");
  });
  it("the autumn clock change is 25 hours, not 24", () => {
    expect(parseDay("2026-11-01")?.toISOString()).toBe("2026-11-01T04:00:00.000Z");
    expect(nextDayStart("2026-11-01")?.toISOString()).toBe("2026-11-02T05:00:00.000Z");
  });
  it.each(["2026-02-29", "2026-02-31", "2026-13-01", "not a day", "2026-01-01T00:00:00Z"])(
    "a non-day is refused: %s",
    (day) => {
      expect(parseDay(day)).toBeNull();
      expect(nextDayStart(day)).toBeNull();
    },
  );
});
