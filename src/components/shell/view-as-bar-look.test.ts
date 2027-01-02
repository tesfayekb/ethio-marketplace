import { readFileSync } from "node:fs";
import { expect, it, vi } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "../../../scripts/conformance/kit";

import { VIEW_AS_BAR_CLASS } from "./view-as-bar-look";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

const BARS = [
  "src/components/shell/impersonation-notice.tsx",
  "src/features/admin/impersonation/impersonation-banner.tsx",
];

it("VAB-U1 both view-as bars are the one bar, and it alone reads the class list", () => {
  for (const file of BARS) {
    const source = readFileSync(file, "utf8");
    expect(source).toContain("<ViewAsBar");
    expect(source).not.toContain("VIEW_AS_BAR_CLASS");
    expect(source).not.toContain(VIEW_AS_BAR_CLASS);
  }
  expect(readFileSync("src/components/shell/view-as-bar.tsx", "utf8")).toContain(
    "className={VIEW_AS_BAR_CLASS}",
  );
  expect(VIEW_AS_BAR_CLASS).toContain("bg-destructive");
});

/** The class strings of a file, each with its words. */
const classLists = (text: string) =>
  [...text.matchAll(/["'`]([^"'`\n]*\b(?:md:)?fixed\b[^"'`\n]*)["'`]/g)].map((found) =>
    (found[1] ?? "").split(/\s+/),
  );
/** Pinned to the screen's top edge, which is the shell's band's alone. */
const atTheTop = (words: string[]) => words.some((word) => /^(?:md:)?top-0$/.test(word));
/** Pinned near the screen's foot from 768 px by a length that knows nothing of the view-as bar. */
const underTheBar = (words: string[]) =>
  !words.includes("md:hidden") &&
  words.some((word) => /^(?:md:)?bottom-/.test(word) && !/--(?:view-as|nav|bottom)-bar/.test(word));
const pinned = (test: (words: string[]) => boolean) =>
  walkFiles(["src"], { ext: ["tsx", "ts"], skipTests: true })
    .filter((file) => classLists(readFileSync(file, "utf8")).some(test))
    .map((file) => file.split("\\").join("/"));

it("VAB-U3 the bar stands at the foot and the page makes room: the foot's one property holds its height, the top edge is the band's alone, and nothing pinned near the foot is under it (INC-1811)", () => {
  expect(VIEW_AS_BAR_CLASS).toContain("bottom-[var(--nav-bar)]");
  expect(VIEW_AS_BAR_CLASS).not.toMatch(/\btop-/);
  const css = readFileSync("src/styles.css", "utf8");
  expect(css).toContain("--bottom-bar: calc(var(--nav-bar) + var(--view-as-bar));");
  expect(css.match(/--bottom-bar:/g)).toHaveLength(1);
  expect(css).toContain("--view-as-bar: 0px;");
  expect(pinned(atTheTop)).toEqual(["src/components/app-shell.tsx"]);
  expect(pinned(underTheBar)).toEqual([]);
  // Planted: the bar as it stood, and a notice at a bare length.
  const judge = (text: string, test: (words: string[]) => boolean) => classLists(text).some(test);
  expect(judge('const A = "fixed inset-x-0 top-0 z-[60]";', atTheTop)).toBe(true);
  expect(judge('<p className="fixed inset-x-2 bottom-2" />', underTheBar)).toBe(true);
  expect(judge('<p className="fixed bottom-[calc(var(--view-as-bar)+1rem)]" />', underTheBar)).toBe(
    false,
  );
  expect(judge('<nav className="fixed bottom-0 md:hidden" />', underTheBar)).toBe(false);
});

/** A notice handed the words' colour of a filled ground, by the class itself or by a constant. */
const ON_A_GROUND =
  /<(?:FailureNotice|LoadFailedHere|ActionMessage)\b(?:(?!\/>)[\s\S])*?className=(?:"[^"]*|\{[^}]*)(?:text-(?:destructive|primary|secondary)-foreground|ON_BAR)/;

it("VAB-U2 a notice takes its colours from the ground it stands on: the bar gives every alert its own, and no caller passes one (INC-1809)", () => {
  // The bar's words on red, and the page's words on the light face of a button or a link.
  for (const rule of [
    "[&_[role=alert]]:text-destructive-foreground",
    "[&_[role=alert]_:is(div,p)]:text-destructive-foreground",
    "[&_[role=alert]_:is(a,button)]:text-foreground",
  ])
    expect(VIEW_AS_BAR_CLASS).toContain(rule);
  const files = walkFiles(["src"], { ext: ["tsx"], skipTests: true });
  expect(files.length).toBeGreaterThan(300);
  expect(files.filter((file) => ON_A_GROUND.test(readFileSync(file, "utf8")))).toEqual([]);
  // Planted: a caller's colour is found, its spacing is not one.
  const planted = (props: string) =>
    ON_A_GROUND.test(`<FailureNotice\n  error={e}\n  ${props}\n/>`);
  expect(planted('className="text-destructive-foreground"')).toBe(true);
  expect(planted("className={`flex-row ${ON_BAR}`}")).toBe(true);
  expect(planted('className="mt-4"')).toBe(false);
});
