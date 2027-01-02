import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { codeOf, report, walkFiles } from "./kit";

/**
 * Stage 5 (R5T, DEC-880, INC-2049) — THE VISITOR KEYS' CENSUS (VKC-1…4). A key a dial or a counting
 * door is given for a caller who is not signed in is made in src/server/visitor-key.ts alone, so an
 * internet address is never kept as it came. The census is by what a file READS: no other file
 * names a header that carries the address, so no other file can hold one. The robot check's three
 * values are read by name in their two homes alone, and a route asks for the check only on a dial
 * it counts by visitor. No allowlist.
 */
const KEY_HOME = "src/server/visitor-key.ts";
const PASS_HOME = "src/server/visitor-pass.ts";
const CHECK_HOME = "src/server/robot-check.server.ts";

const ADDRESS_HEADER =
  /["'`](?:cf-connecting-ip|x-forwarded-for|x-real-ip|true-client-ip|x-e2e-catalog-find-key)["'`]/i;
const PASS_NAME = /["'`](?:VISITOR_PASS_SECRET|__Host-pass)["'`]/;
const CHECK_NAME = /["'`]TURNSTILE_[A-Z_]+["'`]/;

type Finding = { file: string; line: number; what: string };

/** The census of one file's text. */
export function visitorKeyBypasses(file: string, text: string): Finding[] {
  const findings: Finding[] = [];
  const lines = codeOf(text).split("\n");
  lines.forEach((line, index) => {
    const at = { file, line: index + 1 };
    if (file !== KEY_HOME && ADDRESS_HEADER.test(line))
      findings.push({ ...at, what: "reads a header that carries the caller's address" });
    if (file !== PASS_HOME && PASS_NAME.test(line))
      findings.push({ ...at, what: "names the pass's cookie or secret outside its home" });
    if (file !== CHECK_HOME && CHECK_NAME.test(line))
      findings.push({ ...at, what: "names a robot check value outside its home" });
  });
  // A `rate` entry that asks for the robot check counts by visitor: the entry's own braces are read.
  for (const match of codeOf(text).matchAll(/\{[^{}]*\bchallenge:\s*true[^{}]*\}/g)) {
    if (/\bdial:/.test(match[0]) && !/\bkey:\s*"visitor"/.test(match[0])) {
      const line = text.slice(0, match.index).split("\n").length;
      findings.push({
        file,
        line,
        what: "asks for the robot check on a dial not counted by visitor",
      });
    }
  }
  return findings;
}

const SRC_FILES = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true });

describe("the visitor keys' census (Stage 5 R5T)", () => {
  it("VKC-1 no file but the keys' home reads an address header, and the check's values stay in their homes", () => {
    const found = SRC_FILES.flatMap((file) => visitorKeyBypasses(file, readFileSync(file, "utf8")));
    console.log(`[visitor-keys] VKC-1 files: ${SRC_FILES.length}, findings: ${found.length}`);
    expect(report(found)).toBe("");
  });

  it("VKC-2 the keys' home exports the three keys and not the address itself", () => {
    const code = codeOf(readFileSync(KEY_HOME, "utf8"));
    const exported = [...code.matchAll(/^export (?:async )?(?:function|const|type) (\w+)/gm)].map(
      (match) => match[1],
    );
    expect(exported.sort()).toEqual(["VisitorKey", "addressKey", "subjectKey", "visitorKey"]);
  });

  it("VKC-3 the five reads a visitor is asked the check for are the find and search reads", () => {
    const asking = SRC_FILES.filter((file) =>
      /\bchallenge:\s*true/.test(codeOf(readFileSync(file, "utf8"))),
    );
    expect(asking).toEqual([
      "src/routes/api/feed.cards.ts",
      "src/routes/api/feed.count.ts",
      "src/routes/api/feed.ts",
      "src/routes/api/search.ts",
    ]);
  });

  it("VKC-4 a planted address read, a planted secret and a planted challenge on an address dial are reported", () => {
    const planted = [
      'const ip = request.headers.get("CF-Connecting-IP");',
      'const forwarded = request.headers.get("x-forwarded-for");',
      'const secret = process.env["VISITOR_PASS_SECRET"];',
      'const key = process.env["TURNSTILE_SECRET_KEY"];',
      'rate: [{ dial: DIALS.contactConfirm, key: "address", challenge: true }],',
      '// request.headers.get("x-forwarded-for") in a comment is not code',
      'rate: [{ dial: DIALS.searchAddress, key: "visitor", challenge: true }],',
    ].join("\n");
    const found = visitorKeyBypasses("src/routes/api/planted.ts", planted);
    expect([...new Set(found.map((finding) => finding.line))].sort()).toEqual([1, 2, 3, 4, 5]);
    expect(visitorKeyBypasses(KEY_HOME, planted.split("\n").slice(0, 2).join("\n"))).toEqual([]);
  });
});
