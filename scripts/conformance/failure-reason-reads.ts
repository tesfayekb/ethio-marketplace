import { readFileSync } from "node:fs";
import { codeOf, walkFiles } from "./kit";

/**
 * INC-1360 (cursor-bundle-8c-3c ruling 1, decision 3) — A NOTICE'S REASON IS READ AFTER ITS READER.
 *
 * The failure notice reads an error twice by design (INC-864): first from what the error carries,
 * then once `@/lib/reader-failure` arrives. A unit test that reads the notice's reason at the first
 * draw passes or fails on how fast the reader loads. The one way is `failureReasonOf`
 * (src/test/failure-reason.ts): it waits for the reader, then for the reading made with it.
 *
 * THE READING: every unit test under `src/` (`*.test.ts`, `*.test.tsx`), its code with comments
 * blanked (a string is code). A finding is a line that names the attribute `data-failure-reason`,
 * or calls `useFailureKind(`, whose first reading is drawn before the reader arrives. Each is read
 * only through the helper; the mechanism's own tests (the notice given a reading, the first reading
 * itself) hold `permanent` lines in failure-reason-reads-allowlist.txt, keyed by file
 * (`key | reason | until`; a stale line fails).
 *
 * NOT READ: the browser specs (`e2e/`), whose assertions retry until the page settles.
 */

export const FAILURE_READ_ROOTS = ["src"];

const TEST_FILE = /\.test\.tsx?$/;
const FORMS: ReadonlyArray<{ form: RegExp; what: string }> = [
  {
    form: /data-failure-reason/,
    what: "reads a notice's reason by hand — `await failureReasonOf(notice)` (src/test/failure-reason.ts)",
  },
  {
    form: /\buseFailureKind\s*\(/,
    what: "reads the notice's first reading, drawn before the reader arrives — read the drawn notice through `failureReasonOf`",
  },
];

export type FailureReadFinding = { file: string; line: number; what: string };

/** The unit tests the census reads, as paths relative to the repository root. */
export function failureReadFiles(roots: string[] = FAILURE_READ_ROOTS): string[] {
  return walkFiles(roots, { ext: ["ts", "tsx"] }).filter((file) => TEST_FILE.test(file));
}

/** Every hand reading in `text`, by line. */
export function failureReadLines(file: string, text: string): FailureReadFinding[] {
  const findings: FailureReadFinding[] = [];
  codeOf(text)
    .split("\n")
    .forEach((code, index) => {
      for (const { form, what } of FORMS)
        if (form.test(code)) findings.push({ file, line: index + 1, what });
    });
  return findings;
}

export function failureReadCensus(
  files: string[],
  textOf: (file: string) => string = (file) => readFileSync(file, "utf8"),
): { keys: string[]; findings: FailureReadFinding[] } {
  const findings = files.flatMap((file) => failureReadLines(file, textOf(file)));
  return { keys: [...new Set(findings.map((hit) => hit.file))].sort(), findings };
}
