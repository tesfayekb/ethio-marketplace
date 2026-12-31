import { readFileSync } from "node:fs";

import { describe, expect, it, vi } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "../../../scripts/conformance/kit";

// a test here reads a tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * LPOLL (INC-1790) — NO POLL OF THIS FEATURE SETS ITS OWN PACE. Every timer in a source file of
 * src/features/messages that asks again takes its wait from `pollPace` (poll-pace.ts); a repeating
 * timer (`setInterval`) is refused, and so is a `setTimeout` whose wait is a number or a constant,
 * and so is a query told to ask again by itself (`refetchInterval`).
 */
const DIR = "src/features/messages";
const POLL = `${DIR}/use-conversation-poll.ts`;
const sources = () =>
  walkFiles([DIR], { ext: ["ts", "tsx"], skipTests: true }).map((file) => ({
    name: file.replaceAll("\\", "/"),
    text: readFileSync(file, "utf8"),
  }));

/** The wait (the last argument, as written) of every `setTimeout(` call in a text. */
export function timerWaits(text: string): string[] {
  const waits: string[] = [];
  for (const match of text.matchAll(/\bsetTimeout\(/g)) {
    const start = (match.index ?? 0) + match[0].length;
    let depth = 0;
    let cut = start;
    let end = -1;
    for (let at = start; at < text.length; at += 1) {
      const c = text[at];
      if (c === "(" || c === "[" || c === "{") depth += 1;
      else if (c === ")" || c === "]" || c === "}") {
        if (depth === 0) {
          end = at;
          break;
        }
        depth -= 1;
      } else if (c === "," && depth === 0) cut = at + 1;
    }
    waits.push(end < 0 || cut === start ? "" : text.slice(cut, end).trim());
  }
  return waits;
}

/** Why a source is refused, or nothing. */
export function paceFindings(name: string, text: string): string[] {
  const out: string[] = [];
  if (/\bsetInterval\(/.test(text)) out.push(`${name}: a repeating timer`);
  if (/\brefetchInterval\b/.test(text)) out.push(`${name}: a query that repeats by itself`);
  for (const wait of timerWaits(text))
    if (!/^pollPace\(/.test(wait))
      out.push(`${name}: a timer waits ${wait || "no stated time"}, not pollPace(...)`);
  return out;
}

describe("the poll's pace is one function (LPOLL, INC-1790)", () => {
  it("PPC-3 every timer of the messages feature takes its wait from pollPace", () => {
    const all = sources();
    expect(all.some((source) => source.name === POLL)).toBe(true);
    expect(all.flatMap((source) => paceFindings(source.name, source.text))).toEqual([]);
    const poll = all.find((source) => source.name === POLL);
    expect(timerWaits(poll?.text ?? "")).toEqual(["pollPace(h.quiet)"]);
  });

  it("PPC-4 a planted constant wait and a planted repeating timer are refused; the pace's own call passes", () => {
    const planted = "window.setTimeout(() => {\n  void read();\n}, POLL_MS);";
    expect(paceFindings("x.ts", planted)).toEqual([
      "x.ts: a timer waits POLL_MS, not pollPace(...)",
    ]);
    expect(paceFindings("x.ts", "window.setTimeout(() => {\n  go();\n}, 5_000);")).toHaveLength(1);
    expect(paceFindings("x.ts", "setInterval(read, 5000);")).toEqual(["x.ts: a repeating timer"]);
    expect(
      paceFindings("x.ts", "useQuery({ queryKey, queryFn, refetchInterval: 5_000 });"),
    ).toEqual(["x.ts: a query that repeats by itself"]);
    expect(
      paceFindings("x.ts", "window.setTimeout(() => {\n  go();\n}, pollPace(h.quiet));"),
    ).toEqual([]);
    expect(paceFindings("x.ts", "setTimeout(go);")).toEqual([
      "x.ts: a timer waits no stated time, not pollPace(...)",
    ]);
    expect(paceFindings("x.ts", "useEffect(() => {\n  go();\n}, [read, schedule]);")).toEqual([]);
  });
});
