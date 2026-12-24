import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { formatDate } from "@/lib/format";
import { calendarOf, registerCalendars } from "@/lib/format-locale";

/**
 * L5A2 (ruling 5) — CNV-7: THE CALENDAR'S ROAD. The provider's one languages read asks for each
 * row's `calendar` and hands the rows to the date formatter's registration; a date then follows
 * the language's own row. The read is answered by a stubbed fetch with stood-in rows; the second
 * calendar is one the platform knows that is not the stood-in languages' own, so no calendar,
 * language or country is the rule here.
 */
vi.mock("@/lib/supabase-door", () => ({
  projectEnv: () => ({ url: "https://abcdefghijklmnop.supabase.co", key: "publishable" }),
}));
vi.mock("@/features/auth/preferred-language", () => ({
  fetchPreferredLanguage: () => Promise.resolve({ ok: true, code: null }),
  savePreferredLanguage: () => Promise.resolve({ ok: true }),
}));
vi.mock("./bundle", () => ({
  fetchUiBundle: () => Promise.resolve({ bundle: null, reason: "test" }),
  fetchEntityBundle: () => Promise.resolve({ bundle: null, reason: "test" }),
}));

const { I18nProvider } = await import("./provider");
const { useI18n } = await import("./i18n-context");

const DAY = new Date("2026-10-29T10:05:00Z");
const text = (calendar?: string) =>
  new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeZone: "UTC",
    ...(calendar === undefined ? {} : { calendar }),
  }).format(DAY);
const SECOND = Intl.supportedValuesOf("calendar").find((name) => text(name) !== text());
if (SECOND === undefined) throw new Error("the platform knows no second calendar");

const row = (code: string, sort: number, calendar: string | null | undefined) => ({
  code,
  name_en: code,
  name_native: code,
  rtl: false,
  sort,
  country_codes: [],
  ...(calendar === undefined ? {} : { calendar }),
});
const asked: string[] = [];

function Probe() {
  const { publicLanguages } = useI18n();
  return (
    <p data-testid="languages">{publicLanguages.map((language) => language.code).join(",")}</p>
  );
}

function answer(rows: unknown, status = 200) {
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string) => {
      asked.push(String(url));
      return String(url).includes("/rest/v1/languages")
        ? Promise.resolve(new Response(JSON.stringify(rows), { status }))
        : new Promise(() => undefined);
    }),
  );
}

beforeEach(() => {
  asked.length = 0;
  window.localStorage.clear();
  registerCalendars([]);
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => {
  registerCalendars([]);
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("the calendar's road from the languages read (L5A2, ruling 5)", () => {
  it("CNV-7 the one languages read asks for each row's calendar; a language whose row names one reads both dates and a language whose row names none, or holds no such cell, reads the one date as before", async () => {
    const before = formatDate("day", DAY, "en", "UTC");
    answer([row("en", 0, null), row("xx", 1, SECOND), row("yy", 2, undefined)]);
    render(
      <I18nProvider>
        <Probe />
      </I18nProvider>,
    );
    await waitFor(() => expect(screen.getByTestId("languages").textContent).toBe("en,xx,yy"));
    const reads = asked.filter((url) => url.includes("/rest/v1/languages"));
    expect(reads).toHaveLength(1);
    expect(new URL(reads[0] ?? "").searchParams.get("select")?.split(",")).toContain("calendar");
    expect(calendarOf("xx")).toBe(SECOND);
    expect(calendarOf("en")).toBeNull();
    expect(calendarOf("yy")).toBeNull();
    expect(formatDate("day", DAY, "en", "UTC")).toBe(before);
    expect(formatDate("day", DAY, "yy", "UTC")).toBe(before);
    expect(formatDate("day", DAY, "xx", "UTC")).toBe(`${text(SECOND)} (${before})`);
  });

  it("CNV-7b a languages read that fails leaves every date as it was: no calendar is held", async () => {
    const before = formatDate("day", DAY, "xx", "UTC");
    answer({ message: "scratch" }, 500);
    render(
      <I18nProvider>
        <Probe />
      </I18nProvider>,
    );
    await waitFor(() =>
      expect(asked.filter((url) => url.includes("/rest/v1/languages")).length).toBeGreaterThan(1),
    );
    await waitFor(() => expect(document.documentElement).toBeInTheDocument());
    expect(calendarOf("xx")).toBeNull();
    expect(formatDate("day", DAY, "xx", "UTC")).toBe(before);
    expect(screen.getByTestId("languages").textContent).toBe("en");
  });
});
