import { readFileSync } from "node:fs";
import { relative } from "node:path";
import { describe, expect, it } from "vitest";

import { reachesAModel, toolFindings } from "./ai-tools";
import { TREE_SCAN_MS, walkFiles } from "./kit";

/** Cursor stage 3 x3 (contract 17) — CF-AIT: no model is given a tool or an address. */
describe("no model is given a tool or an address (CF-AIT)", () => {
  it(
    "CF-AIT-1 no file of the gateway and no caller of aiCall names a tool or an address for a model",
    () => {
      const files = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true })
        .map((path) => relative(process.cwd(), path).split("\\").join("/"))
        .map((file) => ({ file, text: readFileSync(file, "utf8") }))
        .filter(({ file, text }) => reachesAModel(file, text));
      // The census reads the adapter, the registry and the callers.
      for (const file of [
        "src/server/ai/providers/gemini.ts",
        "src/server/ai/tasks.ts",
        "src/server/desk/assistant.ts",
        "src/server/age/age-run.ts",
      ])
        expect(
          files.map((entry) => entry.file),
          file,
        ).toContain(file);
      expect(
        files.flatMap(({ file, text }) =>
          toolFindings(file, text).map((hit) => `${file}:${hit.line} ${hit.key}`),
        ),
      ).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it("CF-AIT-2 planted: a task with a tool, a request with a tool and a caller that hands one are named", () => {
    const planted = "src/server/ai/tasks.ts";
    expect(toolFindings(planted, 'const t = { id: "x", tools: [{}] };')).toEqual([
      { line: 1, key: "tools" },
    ]);
    expect(
      toolFindings(planted, 'const body = { contents: [], "urlContext": {} };').map((h) => h.key),
    ).toEqual(["urlContext"]);
    const caller = 'const tools = []; await aiCall("desk_sort", {}, { actorId: null, tools });';
    expect(reachesAModel("src/server/planted.ts", caller)).toBe(true);
    expect(toolFindings("src/server/planted.ts", caller).map((h) => h.key)).toEqual(["tools"]);
    expect(reachesAModel("src/server/planted.ts", "// aiCall( in words\n")).toBe(false);
    expect(toolFindings(planted, "const t = { noKey: 'featureOff' };")).toEqual([]);
  });
});
