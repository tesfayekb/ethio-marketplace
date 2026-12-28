import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "../../../scripts/conformance/kit";

/**
 * INC-2017 — PKP-1, THE PANELS THAT CLOSE WHEN THE FOCUS LEAVES. WebKit gives a pressed link or button
 * no focus: the field blurs to nothing (`relatedTarget` null) at the pointer's DOWN, and a panel that
 * closes then is gone before the press lands, so the press does nothing. A file that reads
 * `relatedTarget` therefore says here how a press inside its panel survives. A new file fails until it
 * is added with its way; a file that no longer reads it fails until its line is removed.
 */
const HELD: Readonly<Record<string, string>> = {
  "src/components/select-list.tsx": "closes only for an element outside; nothing is no element",
  "src/components/shell/app-header.tsx": "search-matches.tsx and the box's × prevent the mousedown",
  "src/features/posting/phone-number-field.tsx": "PickerOption prevents the mousedown",
  "src/features/posting/step-photos.tsx": "no panel: where a dragged file went",
};

describe("panels that close when the focus leaves", () => {
  it(
    "PKP-1 every file that reads relatedTarget says how a press inside its panel survives, and those that prevent the mousedown do",
    () => {
      const reads = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true })
        .filter((path) => readFileSync(path, "utf8").includes("relatedTarget"))
        .sort();
      expect(reads).toEqual(Object.keys(HELD).sort());
      for (const path of [
        "src/components/shell/search-matches.tsx",
        "src/components/shell/app-header.tsx",
        "src/components/searchable-picker.tsx",
      ])
        expect(readFileSync(path, "utf8"), path).toMatch(
          /onMouseDown=\{\(event\) => event\.preventDefault\(\)\}/,
        );
    },
    TREE_SCAN_MS,
  );
});
