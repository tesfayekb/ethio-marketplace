import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { report } from "./kit";

/**
 * DEC-542 (records turn R20) — one list of what is open, and a census that fails on a stale line.
 * The review of 2026-12-02 found the before-launch list and the roadmap carrying lines whose
 * findings had been fixed for days, and older findings open by the ledger's own word that no line
 * named (claude/r19-review-2026-12-02-fable.md, "The cure proposed"). The concern is "an open item
 * the record names": the mechanism is the supervisor's later word in
 * docs/tracking/incidental-findings.md, one line per finding in the form records turn R19 began,
 *   - **INC-<n>** (the supervisor's later word; records turn R<k>): <WORD> …
 * whose first word is the finding's status: FIXED, CLOSED, WITHDRAWN or NOT DEFINED (finished), or
 * OPEN or PART (open). A finding's status is its last such line. Four rules:
 * - OPN-1: an unticked line of docs/governance/launch-gate.md or roadmap.md that names findings, all
 *   of them finished, is stale; it is ticked, or it says what is left after "remaining:".
 * - OPN-2: every open finding is named on an unticked line of one of those two files.
 * - OPN-3: every finding from INC-1304 on (the first block records turn R19 judged whole) has a later
 *   word whose first word is a status.
 * - OPN-4: the older findings with no such later word may only fall in number: OLDER_WITHOUT is
 *   today's count, and a records turn that judges more of them lowers it in the same change.
 * A finding whose later word is not in this form is not judged by OPN-1 or OPN-2 (OPN-4 counts it). A records
 * turn's own line ("- [ ] Records turn R<k> — …") names the findings it lands, not open work, so it is not read:
 * an open finding named only there is on no list.
 */

const FINDINGS = "docs/tracking/incidental-findings.md";
const LISTS = ["docs/governance/launch-gate.md", "roadmap.md"];
export const UNIFORM_FROM = 1304;
export const OLDER_WITHOUT = 996;

