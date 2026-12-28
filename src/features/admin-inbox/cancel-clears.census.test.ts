import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { walkFiles } from "../../../scripts/conformance/kit";

/**
 * INC-1773 — A CANCELLED PIECE TAKES ITS REFUSAL WITH IT. Where one state is both a dialog's
 * refusal (`refusal={problem}`) and a line on the page (`text={problem}`), a Cancel that leaves the
 * state set draws the refusal of an act the person gave up on the page behind it. Every such file's
 * `onCancel` clears that state: in place, or in the named function it calls.
 */
const files = walkFiles(["src/features"], { ext: ["tsx"], skipTests: true });

/** The Cancels of a file that leave a refusal the page draws too. */
export function keptRefusals(source: string): string[] {
  return [...new Set([...source.matchAll(/\brefusal=\{(\w+)\}/g)].map((hit) => hit[1] ?? ""))]
    .filter((name) => source.includes(`text={${name}}`))
    .flatMap((name) => {
      const setter = `set${name.charAt(0).toUpperCase()}${name.slice(1)}`;
      if (!source.includes(`${setter}(null)`)) return [];
      return [...source.matchAll(/onCancel=\{([\s\S]*?)\n/g)].flatMap((hit) => {
        const from = hit.index ?? 0;
        const named = /^onCancel=\{(\w+)\}/.exec(source.slice(from))?.[1];
        const body =
          named === undefined
            ? source.slice(from, source.indexOf("}}\n", from) + 1)
            : source.split(`const ${named} = `)[1]?.split("\n  };")[0];
        // A name the file does not declare is the owner's own close: the piece goes with its state.
        return body === undefined || body.includes(`${setter}(null)`)
          ? []
          : [`${name}: ${(hit[0] ?? "").trim()}`];
      });
    });
}

describe("a cancelled piece takes its refusal with it (INC-1773)", () => {
  it("CCR-1 every Cancel beside a refusal the page draws too clears it", () => {
    expect(files.length).toBeGreaterThan(100);
    const kept = files.flatMap((file) =>
      keptRefusals(readFileSync(file, "utf8")).map((one) => `${file} ${one}`),
    );
    expect(kept).toEqual([]);
  });

  it("CCR-2 a Cancel that leaves the refusal is found; one that clears it, in place or by name, is not", () => {
    const page = (cancel: string) =>
      `const cancel = () => {\n    setProblem(null);\n  };\n<A text={problem} />\n<B refusal={problem}\n${cancel}\n/>\nsetProblem(null)\n`;
    expect(keptRefusals(page("onCancel={() => setAsk(null)}"))).toHaveLength(1);
    expect(
      keptRefusals(page("onCancel={() => {\n  setProblem(null);\n  setAsk(null);\n}}")),
    ).toEqual([]);
    expect(keptRefusals(page("onCancel={cancel}"))).toEqual([]);
  });
});
