import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { judgeCommand } from "../../.cursor/hooks/refuse-env-print";
import { report } from "./kit";

/**
 * CF-RULES-1 (the speed turn, DEC-374) — the executor's pre-push gate is one text in every file that
 * states it: rule 00, rule 20, rule 60 and AGENTS.md each name `bun run checks`, DEC-374 and the
 * browser check by test id (`--grep`); and no rule file or AGENTS.md asks for a changed spec file to
 * run whole locally (the sentences DEC-374 retired: "each whole, both projects" and "each touched
 * spec file whole and alone"). CI on the pull request is the full proof of every test.
 *
 * The CI turn (S604) — one order in every file that states it: rule 00, rule 60, rule 80, AGENTS.md
 * and the GO template each name "the self-review before the push"; no rule file, AGENTS.md or the
 * template keeps the order it retired (the push "at once" or "right after step 7", the self-review
 * and the report "while it runs").
 */

type Finding = { file: string; line: number; what: string };

const RULES = ".cursor/rules";
const TEMPLATE = "docs/governance/go-template.md";
/** The files that state the gate. */
export const GATE_FILES = [
  `${RULES}/00-protocol.mdc`,
  `${RULES}/20-tests.mdc`,
  `${RULES}/60-report.mdc`,
  "AGENTS.md",
];
/** What each gate file names. */
export const GATE_TERMS = ["`bun run checks`", "DEC-374", "--grep"];
/** The files that state the order of the self-review and the push. */
export const ORDER_FILES = [
  `${RULES}/00-protocol.mdc`,
  `${RULES}/60-report.mdc`,
  `${RULES}/80-review.mdc`,
  "AGENTS.md",
  TEMPLATE,
];
/** What each order file names. */
export const ORDER_TERM = "the self-review before the push";
/** A local whole-file run of a changed spec, in the forms the rules used before DEC-374. */
const WHOLE_FILE_RUN = [
  /\beach whole\b/i,
  /\b(?:each|every) (?:touched|changed) spec files? whole\b/i,
  /\bwhole and alone\b/i,
];
/** The order S604 retired: the push straight after the browser check, the review while CI runs. */
const OLD_ORDER = [
  /\bpush at once\b/i,
  /\bright after step 7\b/i,
  /\bsteps 8 and 9\b.*\bwhile it runs\b/i,
];

type Roles = { gate: boolean; order: boolean };

/** Each line's findings for the patterns: a match that begins on that line (read with the next). */
function lineFindings(
  file: string,
  text: string,
  patterns: RegExp[],
  what: (match: string) => string,
) {
  const findings: Finding[] = [];
  const lines = text.split("\n");
  lines.forEach((content, index) => {
    const joined = `${content} ${lines[index + 1] ?? ""}`.replace(/\s+/g, " ");
    for (const pattern of patterns) {
      const match = pattern.exec(joined);
      if (match !== null && match.index < content.replace(/\s+/g, " ").length)
        findings.push({ file, line: index + 1, what: what(match[0]) });
    }
  });
  return findings;
}

/**
 * One text's findings: a gate file missing a term, an order file not naming the order, any file
 * asking for a whole-file local run or keeping the retired order.
 */
export function ruleFindings(file: string, text: string, roles: Roles): Finding[] {
  const findings: Finding[] = [];
  const flat = text.replace(/\s+/g, " ");
  if (roles.gate)
    for (const term of GATE_TERMS)
      if (!flat.includes(term))
        findings.push({ file, line: 1, what: `does not name ${term} (the pre-push gate)` });
  if (roles.order && !flat.toLowerCase().includes(ORDER_TERM))
    findings.push({ file, line: 1, what: `does not name "${ORDER_TERM}"` });
  findings.push(
    ...lineFindings(
      file,
      text,
      WHOLE_FILE_RUN,
      (match) => `asks for a changed spec file to run whole locally ("${match}")`,
    ),
    ...lineFindings(
      file,
      text,
      OLD_ORDER,
      (match) => `keeps the order the self-review before the push retired ("${match}")`,
    ),
  );
  return findings;
}

