import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { walkFiles } from "../../../scripts/conformance/kit";

import { WORDED_EVENTS } from "./notice-words";

/**
 * Stage 2 (DEC-490) — THE NOTICE WORDS CENSUS (NWC-1…3). A notice's sentence is drawn through
 * `noticeLine` (notice-words.ts) alone: a screen that names a notice key, or an event's own key,
 * by itself is a second wording of the same event. Read by text over src/ (the locale files, this
 * module and the tests aside and the events list it draws from).
 */
const HOME = "src/features/notices/notice-words.ts";
const LIST = "src/lib/notice-events.ts"; // the events the words draw from (CF-NTC-4 holds it equal to scripts/notices/events.txt)
const KEY = /["'`](?:notices\.event\.|notices\.general|admin\.safety\.notices\.(?:event|action)\.)/;
const EVENT =
  /["'`](?:listing\.(?:needs_edits|refused|held|person_decision)|appeal\.result|staff\.(?:severe_hold|item_failed|setting_changed))["'`]/;

type Finding = { file: string; line: number; what: string };

export function noticeKeySites(entries: ReadonlyArray<{ file: string; text: string }>): Finding[] {
  const found: Finding[] = [];
  for (const { file, text } of entries) {
    if (file === HOME || file === LIST || file.startsWith("src/i18n/locales/")) continue;
    text.split("\n").forEach((row, index) => {
      if (KEY.test(row))
        found.push({ file, line: index + 1, what: "a notice key outside noticeLine" });
      else if (EVENT.test(row))
        found.push({ file, line: index + 1, what: "a notice event's key outside noticeLine" });
    });
  }
  return found;
}

const show = (found: Finding[]) =>
  found.map(({ file, line, what }) => `${file}:${line} ${what}`).join("\n");

describe("a notice's words have one home (Stage 2, DEC-490)", () => {
  it("NWC-1 no screen names a notice key or an event's key by itself", () => {
    const entries = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true }).map((file) => ({
      file,
      text: readFileSync(file, "utf8"),
    }));
    expect(show(noticeKeySites(entries))).toBe("");
  }, 30_000);

  it("NWC-2 the census refuses a planted row and passes the reader's own use", () => {
    const planted = [
      {
        file: "src/features/notices/notice-row.tsx",
        text: 'const a = t("notices.event.refused");\nconst b = event === "staff.severe_hold";\nconst c = noticeLine(notice).key;\n',
      },
      { file: HOME, text: 'const k = "notices.event.refused";\n' },
    ];
    expect(show(noticeKeySites(planted))).toBe(
      [
        "src/features/notices/notice-row.tsx:1 a notice key outside noticeLine",
        "src/features/notices/notice-row.tsx:2 a notice event's key outside noticeLine",
      ].join("\n"),
    );
  });

  it("NWC-3 every notice key of the catalogues is one the reader can answer, in both languages", () => {
    const home = readFileSync(HOME, "utf8");
    const prefixes = ["notices.", "admin.safety.notices."];
    for (const [name, file] of Object.entries({ en, am }))
      for (const key of Object.keys(file))
        if (prefixes.some((prefix) => key.startsWith(prefix)))
          expect(home.includes(`"${key}"`), `${name}: ${key} is read by no line of ${HOME}`).toBe(
            true,
          );
    expect(WORDED_EVENTS).toEqual([
      "ads.saved_gone",
      "ads.saved_news",
      "appeal.result",
      "cases.answered",
      "listing.held",
      "listing.needs_edits",
      "listing.person_decision",
      "listing.refused",
      "messages.received_buying",
      "messages.received_selling",
      "messages.received_shop",
      "messages.report_closed",
      "questions.published",
      "questions.to_answer",
      "shop.member_changed",
      "shop.strike",
      "staff.ai_credit_low",
      "staff.ai_provider_back",
      "staff.ai_provider_stopped",
      "staff.item_failed",
      "staff.legal_case",
      "staff.privacy_case",
      "staff.setting_changed",
      "staff.severe_hold",
      "staff.standing_case",
      "staff.support_case",
      "standing.limit",
      "standing.paused",
      "standing.strike",
    ]);
  });
});
