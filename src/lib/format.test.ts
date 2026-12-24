import { afterEach, describe, expect, it } from "vitest";

import { calendarOf, registerCalendars } from "./format-locale";
import {
  type DateIntent,
  dateFormatter,
  formatDate,
  formatNumber,
  formatRelative,
  moneyText,
  numberFormatter,
} from "./format";

/** INC-985 (Foundations turn L-1, B1/B5) — one formatter per intent, on formatLocale. */
const OCTOBER = new Date("2026-10-29T10:05:00Z");

describe("formatters by intent (INC-985)", () => {
  it("FMT-1 English keeps its CLDR styles (day, full, digits, day-month, month-year)", () => {
    expect(formatDate("day", OCTOBER, "en", "UTC")).toBe("29 Oct 2026");
    expect(formatDate("dayFull", OCTOBER, "en", "UTC")).toBe("Thursday, 29 October 2026");
    expect(formatDate("dayNumeric", OCTOBER, "en", "UTC")).toBe("29/10/2026");
    expect(formatDate("dayMonth", OCTOBER, "en", "UTC")).toBe("29 Oct");
    expect(formatDate("monthYear", OCTOBER, "en", "UTC")).toBe("October 2026");
  });

  it("FMT-2 English times: to the minute, digits, seconds and with the zone's name", () => {
    expect(formatDate("dayTime", OCTOBER, "en", "UTC")).toBe("29 Oct 2026, 10:05");
    expect(formatDate("dayTimeNumeric", OCTOBER, "en", "UTC")).toBe("29/10/2026, 10:05");
    expect(formatDate("moment", OCTOBER, "en", "UTC")).toBe("29/10/2026, 10:05:00");
    expect(formatDate("dayTimeZone", OCTOBER, "en", "UTC")).toBe("29 Oct 2026, 10:05:00 UTC");
  });

  it("FMT-3 Amharic writes the month in full, never the cut CLDR short month", () => {
    for (const intent of [
      "day",
      "dayFull",
      "dayMonth",
      "dayTime",
      "dayTimeZone",
      "monthYear",
    ] as const) {
      const text = formatDate(intent, OCTOBER, "am", "UTC");
      expect(text, intent).toContain("ኦክቶበር");
      expect(`${text} `, intent).not.toMatch(/ኦክቶ /);
    }
    expect(formatDate("day", OCTOBER, "am", "UTC")).toBe("29 ኦክቶበር 2026");
  });

  it("FMT-4 Amharic never uses dateStyle medium/short", () => {
    for (const intent of ["day", "dayNumeric", "dayTime", "dayTimeNumeric", "moment"] as const) {
      const options = dateFormatter(intent, "am").resolvedOptions();
      expect(options.dateStyle, intent).toBeUndefined();
    }
  });

  it("FMT-5 a time zone is honoured (the viewer's own zone for legal moments)", () => {
    expect(formatDate("dayTime", OCTOBER, "en", "Africa/Addis_Ababa")).toBe("29 Oct 2026, 13:05");
  });

  it("FMT-6 numbers: a count groups, an exact number keeps every decimal", () => {
    expect(formatNumber(1234567, "en")).toBe("1,234,567");
    expect(formatNumber(1.23456789, "en", "exact")).toBe("1.23456789");
    expect(formatNumber(1.23456789, "en")).toBe("1.235");
  });

  it("FMT-7 an unknown or malformed language formats in English", () => {
    expect(formatDate("day", OCTOBER, "zz-not-a-tag!", "UTC")).toBe("29 Oct 2026");
    expect(formatRelative(-1, "day", "!!")).toBe("yesterday");
    expect(formatRelative(-1, "day", "am")).toBe(
      new Intl.RelativeTimeFormat("am", { numeric: "auto" }).format(-1, "day"),
    );
  });

  it("FMT-8 one cached instance per intent and resolved locale", () => {
    expect(dateFormatter("day", "en")).toBe(dateFormatter("day", "en"));
    expect(dateFormatter("day", "en")).not.toBe(dateFormatter("day", "am"));
    expect(dateFormatter("day", "en", "UTC")).not.toBe(dateFormatter("day", "en"));
    expect(numberFormatter("count", "am")).toBe(numberFormatter("count", "am"));
  });

  it("FMT-12 money: the amount by intent, then the currency, one space between (DEC-349)", () => {
    expect(moneyText(1500, "XTS", "en")).toBe("1,500 XTS");
    expect(moneyText(7.25, "XTS", "am")).toBe(`${formatNumber(7.25, "am")} XTS`);
    expect(moneyText(1.23456789, "XTS", "en", "exact")).toBe("1.23456789 XTS");
    expect(moneyText(5, "", "en")).toBe("5");
  });

  it("FMT-14 a percent share uses the reader's percent style with at most one decimal", () => {
    expect(formatNumber(0.75, "en", "percent")).toBe("75%");
    expect(formatNumber(0.7567, "en", "percent")).toBe("75.7%");
    expect(formatNumber(0.7567, "am", "percent")).toBe(
      new Intl.NumberFormat("am", { style: "percent", maximumFractionDigits: 1 }).format(0.7567),
    );
  });

  it("FMT-13 money keeps the digits' own spaces: a narrow no-break space never becomes a breaking one", () => {
    const french = moneyText(1500, "XTS", "fr");
    expect(french).toBe(`${formatNumber(1500, "fr")} XTS`);
    expect(french).toContain("\u202F");
    expect(moneyText(1500, "XTS", "en")).toBe("1,500 XTS");
  });
});