function treeFindings(root: string): Finding[] {
  const files = [
    ...readdirSync(join(root, RULES))
      .filter((name) => name.endsWith(".mdc"))
      .map((name) => `${RULES}/${name}`),
    "AGENTS.md",
    TEMPLATE,
  ];
  return files.flatMap((file) =>
    ruleFindings(file, readFileSync(join(root, file), "utf8"), {
      gate: GATE_FILES.includes(file),
      order: ORDER_FILES.includes(file),
    }),
  );
}

const NONE: Roles = { gate: false, order: false };

describe("one pre-push gate and one order in every rule (DEC-374, S604)", () => {
  it("CF-RULES-1 rule 00, 20, 60 and AGENTS.md name the gate and the by-id browser check; no rule asks for a whole-file local run; every file that states the order has the self-review before the push; the old sentences are named", () => {
    expect(report(treeFindings(process.cwd()))).toBe("");
    const old =
      "7. **THE BROWSER CHECK.** When the E2E values are in your environment (rule 50), the spec files the\n" +
      "   task changed or added — each whole, both projects (`mobile-360`, `desktop-1280`), 0 retries —\n";
    expect(report(ruleFindings("planted-00.mdc", old, NONE))).toBe(
      'planted-00.mdc:2 asks for a changed spec file to run whole locally ("each whole")',
    );
    const oldTwenty =
      "  values) — Both projects (`mobile-360`, `desktop-1280`), 2 workers, fake mode, 0 retries; each\n" +
      "  touched spec file whole and alone; named ids by `--grep`.\n";
    expect(ruleFindings("planted-20.mdc", oldTwenty, NONE).map((finding) => finding.line)).toEqual([
      1, 2,
    ]);
    expect(
      report(
        ruleFindings("AGENTS.md", "- Before every push, run `bun run checks`.", {
          gate: true,
          order: true,
        }),
      ),
    ).toBe(
      [
        'AGENTS.md:1 does not name "the self-review before the push"',
        "AGENTS.md:1 does not name --grep (the pre-push gate)",
        "AGENTS.md:1 does not name DEC-374 (the pre-push gate)",
      ].join("\n"),
    );
    // The order S604 retired, as rule 00's steps 7 and 10 stated it before the CI turn.
    const oldOrder =
      "   When the values are not set, say so. Then push at once (step 10): CI on the pull request is the\n" +
      "   full proof — every test in its lane, and the repeat lane repeating the changed specs that fit\n" +
      "   its budget (DEC-283) — and steps 8 and 9, and any by-id run that remains, happen while it runs.\n" +
      "10. **PUSH, OPEN THE PULL REQUEST, AND WAIT FOR ITS CI.** `git push -u origin cursor/<stem>` (never\n" +
      '    `--force`), right after step 7. `gh pr create --base dev --title "<the task\'s title line>" --body\n';
    expect(report(ruleFindings("planted-00.mdc", oldOrder, { gate: false, order: true }))).toBe(
      [
        'planted-00.mdc:1 does not name "the self-review before the push"',
        'planted-00.mdc:1 keeps the order the self-review before the push retired ("push at once")',
        'planted-00.mdc:3 keeps the order the self-review before the push retired ("steps 8 and 9, and any by-id run that remains, happen while it runs")',
        'planted-00.mdc:5 keeps the order the self-review before the push retired ("right after step 7")',
      ].join("\n"),
    );
  });
});

/**
 * CF-RULES-2 (lane LCRULES; DEC-712, INC-1681) — THE RED LAW is one text where the executor reads
 * it. Rule 00 holds its heading and five parts after step 10 and before "## Stopping before the end",
 * names the CI job `red-law`, and lists the law's three STOPs in its STOP list; rule 40 binds class
 * (e) to it and lists the job. A rules turn that drops or weakens a part fails here, by the part's
 * name. The texts are compared with their white space folded, so a re-wrapped line still matches.
 */
