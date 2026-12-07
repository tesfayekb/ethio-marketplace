import { afterAll, expect, it } from "vitest";
import { dayEnd, dayStart } from "./price-forms";
const previousZone = process.env["TZ"];
process.env["TZ"] = "America/New_York";
afterAll(() => {
  if (previousZone === undefined) delete process.env["TZ"];
  else process.env["TZ"] = previousZone;
});

it("today and blank starts stay null so the door chooses the save instant", () => {
  expect(dayStart("2026-03-08", "2026-03-08")).toBeNull();
  expect(dayStart("", "2026-03-08")).toBeNull();
});
it("price bounds use local day starts and an exclusive next-day end", () => {
  expect(dayStart("2026-03-08", "2026-03-07")).toBe("2026-03-08T05:00:00.000Z");
  expect(dayEnd("2026-03-08")).toBe("2026-03-09T04:00:00.000Z");
});
it("impossible days are refused instead of rolling into another month", () => {
  expect(dayStart("2026-02-31", "2026-02-01")).toBeNull();
  expect(dayEnd("2026-02-31")).toBeNull();
});
