import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "../../../scripts/conformance/kit";
import { ADMIN_SECTIONS } from "./sections";

/**
 * INC-1494 — A SECTION'S PAGE DRAWS ITS SECTION'S FRAME. The browser tests find a section's page by
 * its frame, `admin-section-<id>` (e2e/admin-guides.spec.ts AG-1, `sectionFrame`), and two pages
 * draw their own frame (`OWN_FRAMES` below; AG-1 names the same two). Emergency stop drew
 * `admin-section-safety-stop` for the section `safetyStop`, and AG-1 waited for a frame no page drew
 * (run 47516319864). Every section in ADMIN_SECTIONS has a source file under src/ that draws its
 * frame, written out as `data-testid="<frame>"`, or the shared page `<AdminSectionPage id="<id>"`
 * (section-page.tsx draws `admin-section-<id>`).
 */
const OWN_FRAMES: Readonly<Record<string, string>> = {
  audit: "admin-audit",
  legal: "legal-page",
};

function frameOf(id: string): string {
  return OWN_FRAMES[id] ?? `admin-section-${id}`;
}

/** The sections whose frame no source text draws. */
function undrawn(ids: readonly string[], texts: readonly string[]): string[] {
  return ids.filter(
    (id) =>
      !texts.some(
        (text) =>
          text.includes(`data-testid="${frameOf(id)}"`) ||
          text.includes(`<AdminSectionPage id="${id}"`),
      ),
  );
}

describe("SEC-FR — every admin section's page draws its section's frame (INC-1494)", () => {
  it(
    "SEC-FR-1 every section in ADMIN_SECTIONS has a page under src/ that draws its frame",
    () => {
      const texts = walkFiles(["src"], { ext: ["tsx"], skipTests: true }).map((file) =>
        readFileSync(file, "utf8"),
      );
      expect(
        undrawn(
          ADMIN_SECTIONS.map((section) => section.id),
          texts,
        ),
      ).toEqual([]);
    },
    // The census reads every .tsx file under src/ (kit.ts's TREE_SCAN_MS, CF-SLOW-1).
    TREE_SCAN_MS,
  );

  it("SEC-FR-2 a page that draws its frame in another spelling is found (the planted bypass)", () => {
    expect(
      undrawn(
        ["safetyStop", "images", "audit"],
        [
          '<div data-testid="admin-section-safety-stop">',
          '<AdminSectionPage id="images" />',
          '<div data-testid="admin-audit">',
        ],
      ),
    ).toEqual(["safetyStop"]);
  });

  it("SEC-FR-3 the census's own frames are the ones AG-1 reads (e2e/admin-guides.spec.ts OWN_FRAMES)", () => {
    const spec = readFileSync("e2e/admin-guides.spec.ts", "utf8");
    const block = /const OWN_FRAMES = new Map\(\[([\s\S]*?)\]\);/.exec(spec)?.[1] ?? "";
    const pairs = [...block.matchAll(/\["([^"]+)", "([^"]+)"\]/g)].map((match) => [
      match[1],
      match[2],
    ]);
    expect(pairs.length).toBeGreaterThan(0);
    expect(Object.fromEntries(pairs)).toEqual(OWN_FRAMES);
  });
});