export const RED_LAW_00: readonly (readonly [string, string])[] = [
  ["heading", "THE RED LAW (DEC-712, INC-1681)."],
  [
    "part (1)",
    "(1) `bun run checks` runs whole before the turn's first push of code and again before any fix push after a red CI run, and its last line is in the report",
  ],
  [
    "part (2)",
    "(2) After a push whose CI is red you make at most one fix push; a second red push is a STOP with each failure's body, never a third push; a ruling saved on the branch starts the count again.",
  ],
  [
    "part (3)",
    "(3) A test that existed at the task's BASE is not edited, skipped, retried or given a longer wait to turn it green: a red in such a test is a STOP naming the test and its body, unless the task or a ruling names the edit.",
  ],
  [
    "part (4)",
    "(4) A red whose cause is in a migration file is a STOP: you do not work around the database in a test or a helper.",
  ],
  [
    "part (5)",
    "(5) No retry loop, no planted row and no raised timeout stands in for a cause you have not named from the run's own rows and log.",
  ],
  [
    "CI job",
    "The CI job `red-law` fails a `cursor/…` pull request whose branch has two red runs since its newest brief, ruling or stop report and whose new push adds no stop report.",
  ],
  [
    "STOP list entry",
    "a second red push, a red in a test that existed at the BASE, and a red whose cause is in a migration file (THE RED LAW)",
  ],
];
export const RED_LAW_40: readonly (readonly [string, string])[] = [
  [
    "binding of class (e)",
    "THE RED LAW (rule 00, after step 10) binds every red of class (e): after a red push at most one fix push; a second red push, a red in a test that existed at the task's BASE and a red whose cause is in a migration file are STOPs with their bodies",
  ],
  [
    "job list entry",
    "`red-law` (a `cursor/…` pull request: two red runs since the branch's newest brief, ruling or stop report, and a new push that adds no stop report, fail it; INC-1681)",
  ],
];
/** Where rule 00 holds the law: after this step's heading, before this section. */
export const RED_LAW_AFTER = "10. **THE REPORT WHILE CI RUNS, AND CI GREEN.**";
export const RED_LAW_BEFORE = "## Stopping before the end";

const fold = (text: string) => text.replace(/\s+/g, " ");

/** The line where a needle's first three words stand in the text (1 when they do not). */
function lineOfFolded(text: string, needle: string): number {
  const at = text.indexOf(needle.split(" ").slice(0, 3).join(" "));
  return at < 0 ? 1 : text.slice(0, at).split("\n").length;
}

/** The red law's findings for one rule file: a part it lacks, and (rule 00) a law out of place. */
export function redLawFindings(
  file: string,
  text: string,
  parts: readonly (readonly [string, string])[],
  placed = false,
): Finding[] {
  const flat = fold(text);
  const findings: Finding[] = parts
    .filter(([, words]) => !flat.includes(fold(words)))
    .map(([name]) => ({ file, line: 1, what: `lacks THE RED LAW's ${name}` }));
  const heading = parts[0]?.[1] ?? "";
  if (placed && flat.includes(heading)) {
    const at = flat.indexOf(heading);
    const after = flat.indexOf(RED_LAW_AFTER);
    const before = flat.indexOf(RED_LAW_BEFORE);
    if (after < 0 || before < 0 || at < after || at > before)
      findings.push({
        file,
        line: lineOfFolded(text, heading),
        what: `holds THE RED LAW outside step 10 and "${RED_LAW_BEFORE}"`,
      });
  }
  return findings;
}

/**
 * CF-RULES-3 (lane LCRULES; INC-1513, INC-1607, DEC-712 change 3) — the self-review's line names
 * its tree wherever a rule shows its form: every `Review:` form line in .cursor/rules/*.mdc carries
 * `tree <`, rules 00, 60 and 80 each show the form, and rule 00 step 8 and rule 80 say the report
 * is committed alone before the push, which is what the push judge reads.
 */
export const REVIEW_FORM = /^\s*Review: (?:READY|<)/;
export const REVIEW_FORM_FILES = [
  `${RULES}/00-protocol.mdc`,
  `${RULES}/60-report.mdc`,
  `${RULES}/80-review.mdc`,
];
export const REVIEW_COMMIT: Readonly<Record<string, readonly string[]>> = {
  [`${RULES}/00-protocol.mdc`]: ["and the report is committed alone before the push"],
  [`${RULES}/80-review.mdc`]: ["and commit the report alone", "so a report is committed alone"],
};

