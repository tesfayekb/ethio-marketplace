import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { walkFiles } from "../../../scripts/conformance/kit";

/**
 * INC-1658 — NSS-1, THE NOTICE SETTINGS SIT IN A SETTINGS PAGE. They were built under each
 * Notifications list, outside the product's own pattern (one Settings page of sections). This
 * census reads every source file and holds the importers of the section (`notice-settings`) to the
 * two Settings pages by name: My settings (src/routes/settings.tsx) and Seller settings. Admin
 * settings holds site-wide settings alone and nothing personal (DEC-702), so no admin file is one. A Notifications page, or any other screen, that imports it fails (NSS-3 plants one).
 * NSS-2 (the section never draws without a row) is the section's own test, notice-settings.test.tsx.
 *
 * It MISSES: a file that reaches the section through a re-export of another module. No allowance lines.
 */
const SETTINGS_PAGES: readonly string[] = [
  "src/routes/settings.tsx",
  "src/features/notices/seller-settings-page.tsx",
];
const IMPORT =
  /from\s+"(?:@\/features\/notices|\.)\/notice-settings"|import\("[^"]*\/notice-settings"\)/;

/** The files that import the section and are not a Settings page. */
function loose(files: readonly { path: string; text: string }[]): string[] {
  return files
    .filter((file) => IMPORT.test(file.text) && !SETTINGS_PAGES.includes(file.path))
    .map((file) => file.path);
}

const FILES = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true }).map((path) => ({
  path,
  text: readFileSync(path, "utf8"),
}));

describe("the notice settings sit in a Settings page (INC-1658)", () => {
  it("NSS-1 the section is imported by the two Settings pages and by no other screen, and by no admin file (DEC-702)", () => {
    const importers = FILES.filter((file) => IMPORT.test(file.text)).map((file) => file.path);
    expect([...importers].sort()).toEqual([...SETTINGS_PAGES].sort());
    expect(loose(FILES)).toEqual([]);
    // Every Settings page is a file whose name says so.
    for (const page of SETTINGS_PAGES) expect(page).toMatch(/settings(?:-page)?\.tsx$/);
    expect(importers.filter((path) => /\/admin[-/.]/.test(path))).toEqual([]);
  });

  it("NSS-3 a planted Notifications page that imports the section is named, by either spelling of the import", () => {
    expect(
      loose([
        {
          path: "src/features/notices/panel-notices.tsx",
          text: 'import { NoticeSettings } from "./notice-settings";',
        },
        {
          path: "src/features/admin-safety/notices-page.tsx",
          text: 'import { NoticeSettings } from "@/features/notices/notice-settings";',
        },
        {
          path: "src/features/notices/notice-settings-link.tsx",
          text: 'import { NOTICE_SETTINGS } from "./notice-words";',
        },
        { path: "src/routes/settings.tsx", text: 'from "@/features/notices/notice-settings"' },
      ]),
    ).toEqual([
      "src/features/notices/panel-notices.tsx",
      "src/features/admin-safety/notices-page.tsx",
    ]);
  });
});