const FINISHED = new Set(["FIXED", "CLOSED", "WITHDRAWN", "NOT DEFINED"]);
const OPEN = new Set(["OPEN", "PART"]);
const LATER =
  /^- \*\*INC-(\d+)\*\* \(the supervisor's later word; records turn R\d+\): (not defined|[A-Za-z]+)/i;
const HEAD = /^## INC-(\d+)\b/;
const UNTICKED = /^\s*- \[ \] /;
const RECORDS_TURN = /^\s*- \[ \] Records turn R\d+\b/;
// "INC-1438 → INC-1456", "INC-941 to INC-944", "INC-955–INC-961", "INC-530–536"; a dash with spaces round it
// ("INC-1239 — 108 lines") is a clause, not a range, unless the second number is a finding's own.
const RANGE = /INC-(\d+)(?:\s*(?:→|->|\bto\b)\s*(?:INC-)?|[–—](?:INC-)?|\s+[–—]\s+INC-)(\d+)/g;
const ONE = /INC-(\d+)/g;

export type Status = "finished" | "open" | "unjudged";

/** Each finding's status, from its last later word, and every finding the ledger heads. */
export function readFindings(text: string): { status: Map<number, Status>; heads: Set<number> } {
  const status = new Map<number, Status>();
  const heads = new Set<number>();
  for (const line of text.split("\n")) {
    const head = HEAD.exec(line);
    if (head) heads.add(Number(head[1]));
    const later = LATER.exec(line);
    if (!later) continue;
    const word = (later[2] ?? "").toUpperCase();
    status.set(
      Number(later[1]),
      FINISHED.has(word) ? "finished" : OPEN.has(word) ? "open" : "unjudged",
    );
  }
  return { status, heads };
}

/** The findings a line names: single numbers and ranges ("INC-1438 → INC-1456"). */
export function namedFindings(line: string): Set<number> {
  const found = new Set<number>();
  for (const match of line.matchAll(RANGE)) {
    const from = Number(match[1]);
    const to = Number(match[2]);
    if (from < to && to - from < 400) for (let n = from; n <= to; n += 1) found.add(n);
  }
  for (const match of line.matchAll(ONE)) found.add(Number(match[1]));
  return found;
}

type Finding = { file: string; line: number; what: string };

export function openItemFindings(
  findings: string,
  lists: Array<{ file: string; text: string }>,
): Finding[] {
  const { status, heads } = readFindings(findings);
  const out: Finding[] = [];
  const named = new Set<number>();
  for (const { file, text } of lists) {
    text.split("\n").forEach((content, index) => {
      if (!UNTICKED.test(content) || RECORDS_TURN.test(content)) return;
      const these = namedFindings(content);
      these.forEach((n) => named.add(n));
      if (
        these.size > 0 &&
        [...these].every((n) => status.get(n) === "finished") &&
        !content.includes("remaining:")
      )
        out.push({
          file,
          line: index + 1,
          what: `OPN-1 names only finished findings (${[...these].map((n) => `INC-${n}`).join(", ")}): tick it, or say what is left after "remaining:"`,
        });
    });
  }
  for (const [n, s] of status)
    if (s === "open" && heads.has(n) && !named.has(n))
      out.push({
        file: FINDINGS,
        line: 0,
        what: `OPN-2 INC-${n} is open by its later word and no unticked line of ${LISTS.join(" or ")} names it`,
      });
  for (const n of heads)
    if (n >= UNIFORM_FROM && (status.get(n) ?? "unjudged") === "unjudged")
      out.push({
        file: FINDINGS,
        line: 0,
        what: `OPN-3 INC-${n} has no later word whose first word is a status`,
      });
  return out;
}

/** OPN-4: the older findings without a status-first later word. */
export function olderWithout(findings: string): number {
  const { status, heads } = readFindings(findings);
  return [...heads].filter((n) => n < UNIFORM_FROM && (status.get(n) ?? "unjudged") === "unjudged")
    .length;
}

describe("one list of what is open (DEC-542, records turn R20)", () => {
  it("OPN-1, OPN-2 and OPN-3 no unticked line names only finished findings without what remains; every open finding is on a line; every finding from INC-1304 on has a status", () => {
    const findings = readFileSync(FINDINGS, "utf8");
    const lists = LISTS.map((file) => ({ file, text: readFileSync(file, "utf8") }));
    const { status, heads } = readFindings(findings);
    const judged = [...status.values()].filter((s) => s !== "unjudged").length;
    console.log(
      `[OPN] findings headed: ${heads.size}; with a status: ${judged}; unticked lines read in ${LISTS.length} files`,
    );
    expect(heads.size).toBeGreaterThan(1000);
    expect(report(openItemFindings(findings, lists))).toBe("");
  });

  it("OPN-4 the older findings without a status-first later word stay at OLDER_WITHOUT: a turn that judges more of them lowers the number in the same change", () => {
    const count = olderWithout(readFileSync(FINDINGS, "utf8"));
    console.log(
      `[OPN-4] older findings without a status: ${count}; OLDER_WITHOUT ${OLDER_WITHOUT}`,
    );
    expect(count).toBe(OLDER_WITHOUT);
  });

  it("OPN-5 planted: a stale line, a line that says what remains, an open finding on no line or only on a records turn's line, a range, a ticked line and a finding from INC-1304 with no status are each read as they should be", () => {
    const findings = [
      "## INC-1",
      "- **INC-1** (the supervisor's later word; records turn R18): CLOSED by turn 5.",
      "## INC-2",
      "- **INC-2** (the supervisor's later word; records turn R19): OPEN — the census.",
      "## INC-3",
      "- **INC-3** (the supervisor's later word; records turn R18): open; owner the next turn.",
      "- **INC-3** (the supervisor's later word; records turn R19): FIXED — landed.",
      "## INC-4",
      "- **INC-4** (the supervisor's later word; records turn R18): built in part.",
      "## INC-1304",
      "## INC-1305",
      "- **INC-1305** (the supervisor's later word; records turn R19): PART — one half.",
    ].join("\n");
    const lists = [
      {
        file: "planted",
        text: [
          "- [ ] stale: INC-1 and INC-3",
          "- [ ] remaining: the wording — INC-1",
          "- [x] ticked: INC-2",
          "- [ ] a range INC-1303 → INC-1305",
          "- [ ] unjudged: INC-4",
          "- [ ] Records turn R9 — the records of INC-2",
        ].join("\n"),
      },
    ];
    expect(report(openItemFindings(findings, lists))).toBe(
      [
        `${FINDINGS}:0 OPN-2 INC-2 is open by its later word and no unticked line of ${LISTS.join(" or ")} names it`,
        `${FINDINGS}:0 OPN-3 INC-1304 has no later word whose first word is a status`,
        `planted:1 OPN-1 names only finished findings (INC-1, INC-3): tick it, or say what is left after "remaining:"`,
      ].join("\n"),
    );
    expect(olderWithout(findings)).toBe(1);
    expect([...namedFindings("INC-1438 → INC-1440 and INC-7")].sort((a, b) => a - b)).toEqual([
      7, 1438, 1439, 1440,
    ]);
    expect([...namedFindings("INC-530–532, INC-9–INC-10")].sort((a, b) => a - b)).toEqual([
      9, 10, 530, 531, 532,
    ]);
    expect([...namedFindings("INC-1239 — 108 lines on its allowlist")]).toEqual([1239]);
  });
});