/** One rule file's findings: a form line without its tree, a form it must show, a sentence it lacks. */
export function reviewFormFindings(
  file: string,
  text: string,
  showsForm: boolean,
  sentences: readonly string[],
): Finding[] {
  const findings: Finding[] = [];
  let forms = 0;
  text.split("\n").forEach((content, index) => {
    if (!REVIEW_FORM.test(content)) return;
    forms += 1;
    if (!content.includes("tree <"))
      findings.push({
        file,
        line: index + 1,
        what: "shows the Review line without its tree (`tree <id>`)",
      });
  });
  if (showsForm && forms === 0)
    findings.push({ file, line: 1, what: "shows no Review line in rule 80's form" });
  const flat = fold(text);
  for (const sentence of sentences)
    if (!flat.includes(sentence))
      findings.push({ file, line: 1, what: `does not say "${sentence}"` });
  return findings;
}

/**
 * CF-RULES-4 (lane LCRULES; INC-1607's class: a rule names a git form the push judge answers the
 * other way) — every git form the rulebook names agrees with the hook. (a) Rule 00 §Git: each
 * backticked span of its "Allowed:" sentence stands for a command the judge passes and each of its
 * "Never:" sentence for one it refuses, as GIT_SECTION_FORMS writes them; the forms "Never:" names in
 * words are refused too. (b) Every backticked `git …` command in .cursor/rules/*.mdc, its placeholders
 * filled, is judged as RULE_COMMANDS says. A span neither table knows fails (add it with the verdict
 * its rule gives it), and so does a table line no rule holds any more.
 */
type Verdict = "passes" | "refused";
/** A span's command, or null for a name the sentence uses that is no command (a branch, a ref). */
export const GIT_SECTION_FORMS: Readonly<
  Record<"Allowed" | "Never", Readonly<Record<string, string | null>>>
> = {
  Allowed: {
    fetch: "git fetch origin",
    "switch -c": "git switch -c cursor/x origin/dev",
    "origin/dev": null,
    add: "git add src/a.ts",
    commit: "git commit -m 'x: y'",
    "push -u origin <your cursor/… branch>": "git push -u origin cursor/x",
    status: "git status",
    diff: "git diff",
    log: "git log",
    show: "git show HEAD",
    "cat-file": "git cat-file -t HEAD",
    "rev-parse": "git rev-parse HEAD",
    "ls-files": "git ls-files",
    stash: "git stash",
    "merge --ff-only origin/<your cursor/… branch>": "git merge --ff-only origin/cursor/x",
    dev: null,
  },
  Never: {
    dev: "git push origin dev",
    main: "git push origin main",
    "--force": "git push --force origin cursor/x",
    rebase: "git rebase origin/dev",
    checkout: "git checkout dev",
    restore: "git restore src/a.ts",
    switch: "git switch dev",
    "commit --amend": "git commit --amend -m x",
    "reset --hard": "git reset --hard HEAD~1",
    merge: "git merge origin/dev",
    pull: "git pull",
    "cherry-pick": "git cherry-pick abc1234",
  },
};
/** Forms the "Never:" sentence names in words, each with a command the judge must refuse. */
export const NEVER_IN_WORDS: Readonly<Record<string, string>> = {
  tags: "git tag v1",
  "deleting branches": "git branch -D cursor/x",
};
/**
 * The `git …` commands the rule files name, as written. `run` replaces the filled span when the
 * span is a fragment (rule 50 lists `git -c` and `git -C` as refused tricks); `review: false` judges
 * the push with a report that does not hold the self-review's line (rule 80: the judge refuses a
 * `git push` of the branch unless the report holds it).
 */
export const RULE_COMMANDS: Readonly<
  Record<string, { verdict: Verdict; run?: string; review?: boolean }>
