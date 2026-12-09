import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

/**
 * LTR-1 — the kit rides its own chunk: the one-language page reaches it only through the kit's
 * place (kit-scope.tsx), which imports the panel on demand. No static import of the panel, its
 * service or its hook stands in the page or in the place; a planted one is found.
 */
const KIT_MODULES = /from\s+["']\.\/(?:kit-panel|kit-service|use-kit)["']/;

function staticKitImports(text: string): string[] {
  return text.split("\n").filter((line) => KIT_MODULES.test(line));
}

describe("the kit loads on demand (LTR-1)", () => {
  it("KSC-1 the page and the kit's place import none of the kit's modules statically", () => {
    for (const file of [
      "src/features/admin/translations/strings-page.tsx",
      "src/features/admin/translations/kit-scope.tsx",
    ])
      expect(staticKitImports(readFileSync(file, "utf8")), file).toEqual([]);
    expect(readFileSync("src/features/admin/translations/kit-scope.tsx", "utf8")).toContain(
      'import("./kit-panel")',
    );
  });

  it("KSC-2 a planted static import is found; the dynamic one is not", () => {
    expect(staticKitImports('import { KitPanel } from "./kit-panel";')).toHaveLength(1);
    expect(staticKitImports("import { readKit } from './kit-service';")).toHaveLength(1);
    expect(staticKitImports('const p = import("./kit-panel");')).toEqual([]);
  });
});
