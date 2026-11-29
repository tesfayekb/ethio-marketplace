import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { walkFiles } from "../../../../scripts/conformance/kit";

/**
 * D232 — ONE AD VIEW. Every place that shows an ad draws the buyer's view through
 * `ListingDetail` (listing-detail.tsx); the actor (the buyer, the owner, staff, the seller's
 * preview) decides only what is recorded. This census names the four mounts and refuses a screen
 * that draws an ad's sections by itself: the sections' parts (the gallery, the safety box, the
 * box layout, the key facts, the deal lines, the current section) are imported by
 * listing-detail.tsx alone.
 */
export const MOUNTS = [
  "src/features/admin-listings/listing-page.tsx",
  "src/features/my-listings/my-listing-page.tsx",
  "src/features/posting/preview/preview-sheet.tsx",
  "src/routes/l.$slug.tsx",
] as const;

const SECTION_PARTS = [
  "photo-gallery",
  "safety-box",
  "box-layout",
  "key-facts",
  "deal-lines",
  "listing-section",
] as const;

const HOME = "src/features/posting/preview/listing-detail.tsx";

/** `file | reason | until`: a screen that draws an ad's sections by itself, owed a move. */
export const AD_VIEW_ALLOWLIST = `
src/features/posting/listing-preview.tsx | the wizard's and review's own preview card (title, price, cover, deal lines); moving its two mounts onto ListingDetail changes their tests' assertions, owed a ruling (L2 finding) | 2026-12-31
`;

/** Whether the text mounts ListingDetail. */
export function mountsDetail(text: string): boolean {
  return /<ListingDetail[\s/>]/.test(text);
}

/** The section parts the text imports. */
export function sectionImports(text: string): string[] {
  return SECTION_PARTS.filter((part) => new RegExp(`from\\s+["'][^"']*/${part}["']`).test(text));
}

function lines(): Map<string, string> {
  const today = new Date().toISOString().slice(0, 10);
  const map = new Map<string, string>();
  for (const line of AD_VIEW_ALLOWLIST.split("\n").filter((text) => text.trim() !== "")) {
    const cells = line.split("|").map((cell) => cell.trim());
    if (cells.length !== 3 || cells.some((cell) => cell === ""))
      throw new Error(`malformed: ${line}`);
    const [key, reason, until] = cells;
    if (/^\d{4}-\d{2}-\d{2}$/.test(until)) {
      if (until < today) throw new Error(`expired allowance: ${line}`);
    } else if (!/^(?:INC|DEC)-\d+$/.test(until)) throw new Error(`invalid until: ${line}`);
    map.set(key, reason);
  }
  return map;
}

function sources(): Map<string, string> {
  return new Map(
    walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true, skip: /\.census\./ }).map((path) => [
      path,
      readFileSync(path, "utf8"),
    ]),
  );
}

describe("every place that shows an ad draws it through ListingDetail (D232)", () => {
  it("ADV-1 ListingDetail is mounted by exactly the four screens", () => {
    const found = [...sources()].filter(([, text]) => mountsDetail(text)).map(([path]) => path);
    expect(found.sort()).toEqual([...MOUNTS].sort());
  });

  it("ADV-2 no screen but listing-detail.tsx imports an ad's section parts", () => {
    const allowed = lines();
    const found = [...sources()]
      .filter(([path, text]) => path !== HOME && sectionImports(text).length > 0)
      .map(([path]) => path)
      .filter(
        (path) => !/\/preview\/(?:photo-gallery|listing-section|box-layout)\.tsx?$/.test(path),
      );
    expect(found.filter((path) => !allowed.has(path))).toEqual([]);
    expect([...allowed.keys()].filter((path) => !found.includes(path))).toEqual([]);
  });

  it("ADV-3 a planted screen drawing an ad's section is refused", () => {
    const planted = `import { PhotoGallery } from "@/features/posting/preview/photo-gallery";`;
    expect(sectionImports(planted)).toEqual(["photo-gallery"]);
    expect(mountsDetail("<ListingDetail {...view} />")).toBe(true);
    expect(mountsDetail("<ListingDetailX />")).toBe(false);
  });
});