> = {
  "git diff --name-only <BASE>": { verdict: "passes" },
  "git diff --name-only <BASE>..<HEAD>": { verdict: "passes" },
  "git diff --stat": { verdict: "passes" },
  "git diff <BASE>..HEAD": { verdict: "passes" },
  "git diff --cached": { verdict: "passes" },
  "git fetch origin dev main ci-evidence": { verdict: "passes" },
  "git push -u origin cursor/<stem>": { verdict: "passes" },
  "git push": { verdict: "refused", run: "git push -u origin cursor/x", review: false },
  "git rev-parse origin/dev": { verdict: "passes" },
  "git show <sha>:<path>": { verdict: "passes" },
  "git show <BASE>:<path>": { verdict: "passes" },
  "git show cursor/<stem>:<path>": { verdict: "passes" },
  "git switch -c cursor/<stem> origin/dev": { verdict: "passes" },
  "git switch -c cursor/<stem>-2 origin/dev": { verdict: "passes" },
  "git ls-files": { verdict: "passes" },
  "git log --first-parent -1 --abbrev=7 --format='%h %T' -- . ':(exclude)docs/governance/reports'":
    {
      verdict: "passes",
    },
  "git -C": { verdict: "refused", run: "git -C /tmp status" },
  "git -c": { verdict: "refused", run: "git -c core.pager=cat log" },
};
/** The values a rule's placeholders stand for when its command is judged. */
export const PLACEHOLDERS: Readonly<Record<string, string>> = {
  "<BASE>": "abc1234",
  "<HEAD>": "HEAD",
  "<sha>": "abc1234",
  "<path>": "src/a.ts",
  "<stem>": "x",
};

/** True when the push judge refuses the command; `review` is what the report's line answers. */
export type GitJudge = (command: string, review: boolean) => boolean;
export const hookJudge: GitJudge = (command, review) =>
  judgeCommand(command, null, () => review).refused;

const said = (refused: boolean) => (refused ? "refuses it" : "passes it");

/** The text of a sentence that starts at `from`: up to the first full stop outside backticks. */
function sentenceAt(text: string, from: number): string {
  let inCode = false;
  for (let index = from; index < text.length; index += 1) {
    const character = text[index];
    if (character === "`") inCode = !inCode;
    if (!inCode && character === "." && /\s/.test(text[index + 1] ?? " "))
      return text.slice(from, index + 1);
  }
  return text.slice(from);
}

/** (a) Rule 00 §Git: the spans of "Allowed:" and "Never:" against the judge. */
export function gitSectionFindings(
  file: string,
  text: string,
  forms = GIT_SECTION_FORMS,
  words = NEVER_IN_WORDS,
  judge: GitJudge = hookJudge,
): Finding[] {
  const start = text.indexOf("\n## Git\n");
  if (start < 0) return [{ file, line: 1, what: "has no ## Git section" }];
  const end = text.indexOf("\n## ", start + 1);
  const section = text.slice(start, end < 0 ? text.length : end);
  const lineAt = (offset: number) => text.slice(0, start + offset).split("\n").length;
  const allowedAt = section.indexOf("Allowed:");
  const neverAt = section.indexOf("Never:");
  if (allowedAt < 0 || neverAt < allowedAt)
    return [
      {
        file,
        line: lineAt(0) + 1,
        what: 'has no "Allowed:" sentence before its "Never:" sentence',
      },
    ];
  const parts = {
    Allowed: { at: allowedAt, text: section.slice(allowedAt, neverAt) },
    Never: { at: neverAt, text: sentenceAt(section, neverAt) },
  };
  const findings: Finding[] = [];
  for (const kind of ["Allowed", "Never"] as const) {
    const part = parts[kind];
    const table = forms[kind];
    const seen = new Set<string>();
    for (const match of part.text.matchAll(/`([^`]+)`/g)) {
      const span = fold(match[1] ?? "");
      seen.add(span);
      const line = lineAt(part.at + (match.index ?? 0));
      if (!(span in table)) {
        findings.push({
          file,
          line,
          what: `"${kind}:" names \`${span}\`, which CF-RULES-4's table does not know: add it with the command it stands for`,
        });
        continue;
      }
      const command = table[span];
      if (command === null || command === undefined) continue;
      const refused = judge(command, true);
      if (refused !== (kind === "Never"))
        findings.push({
          file,
          line,
          what: `"${kind}:" names \`${span}\` (${command}), and the push judge ${said(refused)}`,
        });
    }
    for (const span of Object.keys(table))
      if (!seen.has(span))
        findings.push({
          file,
          line: lineAt(part.at),
          what: `"${kind}:" no longer names \`${span}\`: remove its line from CF-RULES-4's table`,
        });
  }
  const never = fold(parts.Never.text);
  for (const [phrase, command] of Object.entries(words)) {
    if (!never.includes(phrase))
      findings.push({ file, line: lineAt(neverAt), what: `"Never:" no longer names ${phrase}` });
    else if (!judge(command, true))
      findings.push({
        file,
        line: lineAt(neverAt),
        what: `"Never:" names ${phrase} (${command}), and the push judge passes it`,
      });
  }
  return findings;
}

