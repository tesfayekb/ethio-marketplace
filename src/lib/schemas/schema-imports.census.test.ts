import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "../../../scripts/conformance/kit";

/**
 * LX1 part 3 — SCI-1, A SCREEN NEVER IMPORTS A VALUE FROM THE SCHEMA MODULES. The modules under
 * src/lib/schemas/ build zod schemas for the server's routes; a screen that imports a value from one
 * (a constant, a schema) brings zod into its page's first download. Seller settings grew by the
 * whole of zod when its saved replies read the message length from src/lib/schemas/messages.ts;
 * that number now lives in src/lib/message-limits.ts. A type import (`import type`) is erased and
 * costs nothing.
 *
 * It reads every `.ts`/`.tsx` under src/features and src/components (tests aside) and refuses an
 * `import { … } from "@/lib/schemas/…"` that is not `import type`. It MISSES: a relative import of
 * a schema module, a dynamic `import()`, and a route file (src/routes/, whose server parts may parse
 * with zod). No allowance lines.
 */

const VALUE_IMPORT = /^import\s+(?!type\b)[^;]*?from\s+["']@\/lib\/schemas\/[^"']+["']/gm;

export function schemaValueImports(text: string): string[] {
  return [...text.matchAll(VALUE_IMPORT)].map((m) => m[0].replace(/\s+/g, " "));
}

describe("SCI — the schema modules stay off the screens", () => {
  it(
    "SCI-1 no screen imports a value from src/lib/schemas/",
    () => {
      const hits: string[] = [];
      for (const file of walkFiles(["src/features", "src/components"], {
        ext: ["ts", "tsx"],
        skipTests: true,
      })) {
        for (const hit of schemaValueImports(readFileSync(file, "utf8")))
          hits.push(`${file}: ${hit}`);
      }
      expect(hits).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it("SCI-2 a planted value import is found and a type import is not", () => {
    expect(
      schemaValueImports('import { SEND_TEXT_HARD_MAX } from "@/lib/schemas/messages";'),
    ).toHaveLength(1);
    expect(
      schemaValueImports('import type { SendMessageInput } from "@/lib/schemas/messages";'),
    ).toEqual([]);
  });
});
