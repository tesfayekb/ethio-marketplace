import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { describe, expect, it, vi } from "vitest";

import { codeOf, TREE_SCAN_MS, walkFiles } from "../../../scripts/conformance/kit";

vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * INC-1755 — PCC-1, A PAGE'S CONTENT SITS ON THE SHARED CARD. Contact, My requests and the staff
 * Inbox's request landed with their sections straight on the page's ground, and every test passed:
 * none asked for the card. This census reads each page (a feature file that draws `PageShell`, or an
 * admin page's frame `admin-section-…`) with the files of its own feature folder it draws, and holds
 * it to one of the shared surfaces: `Section`, `PageCard`, `CARD_SURFACE`, `DataTable` or the ads'
 * own `ListingCard`.
 *
 * It MISSES: one bare block on a page that has a card elsewhere; a page drawn in its route file.
 * The pictures of a new page are looked at before its merge for those.
 */
const SURFACE =
  /<(?:Section|PageCard|DataTable|ListingCard)\b|\bCARD_SURFACE\b|\bPAGE_CARD_CLASS\b/;
const PAGE = /<PageShell\b|data-testid="admin-section-/;

/** A page that carries no card, with its reason and what ends the line. */
const BARE: Readonly<Record<string, string>> = {
  "src/features/admin-inbox/inbox-frame.tsx":
    "the Inbox's frame, not a page: each page inside it is read by its own file; ends with the frame",
};

function drawn(file: string, folder: string, seen: Set<string>): Set<string> {
  if (seen.has(file)) return seen;
  seen.add(file);
  for (const [, from] of readFileSync(file, "utf8").matchAll(
    /(?:from|import\()\s*"((?:@\/|\.)[^"]+)"/g,
  )) {
    const base = from?.startsWith("@/")
      ? join("src", from.slice(2))
      : join(dirname(file), from ?? "");
    const found = [`${base}.tsx`, `${base}.ts`].find((path) => existsSync(path));
    if (found?.startsWith(folder)) drawn(found, folder, seen);
  }
  return seen;
}

const PAGES = walkFiles(["src/features"], { ext: ["tsx"], skipTests: true }).filter((file) =>
  PAGE.test(readFileSync(file, "utf8")),
);
const bare = (files: Iterable<string>) =>
  ![...files].some((file) => SURFACE.test(readFileSync(file, "utf8")));

describe("a page's content sits on the shared card (INC-1755)", () => {
  it("PCC-1 every page draws a shared surface, itself or through its own feature's files", () => {
    expect(PAGES.length).toBeGreaterThanOrEqual(30);
    const loose = PAGES.filter((file) => bare(drawn(file, `${dirname(file)}/`, new Set())));
    expect(loose.sort()).toEqual(Object.keys(BARE).sort());
  });

  it("PCC-2 the census sees the three pages that landed bare, now on the card", () => {
    for (const page of [
      "src/features/contact/contact-page.tsx",
      "src/features/contact/requests-page.tsx",
      "src/features/admin-inbox/support-page.tsx",
    ])
      expect(PAGES).toContain(page);
    expect(SURFACE.test('<section data-testid="x">')).toBe(false);
    expect(SURFACE.test('<Section testid="x">')).toBe(true);
  });

  it("PCC-3 no file draws a <main> by hand: a page is PageShell's, and the shell's own is the one place (INC-1777)", () => {
    const byHand = walkFiles(["src"], { ext: ["tsx"], skipTests: true }).filter((file) =>
      /<main\b/.test(codeOf(readFileSync(file, "utf8"))),
    );
    expect(byHand).toEqual(["src/components/app-shell.tsx"]);
  });
});