/** (b) One rule file's backticked `git …` commands against RULE_COMMANDS; the spans it holds. */
export function ruleCommandFindings(
  file: string,
  text: string,
  table = RULE_COMMANDS,
  judge: GitJudge = hookJudge,
): { findings: Finding[]; spans: string[] } {
  const findings: Finding[] = [];
  const spans: string[] = [];
  for (const match of text.matchAll(/`(git [^`]+)`/g)) {
    const span = fold(match[1] ?? "");
    spans.push(span);
    const line = text.slice(0, match.index ?? 0).split("\n").length;
    const entry = table[span];
    if (entry === undefined) {
      findings.push({
        file,
        line,
        what: `names \`${span}\`, which CF-RULES-4's table does not know: add it with the verdict its rule gives it`,
      });
      continue;
    }
    let command = entry.run ?? span;
    for (const [placeholder, value] of Object.entries(PLACEHOLDERS))
      command = command.split(placeholder).join(value);
    if (/<[^>]+>/.test(command)) {
      findings.push({
        file,
        line,
        what: `names \`${span}\`, whose placeholder CF-RULES-4 cannot fill`,
      });
      continue;
    }
    const refused = judge(command, entry.review ?? true);
    if (refused !== (entry.verdict === "refused"))
      findings.push({
        file,
        line,
        what: `names \`${span}\` as a command the hook ${entry.verdict === "refused" ? "refuses" : "passes"}, and the push judge ${said(refused)} (${command})`,
      });
  }
  return { findings, spans };
}

function ruleFiles(root: string): string[] {
  return readdirSync(join(root, RULES))
    .filter((name) => name.endsWith(".mdc"))
    .map((name) => `${RULES}/${name}`)
    .sort();
}

const PROTOCOL = `${RULES}/00-protocol.mdc`;
const CI_EVIDENCE = `${RULES}/40-ci-evidence.mdc`;