/**
 * L5A2 (ruling 5) — CNV-4…CNV-6: both dates. The language rows are stood in; the second calendar
 * is whichever one the platform knows that is not the language's own, so no calendar, language or
 * country is the rule here. CNV-7 (the calendar's road from the languages read) is the
 * provider's, in src/i18n/provider-calendar.test.tsx.
 */
describe("both dates (L5A2, ruling 5)", () => {
  const own = (language: string) =>
    new Intl.DateTimeFormat(language === "am" ? "am-ET" : "en-GB").resolvedOptions().calendar;
  const dayMonth = (calendar?: string) =>
    new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
      ...(calendar === undefined ? {} : { calendar }),
    }).format(OCTOBER);
  const others = Intl.supportedValuesOf("calendar").filter(
    (name) => name !== own("en") && name !== own("am"),
  );
  /** A calendar that writes this day and month differently, and one that writes them alike. */
  const SECOND = others.find((name) => dayMonth(name) !== dayMonth());
  const year = (calendar?: string) =>
    new Intl.DateTimeFormat("en-GB", {
      year: "numeric",
      timeZone: "UTC",
      ...(calendar === undefined ? {} : { calendar }),
    }).format(OCTOBER);
  const ALIKE = others.find((name) => dayMonth(name) === dayMonth() && year(name) !== year());
  if (SECOND === undefined || ALIKE === undefined)
    throw new Error("the platform knows no second calendar");
  const plainly = (intent: DateIntent, language: string) => {
    registerCalendars([]);
    return formatDate(intent, OCTOBER, language, "UTC");
  };
  const row = (code: string, calendar?: string | null) =>
    calendar === undefined ? { code } : { code, calendar };
  afterEach(() => registerCalendars([]));

  it("CNV-4 a language whose row names a calendar reads that calendar's date first and the date as before in brackets, the month in full where the language writes it in full", () => {
    const before = { en: plainly("day", "en"), am: plainly("day", "am") };
    registerCalendars([row("en", SECOND), row("am", SECOND)]);
    const second = (locale: string, options: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(locale, { ...options, calendar: SECOND, timeZone: "UTC" }).format(
        OCTOBER,
      );
    const english = second("en-GB", { dateStyle: "medium" });
    const amharic = second("am-ET", { day: "numeric", month: "long", year: "numeric" });
    expect(english).not.toBe(before.en);
    expect(formatDate("day", OCTOBER, "en", "UTC")).toBe(`${english} (${before.en})`);
    expect(formatDate("day", OCTOBER, "am", "UTC")).toBe(`${amharic} (${before.am})`);
    expect(dateFormatter("day", "am", "UTC").format(OCTOBER)).toBe(`${amharic} (${before.am})`);
    expect(before.am).toContain("ኦክቶበር");
  });

  it("CNV-5 a language whose row names none, or holds no row, reads the one date as before; a name the platform does not know, or the language's own calendar, is no second calendar; each read replaces what was held", () => {
    const before = { en: plainly("day", "en"), am: plainly("day", "am") };
    registerCalendars([row("en", null), row("am", SECOND)]);
    expect(calendarOf("en")).toBeNull();
    expect(calendarOf("am")).toBe(SECOND);
    expect(formatDate("day", OCTOBER, "en", "UTC")).toBe(before.en);
    expect(formatDate("day", OCTOBER, "am", "UTC")).not.toBe(before.am);
    expect(formatDate("day", OCTOBER, "om", "UTC")).toBe(plainly("day", "om"));
    for (const name of ["", "scratchcal", "!!", own("en")]) {
      registerCalendars([row("en", name)]);
      expect(formatDate("day", OCTOBER, "en", "UTC")).toBe(before.en);
    }
    registerCalendars([row("en"), row("am")]);
    expect(calendarOf("am")).toBeNull();
    expect(formatDate("day", OCTOBER, "am", "UTC")).toBe(before.am);
  });

  it("CNV-6 every intent: one that names a day, month or year reads both dates, a time is said once with the first date and the brackets hold the date alone, and a weekday's letter is said once; the time zone holds for both", () => {
    const intents: DateIntent[] = [
      "day",
      "dayFull",
      "dayNumeric",
      "dayMonth",
      "dayTime",
      "dayTimeNumeric",
      "moment",
      "dayTimeZone",
      "monthYear",
      "weekdayNarrow",
    ];
    const dateOnly: Partial<Record<DateIntent, DateIntent>> = {
      dayTime: "day",
      dayTimeNumeric: "dayNumeric",
      moment: "dayNumeric",
    };
    for (const language of ["en", "am"]) {
      const before = new Map(intents.map((intent) => [intent, plainly(intent, language)]));
      registerCalendars([row(language, SECOND)]);
      for (const intent of intents) {
        const text = formatDate(intent, OCTOBER, language, "UTC");
        const plain = before.get(intent) ?? "";
        if (intent === "weekdayNarrow") {
          expect(text).toBe(plain);
          continue;
        }
        const bracket = /^(.+) \((.+)\)$/.exec(text);
        expect(bracket, `${intent} in ${language}: ${text}`).not.toBeNull();
        expect(bracket?.[1]).not.toBe(plain);
        const date = dateOnly[intent];
        if (date !== undefined) expect(bracket?.[2]).toBe(before.get(date));
        else if (intent !== "dayTimeZone") expect(bracket?.[2]).toBe(plain);
        // The time is said once: the brackets never repeat the first date's minutes.
        if (date !== undefined || intent === "dayTimeZone") {
          expect(bracket?.[1]).toContain("10:05");
          expect(bracket?.[2]).not.toContain("10:05");
        }
      }
    }
    // Two calendars that write a day and month alike say them once, and the year both ways.
    registerCalendars([row("en", ALIKE)]);
    expect(formatDate("dayMonth", OCTOBER, "en", "UTC")).toBe(plainly("dayMonth", "en"));
    registerCalendars([row("en", ALIKE)]);
    expect(formatDate("day", OCTOBER, "en", "UTC")).toMatch(/^.+ \(29 Oct 2026\)$/);
    // The zone moves both dates together: a moment past midnight in one zone is the next day.
    registerCalendars([row("en", SECOND)]);
    const late = new Date("2026-10-29T23:30:00Z");
    expect(formatDate("day", late, "en", "Pacific/Kiritimati")).toBe(
      formatDate("day", new Date("2026-10-30T12:00:00Z"), "en", "UTC"),
    );
    // And the cache keeps one instance per calendar: a new read is a new formatter.
    const held = dateFormatter("day", "en", "UTC");
    expect(dateFormatter("day", "en", "UTC")).toBe(held);
    registerCalendars([]);
    expect(dateFormatter("day", "en", "UTC")).not.toBe(held);
  });
});
