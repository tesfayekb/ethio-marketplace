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

it("VAB-U1 both view-as bars draw their outer bar from the one class list, never a copy", () => {
  for (const file of BARS) {
    const source = readFileSync(file, "utf8");
    expect(source).toContain("className={VIEW_AS_BAR_CLASS}");
    expect(source).not.toContain(VIEW_AS_BAR_CLASS);
  }
  expect(VIEW_AS_BAR_CLASS).toContain("bg-destructive");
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