describe("the red law, the review line and the git forms are one text with the hook (DEC-712)", () => {
  it("CF-RULES-2 rule 00 holds THE RED LAW's five parts after step 10, its CI job and its STOP list entry; rule 40 binds class (e) to it and lists the job; a weakened part, a misplaced law and a missing job entry are each found", () => {
    const protocol = readFileSync(PROTOCOL, "utf8");
    const evidence = readFileSync(CI_EVIDENCE, "utf8");
    expect(
      report([
        ...redLawFindings(PROTOCOL, protocol, RED_LAW_00, true),
        ...redLawFindings(CI_EVIDENCE, evidence, RED_LAW_40),
      ]),
    ).toBe("");
    const weakened = protocol.replace("at most one fix push; a", "at most two fix pushes; a");
    expect(weakened).not.toBe(protocol);
    expect(report(redLawFindings("planted-00.mdc", weakened, RED_LAW_00, true))).toBe(
      "planted-00.mdc:1 lacks THE RED LAW's part (2)",
    );
    const lawAt = protocol.indexOf("THE RED LAW (DEC-712");
    const lawEnd = protocol.indexOf(RED_LAW_BEFORE);
    const law = protocol.slice(lawAt, lawEnd);
    const stepAt = protocol.indexOf(RED_LAW_AFTER);
    const moved =
      protocol.slice(0, stepAt) + law + protocol.slice(stepAt, lawAt) + protocol.slice(lawEnd);
    const movedLine = moved.slice(0, moved.indexOf("THE RED LAW (DEC-712")).split("\n").length;
    expect(report(redLawFindings("planted-00.mdc", moved, RED_LAW_00, true))).toBe(
      `planted-00.mdc:${movedLine} holds THE RED LAW outside step 10 and "${RED_LAW_BEFORE}"`,
    );
    const noJob = evidence.replace(
      "`red-law` (a `cursor/…` pull request",
      "`red-law` (a pull request",
    );
    expect(report(redLawFindings("planted-40.mdc", noJob, RED_LAW_40))).toBe(
      "planted-40.mdc:1 lacks THE RED LAW's job list entry",
    );
  });

  it("CF-RULES-3 every Review form line in the rules names its tree; rules 00, 60 and 80 show the form; rules 00 and 80 say the report is committed alone before the push; a line without its tree, a rule without the form and a lost sentence are each found", () => {
    const findings = ruleFiles(process.cwd()).flatMap((file) =>
      reviewFormFindings(
        file,
        readFileSync(file, "utf8"),
        REVIEW_FORM_FILES.includes(file),
        REVIEW_COMMIT[file] ?? [],
      ),
    );
    expect(report(findings)).toBe("");
    const planted = [
      "End with exactly one line:",
      "",
      "Review: READY · <n> BLOCKER · <n> MAJOR · <n> MINOR · on <sha>",
    ].join("\n");
    expect(
      report(
        reviewFormFindings(
          "planted-80.mdc",
          planted,
          true,
          REVIEW_COMMIT[`${RULES}/80-review.mdc`] ?? [],
        ),
      ),
    ).toBe(
      [
        'planted-80.mdc:1 does not say "and commit the report alone"',
        'planted-80.mdc:1 does not say "so a report is committed alone"',
        "planted-80.mdc:3 shows the Review line without its tree (`tree <id>`)",
      ].join("\n"),
    );
    expect(report(reviewFormFindings("planted-60.mdc", "# 60 — the report\n", true, []))).toBe(
      "planted-60.mdc:1 shows no Review line in rule 80's form",
    );
  });

  it("CF-RULES-4 every git form rule 00 §Git allows passes the push judge and every form it forbids is refused; every backticked git command in the rules is judged as its rule says; an allowed form the judge refuses, an unknown span and a stale table line are each found", () => {
    const protocol = readFileSync(PROTOCOL, "utf8");
    const files = ruleFiles(process.cwd());
    const read = files.map((file) => ruleCommandFindings(file, readFileSync(file, "utf8")));
    const held = new Set(read.flatMap(({ spans }) => spans));
    const stale = Object.keys(RULE_COMMANDS)
      .filter((span) => !held.has(span))
      .map((span) => ({
        file: "RULE_COMMANDS",
        line: 1,
        what: `names \`${span}\`, which no rule file holds: remove its line`,
      }));
    const commands = read.flatMap(({ findings }) => findings);
    console.log(
      `[CF-RULES-4] rule files: ${files.length}; git commands read: ${held.size}; §Git spans: ${Object.keys(GIT_SECTION_FORMS.Allowed).length + Object.keys(GIT_SECTION_FORMS.Never).length}`,
    );
    expect(held.size).toBeGreaterThan(10);
    expect(report([...gitSectionFindings(PROTOCOL, protocol), ...commands, ...stale])).toBe("");
    const planted = [
      "# 00",
      "",
      "## Git",
      "",
      "Allowed: `fetch`, `pull` and `gc`. Never: `rebase`, tags, deleting branches.",
      "",
      "## Next",
    ].join("\n");
    const table = {
      Allowed: { fetch: "git fetch origin", pull: "git pull", status: "git status" },
      Never: { rebase: "git rebase origin/dev" },
    };
    expect(report(gitSectionFindings("planted-00.mdc", planted, table))).toBe(
      [
        'planted-00.mdc:5 "Allowed:" names `gc`, which CF-RULES-4\'s table does not know: add it with the command it stands for',
        'planted-00.mdc:5 "Allowed:" names `pull` (git pull), and the push judge refuses it',
        'planted-00.mdc:5 "Allowed:" no longer names `status`: remove its line from CF-RULES-4\'s table',
      ].join("\n"),
    );
    const told = "Push with `git push --force origin cursor/<stem>`, then read `git gc`.\n";
    const forced = ruleCommandFindings("planted-50.mdc", told, {
      "git push --force origin cursor/<stem>": { verdict: "passes" },
    });
    expect(report(forced.findings)).toBe(
      [
        "planted-50.mdc:1 names `git gc`, which CF-RULES-4's table does not know: add it with the verdict its rule gives it",
        "planted-50.mdc:1 names `git push --force origin cursor/<stem>` as a command the hook passes, and the push judge refuses it (git push --force origin cursor/x)",
      ].join("\n"),
    );
  });
});
