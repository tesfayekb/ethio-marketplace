import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { afterAll, describe, expect, it, vi } from "vitest";
import { TREE_SCAN_MS, walkFiles } from "../conformance/kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * DEC-394 (the tests and CI turn, Part C) — scripts/ci/lovable-branch-guard.sh: a pull request from
 * a `lovable/*` branch changes only what Lovable may change (Knowledge v3.14's ROLE paragraph,
 * DEC-386; the two DEC-390 exceptions and the third, DEC-396, judged by content). Every case plants
 * the GitHub API's own shape — the pull request's files, one JSON array per page — on the script's
 * stdin. DEC-398 (CF-LVB-13, CF-LVB-14): a patchless exception file is read from a planted git
 * history, the two sides fetched from a planted remote.
 */

const SCRIPT = "scripts/ci/lovable-branch-guard.sh";
const WORKFLOW = ".github/workflows/lovable-branch-guard.yml";

/**
 * DEC-413 — the guard's workflow, read by its lines: the one event `pull_request_target` on dev,
 * a job for `lovable/*` heads only, the token reading the contents and the pull request alone, no
 * secret, and exactly two steps — the base commit checked out without a kept credential, and the
 * base's script fed the API's files. The head's sha appears only as the guard's PR_HEAD_SHA (read
 * by `git diff`, DEC-398); its ref nowhere but the job's condition.
 */
function workflowShapeFindings(yml: string): string[] {
  const findings: string[] = [];
  const lines = yml.split("\n");
  const block = (key: string) => {
    const start = lines.indexOf(key);
    if (start === -1) return [];
    const end = lines.findIndex((line, i) => i > start && /^\S/.test(line));
    return lines
      .slice(start + 1, end === -1 ? undefined : end)
      .filter((line) => line.trim() !== "");
  };
  if (block("on:").join("\n") !== "  pull_request_target:\n    branches: [dev]")
    findings.push("the one event is pull_request_target on dev");
  if (block("permissions:").join("\n") !== "  contents: read\n  pull-requests: read")
    findings.push("the token reads the contents and the pull request, nothing more");
  if (lines.filter((line) => line.trim() === "permissions:").length !== 1)
    findings.push("no job widens the token");
  if (!yml.includes("    if: startsWith(github.head_ref, 'lovable/')\n"))
    findings.push("the job runs for lovable/* heads only");
  if (/\bsecrets\./.test(yml)) findings.push("no secret beyond the default token");
  const steps = lines.filter((line) => /^ {6}- /.test(line));
  if (
    steps.join("\n") !==
    "      - uses: actions/checkout@v5\n      - name: Lovable branch guard (DEC-394, DEC-413)"
  )
    findings.push("exactly two steps: the base checkout and the guard");
  if (
    !yml.includes(
      "        with:\n          ref: ${{ github.event.pull_request.base.sha }}\n          persist-credentials: false\n",
    )
  )
    findings.push("the checkout is the base commit, keeping no credential");
  const run = yml.slice(yml.indexOf("        run: |\n"));
  if (
    run !==
    '        run: |\n          set -o pipefail\n          gh api --paginate "repos/${REPO}/pulls/${PR_NUMBER}/files" | bash scripts/ci/lovable-branch-guard.sh\n'
  )
    findings.push("the one command feeds the API's files to the base's script");
  const headSha = lines.filter((line) => line.includes("pull_request.head."));
  if (headSha.join("\n") !== "          PR_HEAD_SHA: ${{ github.event.pull_request.head.sha }}")
    findings.push("the head's sha only as PR_HEAD_SHA");
  if (lines.filter((line) => line.includes("github.head_ref")).length !== 1)
    findings.push("the head's ref only in the job's condition");
  return findings;
}

type Entry = { filename: string; status: string; patch?: string; previous_filename?: string };

function run(pages: Entry[][] | string) {
  const input = typeof pages === "string" ? pages : pages.map((p) => JSON.stringify(p)).join("");
  const result = spawnSync("bash", [SCRIPT], { encoding: "utf8", input, timeout: 20_000 });
  return { code: result.status, out: `${result.stdout}${result.stderr}` };
}

const modified = (filename: string, patch = "@@ -1 +1 @@\n-a\n+b"): Entry => ({
  filename,
  status: "modified",
  patch,
});

/**
 * A ceiling line in DEC-296's form (an invented route), and the same line with its ceiling one
 * higher. INC-1201: written here, never read from the live file a ceilings turn rewrites.
 */
const CEILING_LINE =
  '  "/fixture-page": { ceiling: 268, public: false }, // DEC-296 (fixture turn): local 266.6 KiB; 270 → 268 = ceilingForLocal(266.6); was 270.';
const CEILING = {
  line: CEILING_LINE,
  grown: CEILING_LINE.replace("ceiling: 268,", "ceiling: 269,"),
};

/**
 * Four allowance lines in the allowlist's form (invented paths): two kept around two removed.
 * INC-1201: written here, never read from the live allowlist the form-kit turns shrink.
 */
const FORMS_ALLOWLIST = "scripts/conformance/forms-allowlist.txt";
const KEPT_A =
  "CF-FORM-1 src/features/fixture-a/fixture-a.tsx (1) | fixture: a kept line | DEC-339";
const GONE_B =
  "CF-FORM-1 src/features/fixture-b/fixture-b.tsx (2) | fixture: a removed line | DEC-339";
const GONE_C =
  "CF-FORM-1 src/features/fixture-c/fixture-c.tsx (1) | fixture: a removed line | DEC-339";
const KEPT_D =
  "CF-FORM-1 src/features/fixture-d/fixture-d.tsx (1) | fixture: a kept line | DEC-339";
/** The API's patch for a removal of two lines between two kept ones: `-` lines only. */
const REMOVED_ONLY = `@@ -14,4 +14,2 @@\n ${KEPT_A}\n-${GONE_B}\n-${GONE_C}\n ${KEPT_D}`;
const NOT_REMOVAL = (path: string) =>
  `${path} — a Lovable branch may only remove an allowance — DEC-396; an added or changed line is refused`;

describe("a Lovable branch's pull request changes only screen files (DEC-394)", () => {
  it("CF-LVB-1 every forbidden path refuses with its rule and DEC", () => {
    const table: [string, string][] = [
      ["supabase/migrations/20261116000000_x.sql", "supabase/** — the database (DEC-386)"],
      ["supabase/config.toml", "supabase/** — the database (DEC-386)"],
      ["src/features/auth/sign-in-form.tsx", "src/features/auth/** — sign-in code (DEC-386)"],
      ["src/lib/supabase-door.ts", "src/lib/supabase-door.ts — sign-in code (DEC-386)"],
      ["src/server/route.ts", "src/server/** — server code (DEC-386)"],
      ["src/routes/api/listings.ts", "src/routes/api/** — server routes (DEC-386)"],
      [
        "src/integrations/supabase/client.ts",
        "src/integrations/supabase/** — the platform's client",
      ],
      [".github/workflows/ci.yml", ".github/** — workflows (DEC-386)"],
      ["e2e/helpers/ui.ts", "e2e/helpers/** — e2e helpers (DEC-386)"],
      ["e2e/global-setup.ts", "e2e/global-setup.ts — e2e global setup (DEC-386)"],
      ["e2e/global-teardown.ts", "e2e/global-teardown.ts — e2e global setup (DEC-386)"],
      ["e2e/fixtures.ts", "e2e/fixtures.ts — e2e global setup (DEC-386)"],
      ["package.json", "package.json — dependencies (DEC-386)"],
      ["bun.lock", "bun.lock — dependencies (DEC-386)"],
      ["roadmap.md", "roadmap.md — a ledger (DEC-386)"],
      ["docs/tracking/incidental-findings.md", "docs/tracking/** — a ledger (DEC-386"],
      ["docs/governance/mechanisms.md", "docs/governance/mechanisms.md — a ledger (DEC-386)"],
      ["docs/_changelog.md", "docs/_changelog.md — a ledger (DEC-386)"],
      ["docs/spec/spec-ledger.md", "docs/spec/** — a ledger (DEC-386)"],
    ];
    for (const [path, rule] of table) {
      const result = run([[modified(path)]]);
      expect(result.code, path).toBe(1);
      expect(result.out, path).toContain(`${path} — modified: ${rule}`);
    }
    const both = run([[modified("package.json"), modified("bun.lock")]]);
    expect(both.out).toContain("2 change(s) outside what a Lovable branch may change (DEC-394)");
    expect(both.out).toContain("package.json — modified");
    expect(both.out).toContain("bun.lock — modified");
  });

  it("CF-LVB-2 a .sql file outside supabase/ refuses", () => {
    const result = run([
      [
        {
          filename: "src/features/posting/query.sql",
          status: "added",
          patch: "@@ -0,0 +1 @@\n+select 1;",
        },
      ],
    ]);
    expect(result.code).toBe(1);
    expect(result.out).toContain(
      "src/features/posting/query.sql — added: *.sql — SQL anywhere (DEC-386)",
    );
  });

  it("CF-LVB-3 the deletions ledger: an added line passes, a removed or changed one refuses", () => {
    const path = "docs/tracking/intentional-deletions.txt";
    const added = run([[modified(path, "@@ -10,2 +10,3 @@\n src/a.tsx\n src/b.tsx\n+src/c.tsx")]]);
    expect(added.code).toBe(0);
    const removed = run([[modified(path, "@@ -10,2 +10,1 @@\n src/a.tsx\n-src/b.tsx")]]);
    expect(removed.code).toBe(1);
    expect(removed.out).toContain(
      `${path} — a removed or changed line; DEC-390 allows added lines only`,
    );
    const changed = run([[modified(path, "@@ -10 +10 @@\n-src/b.tsx\n+src/bb.tsx")]]);
    expect(changed.code).toBe(1);
  });

  it("CF-LVB-4 the ceilings file: a ceiling line passes, any other edit refuses", () => {
    const path = "scripts/route-budgets.mjs";
    const ceiling = run([
      [
        modified(
          path,
          `@@ -30 +30 @@\n-${CEILING.line}\n+${CEILING.grown}\n\\ No newline at end of file`,
        ),
      ],
    ]);
    expect(ceiling.code).toBe(0);
    const other = run([
      [modified(path, `@@ -30 +30,2 @@\n ${CEILING.line}\n+export const LOOSE = true;`)],
    ]);
    expect(other.code).toBe(1);
    expect(other.out).toContain(
      `${path} — a changed line that is not a ceiling line; DEC-390 allows ceiling lines only`,
    );
    const widened = run([
      [
        modified(
          path,
          `@@ -30 +30 @@\n-${CEILING.line}\n+${CEILING.line.replace(" }, //", ", extra: 1 }, //")}`,
        ),
      ],
    ]);
    expect(widened.code).toBe(1);
  });

  it("CF-LVB-5 the platform's notes (.lovable/**) refuse", () => {
    const result = run([
      [{ filename: ".lovable/plan.md", status: "added", patch: "@@ -0,0 +1 @@\n+notes" }],
    ]);
    expect(result.code).toBe(1);
    expect(result.out).toContain(
      ".lovable/plan.md — added: .lovable/** — the platform's notes (INC-1168, DEC-386)",
    );
  });

  it("CF-LVB-6 screen files pass, across pages", () => {
    const result = run([
      [modified("src/components/shell/menu-row.ts"), modified("src/routes/index.tsx")],
      [
        modified("src/features/posting/components/step-photos.tsx"),
        modified("e2e/post-wizard.spec.ts"),
      ],
    ]);
    expect(result.code).toBe(0);
    expect(result.out).toContain(
      "lovable-branch-guard: 4 file(s), none outside what a Lovable branch may change (DEC-394).",
    );
  });

  it("CF-LVB-7 an exception file whose patch the API does not carry refuses", () => {
    for (const path of ["docs/tracking/intentional-deletions.txt", "scripts/route-budgets.mjs"]) {
      const result = run([[{ filename: path, status: "modified" }]]);
      expect(result.code, path).toBe(1);
      expect(result.out, path).toContain(`${path} — the API carries no patch for it`);
    }
  });

  it("CF-LVB-8 a rename away from a forbidden path refuses; a forbidden path on a later page refuses", () => {
    // DEC-637: a plain server module is no longer forbidden, so the planted old name is a closed file.
    const renamed = run([
      [
        {
          filename: "src/components/x.ts",
          previous_filename: "src/server/route.ts",
          status: "renamed",
        },
      ],
    ]);
    expect(renamed.code).toBe(1);
    expect(renamed.out).toContain(
      "src/server/route.ts — renamed to src/components/x.ts: src/server/** — server code (DEC-386)",
    );
    const later = run([[modified("src/routes/index.tsx")], [modified("package.json")]]);
    expect(later.code).toBe(1);
    expect(later.out).toContain("package.json — modified");
  });

  it("CF-LVB-9 input that is not the API's JSON arrays is an error, never a pass", () => {
    for (const input of [
      "",
      "not json",
      '{"message":"Not Found"}',
      '[{"filename":"a"}]{"message":"x"}',
    ]) {
      const result = run(input);
      expect(result.code, input).toBe(2);
      expect(result.out, input).toContain(
        "the input is not the pull request's files from the GitHub API",
      );
    }
  });

  it("CF-LVB-10 its own workflow judges it from the base: pull_request_target on lovable/* heads, the base checked out, no step that runs the head's code (DEC-413)", () => {
    expect(workflowShapeFindings(readFileSync(WORKFLOW, "utf8"))).toEqual([]);
    const ci = readFileSync(".github/workflows/ci.yml", "utf8");
    expect(ci).not.toContain("lovable-branch-guard.sh");
    expect(ci).not.toContain("- name: Lovable branch guard");

    // Planted: each way the workflow could run or reach the head's code is found.
    const live = readFileSync(WORKFLOW, "utf8");
    const planted: Array<[string, string, string]> = [
      ["the pull_request event", "  pull_request_target:\n", "  pull_request:\n"],
      [
        "a head checkout",
        "ref: ${{ github.event.pull_request.base.sha }}",
        "ref: ${{ github.event.pull_request.head.sha }}",
      ],
      ["a kept credential", "persist-credentials: false", "persist-credentials: true"],
      ["a write permission", "  contents: read\n", "  contents: write\n"],
      [
        "a step that installs",
        "      - name: Lovable branch guard (DEC-394, DEC-413)",
        "      - run: bun install\n      - name: Lovable branch guard (DEC-394, DEC-413)",
      ],
      ["a secret", "GH_TOKEN: ${{ github.token }}", "GH_TOKEN: ${{ secrets.ADMIN_TOKEN }}"],
      ["every head", "if: startsWith(github.head_ref, 'lovable/')", "if: true"],
    ];
    for (const [what, from, to] of planted) {
      const yml = live.replace(from, to);
      expect(yml, what).not.toBe(live);
      expect(workflowShapeFindings(yml).length, what).toBeGreaterThan(0);
    }
  });

  it("CF-LVB-11 an allowlist under scripts/conformance/ may lose lines: removed lines only pass (DEC-396)", () => {
    const removed = run([[modified(FORMS_ALLOWLIST, REMOVED_ONLY)]]);
    expect(removed.code).toBe(0);
    expect(removed.out).toContain(
      "lovable-branch-guard: 1 file(s), none outside what a Lovable branch may change (DEC-394).",
    );
    // Beside the other two exceptions and a screen file, as wave 3's own pull request ships it.
    const wave = run([
      [
        modified("src/features/admin-countries/country-dialogs.tsx"),
        modified(FORMS_ALLOWLIST, REMOVED_ONLY),
        modified(
          "docs/tracking/intentional-deletions.txt",
          "@@ -10 +10,2 @@\n src/a.tsx\n+src/c.tsx",
        ),
      ],
    ]);
    expect(wave.code).toBe(0);
    // Every allowlist file of the tree takes the exception, not only the forms one.
    const paths = walkFiles(["scripts/conformance"], { ext: ["txt"] }).filter(
      (f) => f.endsWith("-allowlist.txt") && f.split("/").length === 3,
    );
    expect(paths.length).toBeGreaterThan(1);
    const every = run([paths.map((path) => modified(path, REMOVED_ONLY))]);
    expect(every.code, every.out).toBe(0);
  });

  it("CF-LVB-12 an allowlist's added or changed line, a rename, a new file or no patch refuses, and nothing else under scripts/ gains the exception (DEC-396)", () => {
    const added = run([
      [modified(FORMS_ALLOWLIST, `@@ -14,2 +14,3 @@\n ${KEPT_A}\n+${GONE_B}\n ${KEPT_D}`)],
    ]);
    expect(added.code).toBe(1);
    expect(added.out).toContain(NOT_REMOVAL(FORMS_ALLOWLIST));
    const changed = run([
      [modified(FORMS_ALLOWLIST, `@@ -14 +14 @@\n-${GONE_B}\n+${GONE_B.replace("(", "(9")}`)],
    ]);
    expect(changed.code).toBe(1);
    expect(changed.out).toContain(NOT_REMOVAL(FORMS_ALLOWLIST));
    const mixed = run([[modified(FORMS_ALLOWLIST, `${REMOVED_ONLY}\n+${GONE_B}`)]]);
    expect(mixed.code).toBe(1);
    expect(mixed.out).toContain(NOT_REMOVAL(FORMS_ALLOWLIST));

    const noPatch = run([[{ filename: FORMS_ALLOWLIST, status: "modified" }]]);
    expect(noPatch.code).toBe(1);
    expect(noPatch.out).toContain(`${FORMS_ALLOWLIST} — the API carries no patch for it`);
    expect(noPatch.out).toContain("DEC-396's exception cannot be read");

    // A new, renamed or deleted allowlist is not "a line removed": refused, whatever its patch.
    for (const status of ["added", "renamed", "removed"]) {
      const result = run([
        [{ filename: "scripts/conformance/new-allowlist.txt", status, patch: REMOVED_ONLY }],
      ]);
      expect(result.code, status).toBe(1);
      expect(result.out, status).toContain(
        `scripts/conformance/new-allowlist.txt — ${status}; a Lovable branch may only remove lines of an existing allowlist — DEC-396`,
      );
    }
    // A rename away from an allowlist reads the old path under the scripts/** rule.
    const renamedAway = run([
      [{ filename: "docs/old-list.txt", previous_filename: FORMS_ALLOWLIST, status: "renamed" }],
    ]);
    expect(renamedAway.code).toBe(1);
    expect(renamedAway.out).toContain(
      `${FORMS_ALLOWLIST} — renamed to docs/old-list.txt: scripts/** — the guards and tools (DEC-386; open under scripts/conformance/**, DEC-529; the exceptions: a ceiling line, DEC-390; a removed allowlist line, DEC-396, or a changed or added one the records list proves, DEC-515 (c); the stylesheet's limit line, DEC-425; the entry's limit line, DEC-468)`,
    );

    // Nothing else under scripts/ takes the exception, with a removal-only patch or not.
    const scriptsRule =
      "scripts/** — the guards and tools (DEC-386; open under scripts/conformance/**, DEC-529; the exceptions: a ceiling line, DEC-390; a removed allowlist line, DEC-396, or a changed or added one the records list proves, DEC-515 (c); the stylesheet's limit line, DEC-425; the entry's limit line, DEC-468)";
    for (const path of [
      "scripts/doors/manifest.txt",
      "scripts/conformance/nested/x-allowlist.txt",
      "scripts/forms-allowlist.txt",
    ]) {
      const result = run([[modified(path, REMOVED_ONLY)]]);
      expect(result.code, path).toBe(1);
      expect(result.out, path).toContain(`${path} — modified: ${scriptsRule}`);
    }
  });

  it("CF-LVB-25 the checks and lists under scripts/conformance/ and the crawl's page table may change; a door's waiting allowance may only lose lines; the judges stay closed (DEC-529)", () => {
    // A census, its test, a manifest and a new file under scripts/conformance/ pass, in any status.
    const open = run([
      [
        modified("scripts/conformance/kit.ts"),
        modified("scripts/conformance/user-facing-manifest.txt", "@@ -9 +9,2 @@\n a\n+b"),
        {
          filename: "scripts/conformance/new-census.test.ts",
          status: "added",
          patch: "@@ -0,0 +1 @@\n+x",
        },
        modified("scripts/conformance/forms-allowlist.txt.bak"),
        modified("scripts/conformance/allowlist.txt"),
        modified("e2e/helpers/crawl-pages.ts"),
      ],
    ]);
    expect(open.code, open.out).toBe(0);
    // A conformance allowlist keeps DEC-396's rule: an added line still refuses.
    const added = run([
      [modified(FORMS_ALLOWLIST, `@@ -14,2 +14,3 @@\n ${KEPT_A}\n+${GONE_B}\n ${KEPT_D}`)],
    ]);
    expect(added.code).toBe(1);
    expect(added.out).toContain(NOT_REMOVAL(FORMS_ALLOWLIST));
    // The door check's allowances take the same rule: removed lines only (INC-1403, INC-1754); the
    // file the folder replaced and a nested file stay closed.
    for (const path of [
      "scripts/doors/check-doors-allowlist.txt",
      "scripts/doors/allowances/nested/x-allowlist.txt",
    ])
      expect(run([[modified(path, REMOVED_ONLY)]]).out, path).toContain(`${path} — modified:`);
    const doors = "scripts/doors/allowances/standing-allowlist.txt";
    expect(run([[modified(doors, REMOVED_ONLY)]]).code).toBe(0);
    const doorAdded = run([[modified(doors, `${REMOVED_ONLY}\n+${GONE_B}`)]]);
    expect(doorAdded.code).toBe(1);
    expect(doorAdded.out).toContain(NOT_REMOVAL(doors));
    for (const status of ["added", "renamed", "removed"]) {
      const result = run([[{ filename: doors, status, patch: REMOVED_ONLY }]]);
      expect(result.code, status).toBe(1);
      expect(result.out, status).toContain(
        `${doors} — ${status}; a Lovable branch may only remove lines of an existing allowlist — DEC-396`,
      );
    }
    // The judges and the tools stay closed: this script, CI's scripts, the GO checker, the door
    // manifest, the migration linter and every other e2e helper.
    for (const path of [
      "scripts/ci/lovable-branch-guard.sh",
      "scripts/ci/turn-checks.ts",
      "scripts/brief/check-go.ts",
      "scripts/doors/manifest.txt",
      "scripts/check-migrations.sh",
    ]) {
      const result = run([[modified(path)]]);
      expect(result.code, path).toBe(1);
      expect(result.out, path).toContain(`${path} — modified: scripts/** — the guards and tools`);
    }
    const helper = run([[modified("e2e/helpers/ui.ts")]]);
    expect(helper.code).toBe(1);
    expect(helper.out).toContain(
      "e2e/helpers/ui.ts — modified: e2e/helpers/** — e2e helpers (DEC-386)",
    );
  });

  it("CF-LVB-26 the executors' rulebooks, the server's entry, the staff gate and a server route outside api/ refuse; a screen, a nested admin screen and a route's test do not (INC-1398, INC-1372)", () => {
    const table: [string, string][] = [
      ["AGENTS.md", "AGENTS.md — the executors' rules (INC-1398)"],
      ["CLAUDE.md", "CLAUDE.md — the executors' rules (INC-1398)"],
      [".cursor/rules/10-code-laws.mdc", ".cursor/** and .claude/** — the executors' rules"],
      [".cursor/hooks/refuse-env-print.ts", ".cursor/** and .claude/** — the executors' rules"],
      [".claude/hooks/land.ts", ".cursor/** and .claude/** — the executors' rules"],
      ["src/server.ts", "src/server.ts — the server's entry (INC-1372, INC-1398)"],
      ["src/routes/admin.tsx", "src/routes/admin.tsx — the staff gate (INC-1372, INC-1398)"],
      [
        "src/routes/sitemap-planted[.]xml.ts",
        "src/routes/*.ts — a server route outside api/ (INC-1372, INC-1398)",
      ],
      [
        "src/routes/l.$id.planted[.]jpg.ts",
        "src/routes/*.ts — a server route outside api/ (INC-1372, INC-1398)",
      ],
    ];
    for (const [path, rule] of table) {
      const result = run([[modified(path)]]);
      expect(result.code, path).toBe(1);
      expect(result.out, path).toContain(`${path} — modified: ${rule}`);
    }
    // A screen, a staff sub-screen (only the gate itself is closed) and a route's test stay open.
    const open = run([
      [
        modified("src/routes/index.tsx"),
        modified("src/routes/admin.users.tsx"),
        modified("src/routes/admin.index.tsx"),
        modified("src/routes/sitemap.test.ts"),
        modified("src/routes/l.photo.test.ts"),
        modified("src/routes/root-error.test.tsx"),
        modified("src/server-notes.md"),
      ],
    ]);
    expect(open.code, open.out).toBe(0);
    // The tree: every file of src/routes/ outside api/ that declares server handlers is refused. A `.tsx`
    // screen that declares them would slip the path rule, and this fails on it.
    const outsideApi = readdirSync("src/routes", { withFileTypes: true })
      .filter((entry) => entry.isFile() && !/\.test\.tsx?$/.test(entry.name))
      .map((entry) => `src/routes/${entry.name}`)
      .filter((path) => /server:\s*\{|handlers:/.test(readFileSync(path, "utf8")));
    expect(outsideApi.length, "the five server routes outside api/ today").toBe(5);
    for (const path of outsideApi) {
      const result = run([[modified(path)]]);
      expect(result.code, path).toBe(1);
      expect(result.out, path).toContain(`${path} — modified: src/routes/*.ts — a server route`);
    }
  });
});

/**
 * DEC-398 — the git the script reads for a patchless exception file. A planted remote holds a base
 * commit and a head commit; the work tree the script runs in has it as `origin` and nothing else
 * (a shallow checkout holds neither commit, as the scope job's does not).
 */
const SCRATCH = mkdtempSync(join(tmpdir(), "lvb-"));
afterAll(() => rmSync(SCRATCH, { recursive: true, force: true }));

const GIT_ENV = {
  ...process.env,
  GIT_AUTHOR_NAME: "planted",
  GIT_AUTHOR_EMAIL: "planted@example.invalid",
  GIT_COMMITTER_NAME: "planted",
  GIT_COMMITTER_EMAIL: "planted@example.invalid",
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_CONFIG_SYSTEM: "/dev/null",
};

function git(cwd: string, ...args: string[]): string {
  const result = spawnSync("git", args, { cwd, encoding: "utf8", env: GIT_ENV, timeout: 20_000 });
  if (result.status !== 0) throw new Error(`git ${args.join(" ")}: ${result.stderr}`);
  return result.stdout.trim();
}

type Side = Record<string, string | Buffer>;
let planted = 0;

/** A remote with two commits (`base`, then `head`) holding `files`, and the work tree for it. */
function plant(base: Side, head: Side) {
  const root = join(SCRATCH, `case-${(planted += 1)}`);
  const remote = join(root, "remote");
  const work = join(root, "work");
  mkdirSync(remote, { recursive: true });
  mkdirSync(work, { recursive: true });
  git(remote, "init", "--quiet", "--template=", "--initial-branch=main");
  git(remote, "config", "uploadpack.allowAnySHA1InWant", "true");
  git(remote, "config", "uploadpack.allowFilter", "true");
  const commit = (files: Side, message: string) => {
    for (const [path, body] of Object.entries(files)) {
      mkdirSync(dirname(join(remote, path)), { recursive: true });
      writeFileSync(join(remote, path), body);
    }
    git(remote, "add", "--all");
    git(remote, "commit", "--quiet", "--allow-empty", "-m", message);
    return git(remote, "rev-parse", "HEAD");
  };
  const baseSha = commit(base, "base");
  const headSha = commit(head, "head");
  git(work, "init", "--quiet", "--template=");
  git(work, "remote", "add", "origin", `file://${remote}`);
  return { work, baseSha, headSha };
}

function runInGit(
  pages: Entry[][],
  tree: { work: string; baseSha: string; headSha: string },
  env: Record<string, string> = {},
) {
  const input = pages.map((p) => JSON.stringify(p)).join("");
  const result = spawnSync("bash", [resolve(SCRIPT)], {
    encoding: "utf8",
    input,
    cwd: tree.work,
    timeout: 60_000,
    env: { ...GIT_ENV, PR_BASE_SHA: tree.baseSha, PR_HEAD_SHA: tree.headSha, ...env },
  });
  return { code: result.status, out: `${result.stdout}${result.stderr}` };
}

const noPatch = (filename: string): Entry => ({ filename, status: "modified" });

/**
 * INC-1206 — the ceilings file's path with a text of the test's own, in its form: twelve ceiling
 * lines of about 4 KB each, as the real file's lines are (why the API carries no patch for it), so
 * a change to the live scripts/route-budgets.mjs never changes a verdict here.
 */
const BUDGETS = "scripts/route-budgets.mjs";
const budgetsText = [
  "/** The first-download ceilings (a fixture in the file's form). */",
  "export const ROUTE_BUDGETS_KIB = {",
  ...Array.from(
    { length: 12 },
    (_, i) =>
      `  "/page-${i + 1}": { ceiling: ${210 + i}, public: ${i % 2 === 0} }, // DEC-296 (fixture ${i + 1}): ${"a cause measured and named; ".repeat(150)}`,
  ),
  "};",
  "",
].join("\n");
function grown(count: number, extra?: (lines: string[]) => void): string {
  const lines = budgetsText.split("\n");
  let done = 0;
  for (let i = 0; i < lines.length && done < count; i += 1) {
    if (/^ {2}"[^"]+": \{ ceiling: \d+, public: (true|false) \}, \/\/ .+$/.test(lines[i] ?? "")) {
      lines[i] = (lines[i] ?? "").replace(
        /ceiling: (\d+)/,
        (_, n: string) => `ceiling: ${Number(n) + 1}`,
      );
      done += 1;
    }
  }
  if (done < count) throw new Error("the ceilings fixture has too few ceiling lines");
  extra?.(lines);
  return lines.join("\n");
}

describe("a patchless exception file is read from git (DEC-398)", () => {
  it("CF-LVB-13 a ceilings file the API carries no patch for passes when git's changed lines are ceiling lines; every unreadable side refuses", () => {
    const tree = plant({ [BUDGETS]: budgetsText }, { [BUDGETS]: grown(9) });
    const passes = runInGit([[noPatch(BUDGETS)]], tree);
    expect(passes.code, passes.out).toBe(0);
    expect(passes.out).toContain(
      "lovable-branch-guard: 1 file(s), none outside what a Lovable branch may change (DEC-394).",
    );

    // Beside a screen file and a path-rule refusal: the verdict is per file, git read once.
    const beside = runInGit(
      [[modified("src/routes/index.tsx"), noPatch(BUDGETS), modified("package.json")]],
      tree,
    );
    expect(beside.code).toBe(1);
    expect(beside.out).toContain("1 change(s) outside what a Lovable branch may change (DEC-394)");
    expect(beside.out).toContain("package.json — modified");
    expect(beside.out).not.toContain(BUDGETS);

    // The same two sides under the other exceptions: an added ledger line; an allowlist's removals.
    const ledger = "docs/tracking/intentional-deletions.txt";
    const lists = plant(
      {
        [ledger]: "src/a.tsx\n",
        [FORMS_ALLOWLIST]: `${KEPT_A}\n${GONE_B}\n${GONE_C}\n${KEPT_D}\n`,
      },
      { [ledger]: "src/a.tsx\nsrc/c.tsx\n", [FORMS_ALLOWLIST]: `${KEPT_A}\n${KEPT_D}\n` },
    );
    const listed = runInGit([[noPatch(ledger), noPatch(FORMS_ALLOWLIST)]], lists);
    expect(listed.code, listed.out).toBe(0);

    // The two sides alike: no changed line, nothing to refuse.
    const alike = runInGit([[noPatch(BUDGETS)]], plant({ [BUDGETS]: budgetsText }, {}));
    expect(alike.code, alike.out).toBe(0);

    // A side that cannot be read is a refusal, never a pass.
    const unreadable = "its two sides could not be read from git";
    const noShas = runInGit([[noPatch(BUDGETS)]], tree, { PR_BASE_SHA: "", PR_HEAD_SHA: "" });
    expect(noShas.code).toBe(1);
    expect(noShas.out).toContain(`${BUDGETS} — the API carries no patch for it`);
    expect(noShas.out).toContain(unreadable);
    expect(noShas.out).toContain("not both a commit's forty hex digits");
    const malformed = runInGit([[noPatch(BUDGETS)]], tree, { PR_HEAD_SHA: "--upload-pack=x" });
    expect(malformed.code).toBe(1);
    expect(malformed.out).toContain("not both a commit's forty hex digits");
    const absent = runInGit([[noPatch(BUDGETS)]], tree, { PR_HEAD_SHA: "0".repeat(40) });
    expect(absent.code).toBe(1);
    expect(absent.out).toContain("git fetch of the base and head commits failed");
    expect(absent.out).toContain("DEC-390's exception cannot be read");
    const binary = runInGit(
      [[noPatch(BUDGETS)]],
      plant({ [BUDGETS]: Buffer.from([0, 1, 2, 3]) }, { [BUDGETS]: Buffer.from([0, 1, 2, 4]) }),
    );
    expect(binary.code).toBe(1);
    expect(binary.out).toContain("git holds no text hunk for it (a binary file)");

    // A patchless file under no exception keeps its path rule, and git is not read for it.
    const plain = runInGit([[noPatch("src/routes/index.tsx"), noPatch("package.json")]], tree, {
      PR_BASE_SHA: "",
      PR_HEAD_SHA: "",
    });
    expect(plain.code).toBe(1);
    expect(plain.out).toContain("1 change(s) outside what a Lovable branch may change (DEC-394)");
    expect(plain.out).toContain("package.json — modified: package.json — dependencies (DEC-386)");
    expect(plain.out).not.toContain("src/routes/index.tsx");

    // The step names the two commits and the guard reads nothing else of the pull request's git.
    const workflow = readFileSync(WORKFLOW, "utf8");
    const step = workflow.slice(
      workflow.indexOf("- name: Lovable branch guard (DEC-394, DEC-413)"),
    );
    const env = step.slice(0, step.indexOf("        run: |"));
    expect(env).toContain("PR_BASE_SHA: ${{ github.event.pull_request.base.sha }}");
    expect(env).toContain("PR_HEAD_SHA: ${{ github.event.pull_request.head.sha }}");
  }, 30_000);

  it("CF-LVB-14 the same file with one changed line that is not a ceiling line refuses with DEC-390 named", () => {
    const other = plant(
      { [BUDGETS]: budgetsText },
      { [BUDGETS]: grown(9, (lines) => lines.push("export const LOOSE = true;")) },
    );
    const refused = runInGit([[noPatch(BUDGETS)]], other);
    expect(refused.code).toBe(1);
    expect(refused.out).toContain(
      `${BUDGETS} — a changed line that is not a ceiling line; DEC-390 allows ceiling lines only`,
    );
    expect(refused.out).toContain("1 change(s) outside what a Lovable branch may change (DEC-394)");

    // A ceiling line widened with a key is no ceiling line.
    const widened = plant(
      { [BUDGETS]: budgetsText },
      {
        [BUDGETS]: grown(1, (lines) => {
          const at = lines.findIndex((l) => l.includes(" }, // "));
          lines[at] = (lines[at] ?? "").replace(" }, //", ", extra: 1 }, //");
        }),
      },
    );
    const wide = runInGit([[noPatch(BUDGETS)]], widened);
    expect(wide.code).toBe(1);
    expect(wide.out).toContain("DEC-390 allows ceiling lines only");

    // The other exceptions judge git's lines as they judge the API's: a removed ledger line, an
    // allowlist's added line, and a new allowlist file refuse.
    const ledger = "docs/tracking/intentional-deletions.txt";
    const lists = plant(
      {
        [ledger]: "src/a.tsx\nsrc/b.tsx\n",
        [FORMS_ALLOWLIST]: `${KEPT_A}\n${KEPT_D}\n`,
      },
      { [ledger]: "src/a.tsx\n", [FORMS_ALLOWLIST]: `${KEPT_A}\n${GONE_B}\n${KEPT_D}\n` },
    );
    const bad = runInGit([[noPatch(ledger), noPatch(FORMS_ALLOWLIST)]], lists);
    expect(bad.code).toBe(1);
    expect(bad.out).toContain(
      `${ledger} — a removed or changed line; DEC-390 allows added lines only`,
    );
    expect(bad.out).toContain(NOT_REMOVAL(FORMS_ALLOWLIST));
    const fresh = plant({}, { "scripts/conformance/new-allowlist.txt": `${KEPT_A}\n` });
    const added = runInGit(
      [[{ filename: "scripts/conformance/new-allowlist.txt", status: "added" }]],
      fresh,
    );
    expect(added.code).toBe(1);
    expect(added.out).toContain(
      "scripts/conformance/new-allowlist.txt — added; a Lovable branch may only remove lines of an existing allowlist — DEC-396",
    );
  }, 30_000);
});

/**
 * DEC-425 — the stylesheet's limit line of scripts/check-bundle-size.mjs. The guard places the
 * change from the BASE checkout's own file (it runs in the base, DEC-413), so each case runs in a
 * scratch directory that holds a fixture of that file in its form (INC-1201: never the live file a
 * ceilings turn rewrites), and every patch is `git diff`'s own output over two fixture texts.
 */
const BUNDLE = "scripts/check-bundle-size.mjs";
const bundleLines = [
  'import { readAllowlist } from "./conformance/kit.ts";',
  "",
  "/** Ceilings in KiB, gzipped, for everything the browser loads before paint. */",
  "const BUDGET_KIB = {",
  "  // DEC-231 (fixture): an older turn's cause.",
  "  // DEC-296 (fixture turn): JS local 201.7 KiB; 205 → 203 = ceilingForLocal(201.7); was 205. CSS local 22.54 KiB; 40 → 23 = ceilingForLocal(22.54); was 40.",
  "  js: 203,",
  "  css: 23,",
  "};",
  "",
  "const CANDIDATE_DIRS = [",
  '  ".output/public",',
  "];",
  "",
  "const OTHER = { js: 1, css: 2 };",
];
const CSS_AT = bundleLines.indexOf("  css: 23,");
const JS_AT = bundleLines.indexOf("  js: 203,");
const CSS_COMMENT =
  "  // DEC-296 (fixture C): CSS local 22.8 KiB; 23 → 24 = ceilingForLocal(22.8); was 23.";

/** The scratch directory the guard runs in: the fixture file is the base's. */
const baseDir = (() => {
  const dir = mkdtempSync(join(SCRATCH, "base-"));
  mkdirSync(join(dir, "scripts"), { recursive: true });
  writeFileSync(join(dir, BUNDLE), `${bundleLines.join("\n")}\n`);
  return dir;
})();

/** `git diff`'s patch (the API's form, three lines of context) of a fixture and a changed copy. */
function patchOf(base: string[], change: (lines: string[]) => void, context = 3): string {
  const head = [...base];
  change(head);
  const dir = mkdtempSync(join(SCRATCH, "diff-"));
  writeFileSync(join(dir, "a"), `${base.join("\n")}\n`);
  writeFileSync(join(dir, "b"), `${head.join("\n")}\n`);
  const result = spawnSync("git", ["diff", "--no-index", `--unified=${context}`, "a", "b"], {
    cwd: dir,
    encoding: "utf8",
    env: GIT_ENV,
    timeout: 20_000,
  });
  const text = result.stdout;
  const patch = text.slice(text.indexOf("@@")).trimEnd();
  if (!patch.startsWith("@@")) throw new Error("the planted patch is empty");
  return patch;
}

const bundlePatch = (change: (lines: string[]) => void, context = 3): string =>
  patchOf(bundleLines, change, context);

function runAt(cwd: string, pages: Entry[][]) {
  const input = pages.map((p) => JSON.stringify(p)).join("");
  const result = spawnSync("bash", [resolve(SCRIPT)], {
    encoding: "utf8",
    input,
    cwd,
    timeout: 20_000,
    env: GIT_ENV,
  });
  return { code: result.status, out: `${result.stdout}${result.stderr}` };
}

const moveCss = (lines: string[]) => {
  lines[CSS_AT] = "  css: 24,";
};
const NONE_OUTSIDE =
  "lovable-branch-guard: 1 file(s), none outside what a Lovable branch may change (DEC-394).";

describe("the stylesheet's limit line of the bundle-size guard (DEC-425)", () => {
  it("CF-LVB-17 the css number alone, or with one DEC-296 comment above the limits, passes — by the API's patch and by git's", () => {
    const alone = runAt(baseDir, [[modified(BUNDLE, bundlePatch(moveCss))]]);
    expect(alone.code, alone.out).toBe(0);
    expect(alone.out).toContain(NONE_OUTSIDE);

    // The comment directly above `js:`, and at the block's first line after its opening.
    for (const at of [JS_AT, bundleLines.indexOf("const BUDGET_KIB = {") + 1]) {
      const withComment = (lines: string[]) => {
        moveCss(lines);
        lines.splice(at, 0, CSS_COMMENT);
      };
      const result = runAt(baseDir, [[modified(BUNDLE, bundlePatch(withComment))]]);
      expect(result.code, `${at}: ${result.out}`).toBe(0);
      // The same change as git holds it (no context lines), for a file the API carries no patch for.
      const zero = bundlePatch(withComment, 0);
      const viaGit = runAt(baseDir, [[modified(BUNDLE, zero)]]);
      expect(viaGit.code, `${at} u0: ${viaGit.out}`).toBe(0);
    }
    // The local form too: `ceilingFor(` and `CI`, a sixth-decimal size.
    const ci = (lines: string[]) => {
      moveCss(lines);
      lines.splice(
        JS_AT,
        0,
        "  // DEC-296 (fixture D): CSS CI 22.9 KiB; 23 → 24 = ceilingFor(22.9); was 23.",
      );
    };
    expect(runAt(baseDir, [[modified(BUNDLE, bundlePatch(ci))]]).code).toBe(0);

    // The file with no patch from the API is read from git, as DEC-398 reads the ceilings file.
    const tree = plant(
      { [BUNDLE]: `${bundleLines.join("\n")}\n` },
      {
        [BUNDLE]: `${bundleLines.map((l, i) => (i === CSS_AT ? "  css: 24," : l)).join("\n")}\n`,
      },
    );
    mkdirSync(join(tree.work, "scripts"), { recursive: true });
    writeFileSync(join(tree.work, BUNDLE), `${bundleLines.join("\n")}\n`);
    const patchless = runInGit([[noPatch(BUNDLE)]], tree);
    expect(patchless.code, patchless.out).toBe(0);
    expect(patchless.out).toContain(NONE_OUTSIDE);
  }, 30_000);

  it("CF-LVB-18 any other line of the file, the same line in another form, and a comment out of place or out of agreement refuse", () => {
    const why = `${BUNDLE} — a changed line that is not the entry's or the stylesheet's limit line; DEC-425 (css) and DEC-468 (js) admit those two numbers and their DEC-296 comments only`;
    const refused = (what: string, change: (lines: string[]) => void, expected: string) => {
      const result = runAt(baseDir, [[modified(BUNDLE, bundlePatch(change))]]);
      expect(result.code, what).toBe(1);
      expect(result.out, what).toContain(expected);
      expect(result.out, what).toContain("1 change(s) outside what a Lovable branch may change");
    };

    // The default patch of CF-LVB-1's table: a path of the file, no stylesheet line.
    const plain = run([[modified(BUNDLE)]]);
    expect(plain.code).toBe(1);
    expect(plain.out).toContain(why);

    refused("a line elsewhere", (l) => l.push("const MORE = true;"), why);
    refused("the other css", (l) => (l[l.length - 1] = "const OTHER = { js: 1, css: 3 };"), why);
    refused("a trailing comment", (l) => (l[CSS_AT] = "  css: 24, // loose"), why);
    refused("a quoted key", (l) => (l[CSS_AT] = '  "css": 24,'), why);
    refused(
      "a removed comment",
      (l) => {
        moveCss(l);
        l.splice(JS_AT - 1, 1);
      },
      why,
    );
    refused(
      "a comment in another form",
      (l) => {
        moveCss(l);
        l.splice(JS_AT, 0, "  // css moves to 24");
      },
      why,
    );
    refused(
      "a comment for both limits (two arrows)",
      (l) => {
        moveCss(l);
        l.splice(
          JS_AT,
          0,
          "  // DEC-296 (fixture E): JS local 201.7 KiB; 203 → 204 = ceilingForLocal(201.7); was 203. CSS local 22.8 KiB; 23 → 24 = ceilingForLocal(22.8); was 23.",
        );
      },
      why,
    );
    refused(
      "a second comment",
      (l) => {
        moveCss(l);
        l.splice(JS_AT, 0, CSS_COMMENT, CSS_COMMENT.replace("fixture C", "fixture F"));
      },
      `${BUNDLE} — a second comment line for one limit; DEC-425 and DEC-468 admit one DEC-296 comment for each limit`,
    );
    refused(
      "numbers that disagree",
      (l) => {
        moveCss(l);
        l.splice(JS_AT, 0, CSS_COMMENT.replace("23 → 24", "23 → 30"));
      },
      `${BUNDLE} — the comment says 23 → 30, was 23; the css lines say 23 → 24 (DEC-425, DEC-468)`,
    );
    refused(
      "a comment below the limits",
      (l) => {
        moveCss(l);
        l.splice(CSS_AT + 2, 0, CSS_COMMENT);
      },
      `${BUNDLE} — the comment is outside the block above the two limits`,
    );
    refused(
      "a comment above the block",
      (l) => {
        moveCss(l);
        l.splice(0, 0, CSS_COMMENT);
      },
      `${BUNDLE} — the comment is outside the block above the two limits`,
    );
    refused(
      "no css line change",
      (l) => l.splice(JS_AT, 0, CSS_COMMENT),
      `${BUNDLE} — DEC-425 and DEC-468 admit a limit as one removed and one added \`css:\` or \`js:\` line (0 removed, 0 added)`,
    );
    refused(
      "the css line moved",
      (l) => {
        l.splice(CSS_AT, 1);
        l.splice(CSS_AT + 4, 0, "  css: 24,");
      },
      "DEC-425, DEC-468",
    );

    // A new, renamed or deleted file is not a changed limit; a patch of no text refuses.
    for (const status of ["added", "renamed", "removed"]) {
      const result = runAt(baseDir, [[{ filename: BUNDLE, status, patch: bundlePatch(moveCss) }]]);
      expect(result.code, status).toBe(1);
      expect(result.out, status).toContain(
        `${BUNDLE} — ${status}; a Lovable branch may only move the stylesheet's or the entry's limit line of the existing file — DEC-425, DEC-468`,
      );
    }
    const unreadable = runAt(baseDir, [[{ filename: BUNDLE, status: "modified" }]]);
    expect(unreadable.code).toBe(1);
    expect(unreadable.out).toContain(`${BUNDLE} — the API carries no patch for it`);
    expect(unreadable.out).toContain("DEC-425, DEC-468's exception cannot be read");
    const garbled = runAt(baseDir, [[modified(BUNDLE, "no hunk here\n-  css: 23,\n+  css: 24,")]]);
    expect(garbled.code).toBe(1);

    // A base with no budget block to place the change in is a refusal, never a pass.
    const empty = mkdtempSync(join(SCRATCH, "empty-"));
    const blind = runAt(empty, [[modified(BUNDLE, bundlePatch(moveCss))]]);
    expect(blind.code).toBe(1);
    expect(blind.out).toContain("holds no BUDGET_KIB block above its `js:` line");

    // Beside a pass for the number: the other file's refusal stands.
    const beside = runAt(baseDir, [
      [modified(BUNDLE, bundlePatch(moveCss)), modified("package.json")],
    ]);
    expect(beside.code).toBe(1);
    expect(beside.out).toContain("1 change(s) outside what a Lovable branch may change");
    expect(beside.out).toContain("package.json — modified");
    expect(beside.out).not.toContain(`${BUNDLE} —`);
  }, 60_000);
});

/**
 * DEC-468 — the entry's limit line (`js:`) of the same block, on DEC-425's terms. The same fixture
 * and the same `git diff` patches; a change of both limits is judged line by line.
 */
const JS_COMMENT =
  "  // DEC-296 (fixture G): JS local 201.9 KiB; 203 → 205 = ceilingForLocal(201.9); was 203.";
const moveJs = (lines: string[]) => {
  lines[JS_AT] = "  js: 205,";
};

describe("the entry's limit line of the bundle-size guard (DEC-468)", () => {
  it("CF-LVB-21 the js number alone, with its DEC-296 comment, and together with the css number, passes — by the API's patch and by git's", () => {
    const alone = runAt(baseDir, [[modified(BUNDLE, bundlePatch(moveJs))]]);
    expect(alone.code, alone.out).toBe(0);
    expect(alone.out).toContain(NONE_OUTSIDE);

    const withJsComment = (lines: string[]) => {
      moveJs(lines);
      lines.splice(JS_AT, 0, JS_COMMENT);
    };
    for (const context of [3, 0]) {
      const result = runAt(baseDir, [[modified(BUNDLE, bundlePatch(withJsComment, context))]]);
      expect(result.code, `u${context}: ${result.out}`).toBe(0);
    }

    // Both limits, each with its own comment, directly above `js:` and at the block's first line.
    const both = (lines: string[]) => {
      moveJs(lines);
      moveCss(lines);
      lines.splice(JS_AT, 0, JS_COMMENT, CSS_COMMENT);
    };
    for (const context of [3, 0]) {
      const result = runAt(baseDir, [[modified(BUNDLE, bundlePatch(both, context))]]);
      expect(result.code, `both u${context}: ${result.out}`).toBe(0);
    }
    const bothNoComments = (lines: string[]) => {
      moveJs(lines);
      moveCss(lines);
    };
    expect(runAt(baseDir, [[modified(BUNDLE, bundlePatch(bothNoComments))]]).code).toBe(0);
    const bothOneComment = (lines: string[]) => {
      moveJs(lines);
      moveCss(lines);
      lines.splice(JS_AT, 0, JS_COMMENT);
    };
    expect(runAt(baseDir, [[modified(BUNDLE, bundlePatch(bothOneComment))]]).code).toBe(0);

    // The file with no patch from the API is read from git, as DEC-398 reads the ceilings file.
    const tree = plant(
      { [BUNDLE]: `${bundleLines.join("\n")}\n` },
      {
        [BUNDLE]: `${bundleLines.map((l, i) => (i === JS_AT ? "  js: 205," : l)).join("\n")}\n`,
      },
    );
    mkdirSync(join(tree.work, "scripts"), { recursive: true });
    writeFileSync(join(tree.work, BUNDLE), `${bundleLines.join("\n")}\n`);
    const patchless = runInGit([[noPatch(BUNDLE)]], tree);
    expect(patchless.code, patchless.out).toBe(0);
    expect(patchless.out).toContain(NONE_OUTSIDE);
  }, 60_000);

  it("CF-LVB-22 a second js line, a comment that disagrees or names both limits, a moved line and any other line of the block refuse", () => {
    const why = `${BUNDLE} — a changed line that is not the entry's or the stylesheet's limit line; DEC-425 (css) and DEC-468 (js) admit those two numbers and their DEC-296 comments only`;
    const refused = (what: string, change: (lines: string[]) => void, expected: string) => {
      const result = runAt(baseDir, [[modified(BUNDLE, bundlePatch(change))]]);
      expect(result.code, what).toBe(1);
      expect(result.out, what).toContain(expected);
      expect(result.out, what).toContain("1 change(s) outside what a Lovable branch may change");
    };

    refused(
      "a second js line",
      (l) => {
        moveJs(l);
        l.splice(JS_AT + 1, 0, "  js: 206,");
      },
      `${BUNDLE} — DEC-425 and DEC-468 admit a limit as one removed and one added \`js:\` line (1 removed, 2 added)`,
    );
    refused(
      "a js line removed with none added",
      (l) => l.splice(JS_AT, 1),
      `${BUNDLE} — DEC-425 and DEC-468 admit a limit as one removed and one added \`js:\` line (1 removed, 0 added)`,
    );
    refused(
      "a js comment whose numbers disagree with the js lines",
      (l) => {
        moveJs(l);
        l.splice(JS_AT, 0, JS_COMMENT.replace("203 → 205", "203 → 210"));
      },
      `${BUNDLE} — the comment says 203 → 210, was 203; the js lines say 203 → 205 (DEC-425, DEC-468)`,
    );
    refused(
      "a js comment whose was-value disagrees",
      (l) => {
        moveJs(l);
        l.splice(JS_AT, 0, JS_COMMENT.replace("was 203", "was 190"));
      },
      `${BUNDLE} — the comment says 203 → 205, was 190; the js lines say 203 → 205 (DEC-425, DEC-468)`,
    );
    refused(
      "a js comment with no js change",
      (l) => {
        moveCss(l);
        l.splice(JS_AT, 0, JS_COMMENT);
      },
      `${BUNDLE} — the comment says 203 → 205, was 203; the js lines say none → none (DEC-425, DEC-468)`,
    );
    refused(
      "a second js comment",
      (l) => {
        moveJs(l);
        l.splice(JS_AT, 0, JS_COMMENT, JS_COMMENT.replace("fixture G", "fixture H"));
      },
      `${BUNDLE} — a second comment line for one limit; DEC-425 and DEC-468 admit one DEC-296 comment for each limit`,
    );
    refused(
      "one comment naming both limits",
      (l) => {
        moveJs(l);
        l.splice(
          JS_AT,
          0,
          "  // DEC-296 (fixture I): JS local 201.9 KiB, CSS local 22.8 KiB; 203 → 205 = ceilingForLocal(201.9); was 203.",
        );
      },
      why,
    );
    refused(
      "a js comment below the limits",
      (l) => {
        moveJs(l);
        l.splice(CSS_AT + 2, 0, JS_COMMENT);
      },
      `${BUNDLE} — the comment is outside the block above the two limits`,
    );
    refused(
      "a js comment above the block",
      (l) => {
        moveJs(l);
        l.splice(0, 0, JS_COMMENT);
      },
      `${BUNDLE} — the comment is outside the block above the two limits`,
    );
    refused(
      "the js line moved",
      (l) => {
        l.splice(JS_AT, 1);
        l.splice(JS_AT + 1, 0, "  js: 205,");
      },
      "DEC-425, DEC-468",
    );
    refused("the js line in another form", (l) => (l[JS_AT] = "  js: 205, // loose"), why);
    refused("the js line with a quoted key", (l) => (l[JS_AT] = '  "js": 205,'), why);
    refused(
      "a js change beside a change to a line elsewhere",
      (l) => {
        moveJs(l);
        l.push("const MORE = true;");
      },
      why,
    );
    refused(
      "a js change beside a change to another line of the block",
      (l) => {
        moveJs(l);
        l[JS_AT - 2] = "  // DEC-231 (fixture): an older turn's cause, edited.";
      },
      why,
    );
    refused(
      "a js change beside the other line of the file that holds a js key",
      (l) => {
        moveJs(l);
        l[l.length - 1] = "const OTHER = { js: 9, css: 2 };";
      },
      why,
    );

    // A refused css change beside an admitted js change is still refused, whole.
    refused(
      "a css line with a second css line beside a js change",
      (l) => {
        moveJs(l);
        moveCss(l);
        l.splice(CSS_AT + 1, 0, "  css: 25,");
      },
      `${BUNDLE} — DEC-425 and DEC-468 admit a limit as one removed and one added \`css:\` line (1 removed, 2 added)`,
    );

    // A new, renamed or deleted file is not a changed limit, for a js patch as for a css one.
    for (const status of ["added", "renamed", "removed"]) {
      const result = runAt(baseDir, [[{ filename: BUNDLE, status, patch: bundlePatch(moveJs) }]]);
      expect(result.code, status).toBe(1);
      expect(result.out, status).toContain(
        `${BUNDLE} — ${status}; a Lovable branch may only move the stylesheet's or the entry's limit line of the existing file — DEC-425, DEC-468`,
      );
    }
  }, 60_000);
});

/**
 * DEC-432 (cursor-bundle-5) — THE RECORDS EXCEPTION. The body's one line names a list in the head;
 * each ledger path is admitted by its head content's sha256 against the list's line for it. The body
 * is the planted `gh`'s answer (a fake `gh` on PATH, as the step's token would read it); the head's
 * files come from a planted remote. INC-1201: every text here is the test's own.
 */
const RECORDS_LIST_PATH = "docs/governance/briefs/fixture-turn.records.sha256";
const LEDGERS: Record<string, string> = {
  "docs/_changelog.md": "# changelog\n- a planted line\n",
  "roadmap.md": "line 1\nline 2\nline 3\n[x] a planted tick\n",
  "docs/tracking/incidental-findings.md": "INC-9001 — a planted finding\n",
  "docs/governance/mechanisms.md": "| planted | row |\n",
};
const sha256 = (text: string | Buffer) => createHash("sha256").update(text).digest("hex");
const listOf = (files: Record<string, string>) =>
  `${Object.entries(files)
    .map(([path, body]) => `${sha256(body)}  ${path}`)
    .join("\n")}\n`;
const bodyLine = (path: string, sha: string) => `Records list: ${path} sha256 ${sha}`;
const FAKE_GH = `#!/usr/bin/env bash
if [ -n "\${FAKE_GH_FAIL:-}" ]; then exit 1; fi
if [ "$1" != "api" ] || [ "$2" != "repos/owner/name/pulls/7" ]; then echo "unexpected: $*" >&2; exit 1; fi
cat "$FAKE_GH_BODY"
`;
const ghBin = (() => {
  const dir = mkdtempSync(join(SCRATCH, "gh-"));
  writeFileSync(join(dir, "gh"), FAKE_GH, { mode: 0o755 });
  return dir;
})();
let bodies = 0;

/** The records plant: the base holds nothing of the ledgers; the head holds them and the list. */
function recordsRun(options: {
  head?: Record<string, string>;
  list?: string | null;
  body: (listSha: string) => string;
  entries?: string[];
  ghFails?: boolean;
  /** The API's patch for every entry (an allowlist's lines); the default is a one-line change. */
  patch?: string;
}) {
  const head: Side = { ...(options.head ?? LEDGERS) };
  const list = options.list === undefined ? listOf(options.head ?? LEDGERS) : options.list;
  if (list !== null) head[RECORDS_LIST_PATH] = list;
  const tree = plant({ "README.md": "base\n" }, head);
  const bodyFile = join(SCRATCH, `body-${(bodies += 1)}.txt`);
  writeFileSync(bodyFile, options.body(sha256(list ?? "")));
  const paths = options.entries ?? Object.keys(options.head ?? LEDGERS);
  return runInGit([paths.map((path) => modified(path, options.patch))], tree, {
    PATH: `${ghBin}:${process.env.PATH ?? ""}`,
    REPO: "owner/name",
    PR_NUMBER: "7",
    FAKE_GH_BODY: bodyFile,
    ...(options.ghFails ? { FAKE_GH_FAIL: "1" } : {}),
  });
}
const OLD = (path: string, rule: string) => `${path} — modified: ${path} — ${rule}`;
const LEDGER_RULES: Record<string, string> = {
  "docs/_changelog.md": "a ledger (DEC-386)",
  "roadmap.md": "a ledger (DEC-386)",
  "docs/tracking/incidental-findings.md":
    "docs/tracking/** — a ledger (DEC-386; the one exception: a deletion's line, DEC-390)",
  "docs/governance/mechanisms.md": "a ledger (DEC-386)",
};
const oldRefusal = (path: string) => {
  const rule = LEDGER_RULES[path] ?? "";
  return rule.startsWith("docs/tracking/") ? `${path} — modified: ${rule}` : OLD(path, rule);
};

describe("the records exception (DEC-432)", () => {
  it("CF-LVB-19 every ledger path equal to the list's line passes; the file beside it keeps its own verdict", () => {
    const passes = recordsRun({
      body: (sha) => `Records turn.\n\n${bodyLine(RECORDS_LIST_PATH, sha)}\n`,
    });
    expect(passes.code, passes.out).toBe(0);
    expect(passes.out).toContain(
      "lovable-branch-guard: 4 file(s), none outside what a Lovable branch may change (DEC-394).",
    );
    // A CRLF body reads the same; the line may stand anywhere in it.
    const crlf = recordsRun({
      body: (sha) => `first\r\n${bodyLine(RECORDS_LIST_PATH, sha)}\r\nlast\r\n`,
    });
    expect(crlf.code, crlf.out).toBe(0);
    // Beside a path no list can admit: its refusal stands, even with a correct line for it.
    const beside = {
      ...LEDGERS,
      "supabase/config.toml": "planted = true\n",
      "package.json": "{}\n",
    };
    const refused = recordsRun({
      head: beside,
      body: (sha) => bodyLine(RECORDS_LIST_PATH, sha),
    });
    expect(refused.code).toBe(1);
    expect(refused.out).toContain("2 change(s) outside what a Lovable branch may change (DEC-394)");
    expect(refused.out).toContain(
      "supabase/config.toml — modified: supabase/** — the database (DEC-386)",
    );
    expect(refused.out).toContain("package.json — modified: package.json — dependencies (DEC-386)");
    for (const path of Object.keys(LEDGERS)) expect(refused.out).not.toContain(`${path} —`);
  }, 60_000);

  it("CF-LVB-20 one byte off, a list whose hash differs, a path with no line, no body line, a bad path, a deleted file and an unreadable list or body each leave the ledger refused", () => {
    const stated = (sha: string) => bodyLine(RECORDS_LIST_PATH, sha);
    const refuses = (
      what: string,
      result: { code: number | null; out: string },
      paths: string[],
      why?: string,
    ) => {
      expect(result.code, `${what}\n${result.out}`).toBe(1);
      expect(result.out, what).toContain(
        `${paths.length} change(s) outside what a Lovable branch may change (DEC-394)`,
      );
      for (const path of paths) expect(result.out, what).toContain(oldRefusal(path));
      if (why !== undefined) expect(result.out, what).toContain(`does not admit it: ${why}`);
    };
    const all = Object.keys(LEDGERS);

    // One byte off: the head's content differs from the list's line for it.
    const bytes = recordsRun({
      head: { ...LEDGERS, "roadmap.md": `${LEDGERS["roadmap.md"] ?? ""} ` },
      list: listOf(LEDGERS),
      body: stated,
    });
    refuses(
      "one byte off",
      bytes,
      ["roadmap.md"],
      "its head content is not the list's line for it",
    );

    // A list whose sha256 differs from the body's.
    const forged = recordsRun({ body: () => stated("0".repeat(64)) });
    refuses(
      "a list that differs from the body's",
      forged,
      all,
      `the list ${RECORDS_LIST_PATH} does not hash to the body's sha256`,
    );
    const swapped = recordsRun({
      list: listOf({ ...LEDGERS, "roadmap.md": "something else\n" }),
      body: () => stated(sha256(listOf(LEDGERS))),
    });
    refuses("a list swapped after the body's line", swapped, all);

    // A ledger path the list holds no line for; a path it names twice.
    const missing = recordsRun({
      list: listOf({ "docs/_changelog.md": LEDGERS["docs/_changelog.md"] ?? "" }),
      body: stated,
    });
    refuses(
      "a path with no line",
      missing,
      all.filter((path) => path !== "docs/_changelog.md"),
      "the list holds 0 lines for it, not one",
    );
    const twice = `${listOf(LEDGERS)}${sha256(LEDGERS["roadmap.md"] ?? "")}  roadmap.md\n`;
    refuses(
      "a path with two lines",
      recordsRun({ list: twice, body: stated }),
      ["roadmap.md"],
      "the list holds 2 lines for it, not one",
    );

    // No body line: the old refusals, with nothing said of a list.
    for (const body of [
      "",
      "no list here\n",
      `${stated("0".repeat(63))}\n`,
      ` ${stated("0".repeat(64))}\n`,
      `${stated("0".repeat(64))} \n`,
      `records list: ${RECORDS_LIST_PATH} sha256 ${"0".repeat(64)}\n`,
    ]) {
      const none = recordsRun({ body: () => body });
      refuses(`no body line: ${JSON.stringify(body)}`, none, all);
      expect(none.out).not.toContain("DEC-432");
    }

    // A body path with `..`, a space, another folder or another suffix never matches the one pattern.
    for (const path of [
      "docs/governance/briefs/../fixture-turn.records.sha256",
      "docs/governance/briefs/fixture turn.records.sha256",
      "docs/governance/briefs/fixture-turn.records.sha256 ",
      "docs/governance/fixture-turn.records.sha256",
      "docs/governance/briefs/Fixture.records.sha256",
      "docs/governance/briefs/fixture-turn.records.txt",
      "docs/governance/briefs/a/b.records.sha256",
    ]) {
      const bad = recordsRun({ body: (sha) => `${bodyLine(path, sha)}\n` });
      refuses(`a body path ${JSON.stringify(path)}`, bad, all);
    }

    // Two lines in the body: ambiguity is a refusal.
    refuses(
      "two body lines",
      recordsRun({ body: (sha) => `${stated(sha)}\n${stated("1".repeat(64))}\n` }),
      all,
      "the body states more than one records list",
    );

    // An unreadable list, an unreadable body, a malformed list line.
    refuses(
      "no list in the head",
      recordsRun({ list: null, body: stated }),
      all,
      `the list ${RECORDS_LIST_PATH} cannot be read from the head`,
    );
    refuses(
      "an unreadable body",
      recordsRun({ body: stated, ghFails: true }),
      all,
      "the pull request's body could not be read",
    );
    refuses(
      "a malformed list line",
      recordsRun({ list: `${listOf(LEDGERS)}not a line\n`, body: (sha) => stated(sha) }),
      all,
      `the list ${RECORDS_LIST_PATH} holds a line that is not '<sha256>  <path>'`,
    );
    refuses(
      "a one-space separator",
      recordsRun({ list: `${sha256("x")} roadmap.md\n`, body: (sha) => stated(sha) }),
      all,
    );

    // A deleted ledger file has no content to prove, whatever the list says.
    const tree = plant(
      { "README.md": "base\n" },
      { ...LEDGERS, [RECORDS_LIST_PATH]: listOf(LEDGERS) },
    );
    const bodyFile = join(SCRATCH, `body-${(bodies += 1)}.txt`);
    writeFileSync(bodyFile, `${stated(sha256(listOf(LEDGERS)))}\n`);
    const gone = runInGit([[{ filename: "roadmap.md", status: "removed" }]], tree, {
      PATH: `${ghBin}:${process.env.PATH ?? ""}`,
      REPO: "owner/name",
      PR_NUMBER: "7",
      FAKE_GH_BODY: bodyFile,
    });
    expect(gone.code, gone.out).toBe(1);
    expect(gone.out).toContain("a deleted ledger file has no content to prove");

    // The exception reads the pull request only for a ledger path: a screen file asks for nothing.
    const screen = runInGit([[modified("src/routes/index.tsx")]], tree, {
      PATH: `${ghBin}:${process.env.PATH ?? ""}`,
      REPO: "owner/name",
      PR_NUMBER: "7",
      FAKE_GH_BODY: join(SCRATCH, "absent.txt"),
      FAKE_GH_FAIL: "1",
    });
    expect(screen.code, screen.out).toBe(0);
  }, 120_000);

  it("CF-LVB-23 pull request #119's patch of the ceilings file — two new route lines, an empty line beside each — passes (INC-1332)", () => {
    // Captured, not written: `git diff --unified=0` of the pull request's base (32f68bb96) and head
    // (ba6c227b5) for scripts/route-budgets.mjs, the hunks only, as the script's own patch_from_git
    // reads them. The files API answered `patch: null` for this file, so run 46045246553's guard read
    // the same hunks from git and refused the two added empty lines.
    const patch = readFileSync(
      "scripts/fixtures/lovable-branch-guard-pr-119-route-budgets.patch",
      "utf8",
    );
    const added = patch.split("\n").filter((line) => line === "+");
    expect(added, "the capture holds the two added empty lines").toHaveLength(2);
    const result = run([[modified("scripts/route-budgets.mjs", patch)]]);
    expect(result.code, result.out).toBe(0);
    expect(result.out).toContain("1 file(s), none outside what a Lovable branch may change");
  });

  it("CF-LVB-24 an empty line passes only beside a new or removed route line, one for each: a lone empty line, two for one route and a removed empty line with no removed route refuse (INC-1332)", () => {
    const path = "scripts/route-budgets.mjs";
    const route = (key: string, ceiling = 268) =>
      `  "${key}": { ceiling: ${ceiling}, public: false }, // DEC-296 (fixture turn): local 266.6 KiB; ${ceiling}.`;
    const refusal = `${path} — a changed line that is not a ceiling line; DEC-390 allows ceiling lines only`;
    const verdict = (patch: string) => run([[modified(path, patch)]]);
    const refused = (what: string, patch: string) => {
      const result = verdict(patch);
      expect(result.code, `${what}\n${result.out}`).toBe(1);
      expect(result.out, what).toContain(refusal);
      expect(result.out, what).toContain("INC-1332");
    };

    // The new route and its one empty line, in either order.
    expect(verdict(`@@ -9 +9,2 @@\n+${route("/fixture-new")}\n+`).code).toBe(0);
    expect(verdict(`@@ -9 +9,2 @@\n+\n+${route("/fixture-new")}`).code).toBe(0);
    // Two new routes with two empty lines; a changed line (removed and added, one key) beside a new route.
    expect(
      verdict(`@@ -9 +9,4 @@\n+${route("/fixture-a")}\n+\n+${route("/fixture-b")}\n+`).code,
    ).toBe(0);
    expect(
      verdict(
        `@@ -9 +9,3 @@\n-${route("/fixture-page", 270)}\n+${route("/fixture-page", 271)}\n+${route("/fixture-new")}\n+`,
      ).code,
    ).toBe(0);
    // A removed route with its removed empty line.
    expect(verdict(`@@ -9,2 +9 @@\n-${route("/fixture-gone")}\n-`).code).toBe(0);

    refused("a lone added empty line", "@@ -9 +9,2 @@\n+\n ".concat(route("/fixture-page")));
    refused(
      "an added empty line beside changed lines only",
      `@@ -9 +9,2 @@\n-${route("/fixture-page", 270)}\n+${route("/fixture-page", 271)}\n+`,
    );
    refused("two empty lines for one new route", `@@ -9 +9,3 @@\n+${route("/fixture-new")}\n+\n+`);
    refused("a lone removed empty line", `@@ -9,2 +9 @@\n-\n ${route("/fixture-page")}`);
    refused(
      "two removed empty lines for one removed route",
      `@@ -9,3 +9 @@\n-${route("/fixture-gone")}\n-\n-`,
    );
    refused(
      "a removed empty line beside a changed line",
      `@@ -9,2 +9 @@\n-${route("/fixture-page", 270)}\n-\n+${route("/fixture-page", 271)}`,
    );
    // The new route's empty line does not excuse another kind of line.
    const other = verdict(
      `@@ -9 +9,3 @@\n+${route("/fixture-new")}\n+\n+export const LOOSE = true;`,
    );
    expect(other.code).toBe(1);
    expect(other.out).toContain(refusal);
    // A key is data, never a pattern: a key with pattern characters counts as itself.
    expect(verdict(`@@ -9 +9,2 @@\n+${route("/fixture-$[a]*")}\n+`).code).toBe(0);
    refused(
      "a pattern-shaped key does not match a different removed key",
      `@@ -9 +9,3 @@\n-${route("/fixture-.*")}\n+${route("/fixture-ab")}\n+\n+`,
    );
    // The other exception files keep their reading: an empty added line in the deletions ledger
    // is an added line, as before, and an allowlist still takes removed lines only.
    expect(
      run([[modified("docs/tracking/intentional-deletions.txt", "@@ -9 +9,2 @@\n+src/a.tsx\n+")]])
        .code,
    ).toBe(0);
    const allowlistEmpty = run([
      [modified("scripts/conformance/forms-allowlist.txt", "@@ -9,2 +9 @@\n-\n+")],
    ]);
    expect(allowlistEmpty.code, allowlistEmpty.out).toBe(1);
  });
});

/**
 * DEC-515 (c), INC-1479 — THE RECORDS EXCEPTION FOR THE ALLOWLISTS. An allowlist the stated list
 * names is admitted when its head content hashes to the list's line for it, so a changed or an added
 * line passes; a deleted or a renamed one, and every path that is not an allowlist, keeps its own
 * rule; with no records line DEC-396 stands exactly (removed lines only). Built on `recordsRun`, the
 * head holding the allowlist. INC-1201: every text here is the test's own.
 */
const CHANGED_B = GONE_B.replace("(", "(9");
const CHANGED = `@@ -14 +14 @@\n-${GONE_B}\n+${CHANGED_B}`;
const CHANGED_TEXT = `${KEPT_A}\n${CHANGED_B}\n${KEPT_D}\n`;
const ADDED = `@@ -14,2 +14,3 @@\n ${KEPT_A}\n+${GONE_B}\n ${KEPT_D}`;
const ADDED_TEXT = `${KEPT_A}\n${GONE_B}\n${KEPT_D}\n`;
const SECOND_ALLOWLIST = "scripts/conformance/second-allowlist.txt";
const stated = (sha: string) => `Records turn.\n\n${bodyLine(RECORDS_LIST_PATH, sha)}\n`;
const NOT_ADMITTED = (why: string) => `; the records list (DEC-432) does not admit it: ${why}`;
const ALL_PASS = (count: number) =>
  `lovable-branch-guard: ${count} file(s), none outside what a Lovable branch may change (DEC-394).`;

/** A pull request whose files are `entries` (any status) over a head holding `head` and the list. */
function entriesRun(entries: Entry[], head: Record<string, string>, list: string) {
  const tree = plant({ "README.md": "base\n" }, { ...head, [RECORDS_LIST_PATH]: list });
  const bodyFile = join(SCRATCH, `body-${(bodies += 1)}.txt`);
  writeFileSync(bodyFile, stated(sha256(list)));
  return runInGit([entries], tree, {
    PATH: `${ghBin}:${process.env.PATH ?? ""}`,
    REPO: "owner/name",
    PR_NUMBER: "7",
    FAKE_GH_BODY: bodyFile,
  });
}

describe("the records exception admits an allowlist the list proves (DEC-515 (c), INC-1479)", () => {
  it("CF-LVB-27 a changed line in an allowlist the records list names passes, beside the ledgers it names", () => {
    const alone = recordsRun({
      head: { [FORMS_ALLOWLIST]: CHANGED_TEXT },
      patch: CHANGED,
      body: stated,
    });
    expect(alone.code, alone.out).toBe(0);
    expect(alone.out).toContain(ALL_PASS(1));
    const beside = recordsRun({
      head: { ...LEDGERS, [FORMS_ALLOWLIST]: CHANGED_TEXT },
      patch: CHANGED,
      body: stated,
    });
    expect(beside.code, beside.out).toBe(0);
    expect(beside.out).toContain(ALL_PASS(5));
  }, 120_000);

  it("CF-LVB-28 an added line in an allowlist the records list names passes, and so does a new allowlist file it names", () => {
    const added = recordsRun({
      head: { [FORMS_ALLOWLIST]: ADDED_TEXT },
      patch: ADDED,
      body: stated,
    });
    expect(added.code, added.out).toBe(0);
    expect(added.out).toContain(ALL_PASS(1));
    // A new file is made of added lines: the list that names it proves its whole text.
    const created = entriesRun(
      [
        {
          filename: SECOND_ALLOWLIST,
          status: "added",
          patch: `@@ -0,0 +1,3 @@\n+${KEPT_A}\n+${GONE_B}\n+${KEPT_D}`,
        },
      ],
      { [SECOND_ALLOWLIST]: ADDED_TEXT },
      listOf({ [SECOND_ALLOWLIST]: ADDED_TEXT }),
    );
    expect(created.code, created.out).toBe(0);
    expect(created.out).toContain(ALL_PASS(1));
  }, 120_000);

  it("CF-LVB-29 an allowlist whose head content is one byte off the list's line refuses with DEC-396's words and the list's", () => {
    const result = recordsRun({
      head: { [FORMS_ALLOWLIST]: `${ADDED_TEXT} ` },
      list: listOf({ [FORMS_ALLOWLIST]: ADDED_TEXT }),
      patch: ADDED,
      body: stated,
    });
    expect(result.code, result.out).toBe(1);
    expect(result.out).toContain("1 change(s) outside what a Lovable branch may change (DEC-394)");
    expect(result.out).toContain(
      `${NOT_REMOVAL(FORMS_ALLOWLIST)}${NOT_ADMITTED("its head content is not the list's line for it")}`,
    );
  }, 120_000);

  it("CF-LVB-30 an allowlist the stated list does not name refuses with both; an unreadable body names its reason", () => {
    const unnamed = recordsRun({
      head: { ...LEDGERS, [FORMS_ALLOWLIST]: ADDED_TEXT },
      list: listOf(LEDGERS),
      patch: ADDED,
      body: stated,
    });
    expect(unnamed.code, unnamed.out).toBe(1);
    expect(unnamed.out).toContain("1 change(s) outside what a Lovable branch may change (DEC-394)");
    expect(unnamed.out).toContain(
      `${NOT_REMOVAL(FORMS_ALLOWLIST)}${NOT_ADMITTED("the list holds 0 lines for it, not one")}`,
    );
    for (const path of Object.keys(LEDGERS)) expect(unnamed.out).not.toContain(`${path} —`);
    // A list that was stated and cannot be had leaves DEC-396's refusal standing, the reason named.
    const unreadable = recordsRun({
      head: { [FORMS_ALLOWLIST]: ADDED_TEXT },
      patch: ADDED,
      body: stated,
      ghFails: true,
    });
    expect(unreadable.code, unreadable.out).toBe(1);
    expect(unreadable.out).toContain(
      `${NOT_REMOVAL(FORMS_ALLOWLIST)}${NOT_ADMITTED("the pull request's body could not be read")}`,
    );
  }, 120_000);

  it("CF-LVB-31 with no records line an added allowlist line refuses with DEC-396's words alone, as before", () => {
    for (const body of ["", "no list here\n"]) {
      const result = recordsRun({
        head: { [FORMS_ALLOWLIST]: ADDED_TEXT },
        patch: ADDED,
        body: () => body,
      });
      expect(result.code, `${JSON.stringify(body)}\n${result.out}`).toBe(1);
      expect(result.out).toContain(NOT_REMOVAL(FORMS_ALLOWLIST));
      expect(result.out).not.toContain("the records list");
      expect(result.out).not.toContain("DEC-432");
    }
    // No pull request to read at all: the same verdict.
    const bare = run([[modified(FORMS_ALLOWLIST, ADDED)]]);
    expect(bare.code, bare.out).toBe(1);
    expect(bare.out).toContain(NOT_REMOVAL(FORMS_ALLOWLIST));
    expect(bare.out).not.toContain("DEC-432");
  }, 120_000);

  it("CF-LVB-32 a deleted allowlist refuses even when listed, and so does a renamed one", () => {
    const list = listOf({ [FORMS_ALLOWLIST]: ADDED_TEXT, [SECOND_ALLOWLIST]: ADDED_TEXT });
    const gone = entriesRun(
      [
        {
          filename: FORMS_ALLOWLIST,
          status: "removed",
          patch: `@@ -1,3 +0,0 @@\n-${KEPT_A}\n-${GONE_B}\n-${KEPT_D}`,
        },
      ],
      {},
      list,
    );
    expect(gone.code, gone.out).toBe(1);
    expect(gone.out).toContain(
      `${FORMS_ALLOWLIST} — removed; a Lovable branch may only remove lines of an existing allowlist — DEC-396; a new, renamed or deleted allowlist is refused${NOT_ADMITTED("a deleted allowlist has no content to prove")}`,
    );
    // Renamed: the list is not asked, and the old path is read under the scripts/** rule as before.
    const renamed = entriesRun(
      [
        {
          filename: SECOND_ALLOWLIST,
          previous_filename: FORMS_ALLOWLIST,
          status: "renamed",
          patch: ADDED,
        },
      ],
      { [SECOND_ALLOWLIST]: ADDED_TEXT },
      list,
    );
    expect(renamed.code, renamed.out).toBe(1);
    expect(renamed.out).toContain("2 change(s) outside what a Lovable branch may change (DEC-394)");
    expect(renamed.out).toContain(
      `${SECOND_ALLOWLIST} — renamed; a Lovable branch may only remove lines of an existing allowlist — DEC-396; a new, renamed or deleted allowlist is refused`,
    );
    expect(renamed.out).toContain(
      `${FORMS_ALLOWLIST} — renamed to ${SECOND_ALLOWLIST}: scripts/** — the guards and tools (DEC-386;`,
    );
    expect(renamed.out).not.toContain("does not admit it");
  }, 120_000);

  it("CF-LVB-33 a path under scripts/ that is not an allowlist is refused by its own rule even when the list names it", () => {
    for (const path of [
      "scripts/doors/manifest.txt",
      "scripts/conformance/nested/x-allowlist.txt",
      "scripts/forms-allowlist.txt",
    ]) {
      const result = recordsRun({
        head: { [path]: "a planted text\n" },
        patch: ADDED,
        body: stated,
      });
      expect(result.code, `${path}\n${result.out}`).toBe(1);
      expect(result.out, path).toContain(
        `${path} — modified: scripts/** — the guards and tools (DEC-386;`,
      );
      expect(result.out, path).not.toContain("DEC-432");
    }
  }, 120_000);

  it("CF-LVB-34 removed lines only, with no records line, still pass (DEC-396 unchanged)", () => {
    const bare = run([[modified(FORMS_ALLOWLIST, REMOVED_ONLY)]]);
    expect(bare.code, bare.out).toBe(0);
    expect(bare.out).toContain(ALL_PASS(1));
    const noLine = recordsRun({
      head: { [FORMS_ALLOWLIST]: ADDED_TEXT },
      patch: REMOVED_ONLY,
      body: () => "no list here\n",
    });
    expect(noLine.code, noLine.out).toBe(0);
    expect(noLine.out).toContain(ALL_PASS(1));
    // A removal needs no list, so a stated list that cannot be had changes nothing for it.
    const unreadable = recordsRun({
      head: { [FORMS_ALLOWLIST]: ADDED_TEXT },
      patch: REMOVED_ONLY,
      body: stated,
      ghFails: true,
    });
    expect(unreadable.code, unreadable.out).toBe(0);
    expect(unreadable.out).toContain(ALL_PASS(1));
  }, 120_000);
});

/**
 * cursor-stage2-b12 (A2) — the entry's closure of the ceilings file (the DEC-390 reading). Each case
 * runs in a scratch directory that holds a fixture of scripts/route-budgets.mjs in its form
 * (INC-1201: never the live file, which a lane that adds a chunk rewrites), and every patch is
 * `git diff`'s own output over two fixture texts, with the API's three lines of context and with none
 * (git's own, for a file the API carries no patch for).
 */
const CLOSURE_FILE = "scripts/route-budgets.mjs";
const closureLines = [
  "/** A fixture of the ceilings file in its form. */",
  "export const ROUTE_BUDGETS_KIB = {",
  CEILING_LINE,
  "};",
  "",
  "export const ENTRY_CLOSURE = {",
  '  "bundle-mjs": ["a fixture reason that is a whole entry"],',
  "  chunkTwo: [",
  '    "the first reason",',
  '    "the second reason",',
  "  ],",
  '  "chunk-three": ["the only reason"],',
  "};",
  "",
  "export const AFTER = { ceiling: 1 };",
];
const OPEN_AT = closureLines.indexOf("export const ENTRY_CLOSURE = {");
const CLOSE_AT = closureLines.indexOf("};", OPEN_AT);
const SECOND_AT = closureLines.indexOf('    "the second reason",');
const TWO_AT = closureLines.indexOf("  chunkTwo: [");
const THREE_AT = closureLines.indexOf('  "chunk-three": ["the only reason"],');

const closureDir = (() => {
  const dir = mkdtempSync(join(SCRATCH, "closure-"));
  mkdirSync(join(dir, "scripts"), { recursive: true });
  writeFileSync(join(dir, CLOSURE_FILE), `${closureLines.join("\n")}\n`);
  return dir;
})();

const closureRun = (patch: string, dir = closureDir) =>
  runAt(dir, [[modified(CLOSURE_FILE, patch)]]);
const closurePatch = (change: (lines: string[]) => void, context = 3) =>
  patchOf(closureLines, change, context);

const NOT_A_CEILING = `${CLOSURE_FILE} — a changed line that is not a ceiling line; DEC-390 allows ceiling lines only`;
const NOT_A_SHAPE = `${CLOSURE_FILE} — a changed line inside the entry's closure that is not a chunk's key line, a one-line entry, a reason or an entry's close; DEC-390 (the entry's closure) admits those four shapes only`;
const NOT_THE_BASE = `${CLOSURE_FILE} — a change inside the entry's closure whose patch does not agree with the base's file at line`;

describe("the entry's closure of the ceilings file (DEC-390, cursor-stage2-b12 A2)", () => {
  it("CF-LVB-35 an added or removed line of an entry in the block passes, by the API's patch and by git's", () => {
    const admitted: [string, (lines: string[]) => void][] = [
      [
        "a one-line entry before the closing line",
        (l) => l.splice(CLOSE_AT, 0, '  "new-chunk": ["why it is in the entry"],'),
      ],
      [
        "a many-line entry before the closing line",
        (l) => l.splice(CLOSE_AT, 0, "  newChunk: [", '    "first",', '    "second",', "  ],"),
      ],
      [
        "an entry as the block's first line",
        (l) => l.splice(OPEN_AT + 1, 0, '  "first-chunk": ["why"],'),
      ],
      ["a reason added to an entry", (l) => l.splice(SECOND_AT + 1, 0, '    "a third reason",')],
      ["a reason reworded", (l) => (l[SECOND_AT] = '    "the second reason, reworded",')],
      ["a one-line entry removed", (l) => l.splice(THREE_AT, 1)],
      ["a many-line entry removed", (l) => l.splice(TWO_AT, 4)],
      [
        "the last entry replaced by a many-line one",
        (l) => l.splice(THREE_AT, 1, "  replaced: [", '    "why",', "  ],"),
      ],
      [
        "an entry added and a ceiling line moved in one patch",
        (l) => {
          l[2] = CEILING.grown;
          l.splice(CLOSE_AT, 0, '  "new-chunk": ["why"],');
        },
      ],
    ];
    for (const [what, change] of admitted) {
      for (const context of [3, 0]) {
        const result = closureRun(closurePatch(change, context));
        expect(result.code, `${what} u${context}\n${result.out}`).toBe(0);
        expect(result.out, what).toContain(NONE_OUTSIDE);
      }
    }

    // The file with no patch from the API is read from git, the base's own file beside it.
    const head = [...closureLines];
    head.splice(CLOSE_AT, 0, '  "new-chunk": ["why it is in the entry"],');
    const tree = plant(
      { [CLOSURE_FILE]: `${closureLines.join("\n")}\n` },
      { [CLOSURE_FILE]: `${head.join("\n")}\n` },
    );
    mkdirSync(join(tree.work, "scripts"), { recursive: true });
    writeFileSync(join(tree.work, CLOSURE_FILE), `${closureLines.join("\n")}\n`);
    const patchless = runInGit([[noPatch(CLOSURE_FILE)]], tree);
    expect(patchless.code, patchless.out).toBe(0);
    expect(patchless.out).toContain(NONE_OUTSIDE);
  }, 120_000);

  it("CF-LVB-36 a line of another shape in the block, the same shape outside it, a changed bound, another line, and a patch of another base refuse", () => {
    const refusedInside: [string, string][] = [
      ["code", "  evil(),"],
      ["a comment line", "  // a note"],
      ["a trailing comment", '  "x": ["why"], // loose'],
      ["an escaped quote", '    "a \\" b",'],
      ["a template", "  x: [`why`],"],
      ["a computed key", '  [evil()]: ["why"],'],
      ["an empty line", ""],
    ];
    for (const [what, text] of refusedInside) {
      for (const context of [3, 0]) {
        const result = closureRun(closurePatch((l) => l.splice(CLOSE_AT, 0, text), context));
        expect(result.code, `${what} u${context}\n${result.out}`).toBe(1);
        expect(result.out, what).toContain(NOT_A_SHAPE);
        expect(result.out, what).toContain("1 change(s) outside what a Lovable branch may change");
      }
    }

    const refusedOutside: [string, (lines: string[]) => void][] = [
      ["an entry after the closing line", (l) => l.splice(CLOSE_AT + 1, 0, '  "x": ["why"],')],
      ["an entry before the opening line", (l) => l.splice(OPEN_AT, 0, '  "x": ["why"],')],
      ["an entry in the page block", (l) => l.splice(2, 0, '  "x": ["why"],')],
      ["a reason in the page block", (l) => l.splice(2, 0, '    "why",')],
      ["the opening line removed", (l) => l.splice(OPEN_AT, 1)],
      ["the closing line removed", (l) => l.splice(CLOSE_AT, 1)],
      ["the closing line changed", (l) => (l[CLOSE_AT] = "};evil();")],
      ["a line after the block", (l) => (l[l.length - 1] = "export const AFTER = { ceiling: 2 };")],
      ["a line appended", (l) => l.push("const MORE = true;")],
    ];
    for (const [what, change] of refusedOutside) {
      for (const context of [3, 0]) {
        const result = closureRun(closurePatch(change, context));
        expect(result.code, `${what} u${context}\n${result.out}`).toBe(1);
        expect(result.out, what).toContain(NOT_A_CEILING);
      }
    }
    // The opening line rewritten: its replacement lands after the opening line, inside the block
    // by the base's own place, and is refused for its shape.
    const reopened = closureRun(
      closurePatch((l) => (l[OPEN_AT] = "export const ENTRY_CLOSURE = { extra: 1,")),
    );
    expect(reopened.code, reopened.out).toBe(1);
    expect(reopened.out).toContain(NOT_A_SHAPE);

    // A patch built on a base one line shorter at the top: its lines of the block fall inside the
    // real block's bounds, but its lines around them are not the base's.
    const shorter = closureLines.slice(1);
    const onAnotherBase = patchOf(shorter, (l) =>
      l.splice(CLOSE_AT - 1, 0, '  "new-chunk": ["why"],'),
    );
    const other = closureRun(onAnotherBase);
    expect(other.code, other.out).toBe(1);
    expect(other.out).toContain(NOT_THE_BASE);

    // A base that holds no such block judges the file as before: an entry-shaped line is no ceiling.
    const noBlock = closureLines.filter((_, i) => i < OPEN_AT || i > CLOSE_AT);
    const noBlockDir = mkdtempSync(join(SCRATCH, "closure-none-"));
    mkdirSync(join(noBlockDir, "scripts"), { recursive: true });
    writeFileSync(join(noBlockDir, CLOSURE_FILE), `${noBlock.join("\n")}\n`);
    const none = closureRun(
      patchOf(noBlock, (l) => l.push('  "x": ["why"],')),
      noBlockDir,
    );
    expect(none.code, none.out).toBe(1);
    expect(none.out).toContain(NOT_A_CEILING);

    // The patchless path (git's own text) refuses a line of another shape too.
    const head = [...closureLines];
    head.splice(CLOSE_AT, 0, "  evil(),");
    const tree = plant(
      { [CLOSURE_FILE]: `${closureLines.join("\n")}\n` },
      { [CLOSURE_FILE]: `${head.join("\n")}\n` },
    );
    mkdirSync(join(tree.work, "scripts"), { recursive: true });
    writeFileSync(join(tree.work, CLOSURE_FILE), `${closureLines.join("\n")}\n`);
    const viaGit = runInGit([[noPatch(CLOSURE_FILE)]], tree);
    expect(viaGit.code, viaGit.out).toBe(1);
    expect(viaGit.out).toContain(NOT_A_SHAPE);
  }, 120_000);
});

/**
 * DEC-637 (cursor-stage2-s2s) — a plain server module under src/server/ passes. Every case plants a
 * base checkout (a scratch directory holding the base's files: the guard runs in the base, DEC-413)
 * and the API's patch for the change; the patchless cases plant a remote as CF-LVB-13 does.
 */
const SERVER_RULE = "src/server/** — server code (DEC-386)";
const PLAIN = [
  "export const a = 1;",
  "export const b = 2;",
  "export function sum(x: number) {",
  "  return x + a + b;",
  "}",
];
const asText = (lines: string[]) => `${lines.join("\n")}\n`;
const addedPatch = (lines: string[]) =>
  `@@ -0,0 +1,${lines.length} @@\n${lines.map((line) => `+${line}`).join("\n")}`;
const removedPatch = (lines: string[]) =>
  `@@ -1,${lines.length} +0,0 @@\n${lines.map((line) => `-${line}`).join("\n")}`;

/** A scratch directory standing for the base checkout, holding `files`. */
function baseWith(files: Record<string, string>): string {
  const dir = mkdtempSync(join(SCRATCH, "server-base-"));
  for (const [path, body] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), body);
  }
  return dir;
}

/** The refusal's own words for a closed file. */
const closedBy = (path: string, status: string, why: string) =>
  `${path} — ${status}: ${SERVER_RULE}; DEC-637 keeps it closed: ${why}`;

/** A plain file at the base with `line` inserted as its third line: the API's patch and the new line's number. */
const withLine = (line: string) => patchOf(PLAIN, (lines) => lines.splice(2, 0, line));

describe("a plain server module passes the Lovable branch guard (DEC-637)", () => {
  it("CF-LVB-37 a plain server module's change passes — modified, added, removed, nested", () => {
    const dir = baseWith({
      "src/server/plain.ts": asText(PLAIN),
      "src/server/nested/deep.ts": asText(PLAIN),
      "src/server/gone.ts": asText(PLAIN),
    });
    const edit = patchOf(PLAIN, (lines) => {
      lines[1] = "export const b = 3;";
    });
    const result = runAt(dir, [
      [
        modified("src/server/plain.ts", edit),
        modified("src/server/nested/deep.ts", edit),
        { filename: "src/server/fresh.ts", status: "added", patch: addedPatch(PLAIN) },
        { filename: "src/server/gone.ts", status: "removed", patch: removedPatch(PLAIN) },
      ],
    ]);
    expect(result.code, result.out).toBe(0);
    expect(result.out).toContain("4 file(s), none outside what a Lovable branch may change");
  });

  it("CF-LVB-38 an added line holding any closed pattern refuses with the rule and the line; a line beside it passes", () => {
    const dir = baseWith({ "src/server/plain.ts": asText(PLAIN) });
    const mechanisms = [
      "route",
      "door",
      "request-scope",
      "security-headers",
      "upstream",
      "stand-in",
      "ai/gateway",
      "media/storage",
    ];
    const table: [string, string][] = [
      ['import { createClient } from "@supabase/supabase-js";', "an import of @supabase/"],
      ["import { x } from '@/server/supabase/user-client';", "an import of @/server/supabase"],
      ['import { x } from "@/server/supabase";', "an import of @/server/supabase"],
      ["const key = process.env.KEY;", "process.env"],
      ["const key = process?.env.KEY;", "process.env"],
      ["const mode = import.meta.env.MODE;", "import.meta.env"],
      ["const r = await fetch(url);", "fetch("],
      ["const r = await fetch (url);", "fetch("],
      ["const r = getRequest();", "getRequest"],
      ["setCookie(name, value);", "setCookie"],
      ["export const f = createServerFn();", "createServerFn"],
      ["const client = supabaseAdmin;", "supabaseAdmin"],
      ["const verdict = await aiCall(task);", "aiCall("],
      ['import { x } from "@/server/ai/providers/gemini";', "an import of a server mechanism"],
      ...mechanisms.map((name): [string, string] => [
        `import { x } from "@/server/${name}";`,
        "an import of a server mechanism",
      ]),
      ['import { x } from "./upstream";', "an import of a server mechanism"],
      ['import { x } from "../door";', "an import of a server mechanism"],
      ['import { x } from "./providers/gemini";', "an import of a server mechanism"],
      ['import { x } from "../supabase/user-client";', "an import of a server mechanism"],
      ['const m = await import("@supabase/supabase-js");', "an import of @supabase/"],
      ['const x = require("@supabase/supabase-js");', "an import of @supabase/"],
    ];
    for (const [line, rule] of table) {
      const result = runAt(dir, [[modified("src/server/plain.ts", withLine(line))]]);
      expect(result.code, line).toBe(1);
      expect(result.out, line).toContain(
        closedBy(
          "src/server/plain.ts",
          "modified",
          `line 3 of src/server/plain.ts in the head (an added line) holds ${rule}`,
        ),
      );
    }
    // Lines beside the patterns: other imports, names that merely contain a word, a server module that
    // is not a mechanism.
    const open = [
      'import { formatPrice } from "@/lib/format";',
      'import { clean } from "@/server/screening/clean";',
      'import { ok } from "@/server/answer";',
      'import type { Row } from "@/integrations/supabase/types";',
      'import { helper } from "./helper";',
      "const fetched = items.filter(Boolean);",
      "export const processEnvelope = 1;",
      "export const aiCallCount = 0;",
    ];
    for (const line of open) {
      const result = runAt(dir, [[modified("src/server/plain.ts", withLine(line))]]);
      expect(result.code, `${line}\n${result.out}`).toBe(0);
    }
    // An added file is judged line by line from its first line: the number is the file's own.
    const added = runAt(dir, [
      [
        {
          filename: "src/server/fresh.ts",
          status: "added",
          patch: addedPatch([...PLAIN, "const r = await fetch(url);"]),
        },
      ],
    ]);
    expect(added.code, added.out).toBe(1);
    expect(added.out).toContain(
      closedBy(
        "src/server/fresh.ts",
        "added",
        "line 6 of src/server/fresh.ts in the head (an added line) holds fetch(",
      ),
    );
  });

  it("CF-LVB-39 the base's own lines count: a closed line already in the file refuses a patch that never touches it", () => {
    const base = [...PLAIN];
    base.splice(2, 0, "const key = process.env.KEY;");
    const dir = baseWith({ "src/server/leaky.ts": asText(base) });
    const edit = patchOf(base, (lines) => {
      lines[0] = "export const a = 2;";
    });
    const result = runAt(dir, [[modified("src/server/leaky.ts", edit)]]);
    expect(result.code, result.out).toBe(1);
    expect(result.out).toContain(
      closedBy(
        "src/server/leaky.ts",
        "modified",
        "line 3 of src/server/leaky.ts at the base holds process.env",
      ),
    );
    // Deleting the line does not open the file: the base held it.
    const removal = runAt(dir, [
      [
        modified(
          "src/server/leaky.ts",
          patchOf(base, (lines) => lines.splice(2, 1)),
        ),
      ],
    ]);
    expect(removal.code, removal.out).toBe(1);
    expect(removal.out).toContain("line 3 of src/server/leaky.ts at the base holds process.env");
    // Removing the file refuses as well: a deletion is a change of the same file.
    const gone = runAt(dir, [
      [{ filename: "src/server/leaky.ts", status: "removed", patch: removedPatch(base) }],
    ]);
    expect(gone.code, gone.out).toBe(1);
  });

  it("CF-LVB-40 the closed files stay refused whatever they hold, at the base and in the tree", () => {
    const table: [string, string][] = [
      ["src/server/route.ts", "src/server/route.ts is on the closed list (a server mechanism)"],
      ["src/server/door.ts", "src/server/door.ts is on the closed list (a server mechanism)"],
      [
        "src/server/request-scope.ts",
        "src/server/request-scope.ts is on the closed list (a server mechanism)",
      ],
      [
        "src/server/security-headers.ts",
        "src/server/security-headers.ts is on the closed list (a server mechanism)",
      ],
      [
        "src/server/upstream.ts",
        "src/server/upstream.ts is on the closed list (a server mechanism)",
      ],
      [
        "src/server/stand-in.ts",
        "src/server/stand-in.ts is on the closed list (a server mechanism)",
      ],
      [
        "src/server/ai/gateway.ts",
        "src/server/ai/gateway.ts is on the closed list (the AI gateway)",
      ],
      [
        "src/server/ai/providers/planted.ts",
        "everything under src/server/ai/providers/ is on the closed list",
      ],
      [
        "src/server/supabase/planted.ts",
        "everything under src/server/supabase/ is on the closed list",
      ],
      [
        "src/server/supabase/deep/planted.ts",
        "everything under src/server/supabase/ is on the closed list",
      ],
      ["src/server/imports/route.ts", "every file named route.ts is on the closed list"],
      ["src/server/a/b/route.ts", "every file named route.ts is on the closed list"],
    ];
    const dir = baseWith(Object.fromEntries(table.map(([path]) => [path, asText(PLAIN)])));
    const edit = patchOf(PLAIN, (lines) => {
      lines[1] = "export const b = 3;";
    });
    for (const [path, why] of table) {
      const result = runAt(dir, [[modified(path, edit)]]);
      expect(result.code, path).toBe(1);
      expect(result.out, path).toContain(closedBy(path, "modified", why));
      const added = runAt(dir, [[{ filename: path, status: "added", patch: addedPatch(PLAIN) }]]);
      expect(added.code, `${path} added`).toBe(1);
      expect(added.out, `${path} added`).toContain(closedBy(path, "added", why));
    }
    // The tree: every file the closed list names today, and every file under the two closed folders
    // and named route.ts, is refused at the repository's own root.
    const inTree = (readdirSync("src/server", { recursive: true }) as string[])
      .map((entry) => `src/server/${entry}`)
      .filter(
        (path) =>
          /\.[a-z]+$/.test(path) &&
          (path.startsWith("src/server/supabase/") ||
            path.startsWith("src/server/ai/providers/") ||
            path.endsWith("/route.ts") ||
            [
              "src/server/door.ts",
              "src/server/request-scope.ts",
              "src/server/security-headers.ts",
              "src/server/upstream.ts",
              "src/server/stand-in.ts",
              "src/server/ai/gateway.ts",
            ].includes(path)),
      );
    expect(inTree.length, "the closed list's files in the tree today").toBeGreaterThan(10);
    for (const path of inTree) {
      const result = runAt(process.cwd(), [[modified(path)]]);
      expect(result.code, path).toBe(1);
      expect(result.out, path).toContain(
        `${path} — modified: ${SERVER_RULE}; DEC-637 keeps it closed:`,
      );
    }
  });

  it("CF-LVB-41 a rename passes only when both names pass", () => {
    const leaky = [...PLAIN];
    leaky.splice(2, 0, "const r = await fetch(url);");
    const dir = baseWith({
      "src/server/a.ts": asText(PLAIN),
      "src/server/route.ts": asText(PLAIN),
      "src/server/leaky.ts": asText(leaky),
      "src/lib/leaky-lib.ts": asText(leaky),
      "src/lib/plain-lib.ts": asText(PLAIN),
    });
    const moved = (filename: string, previous: string, patch?: string): Entry => ({
      filename,
      previous_filename: previous,
      status: "renamed",
      patch: patch ?? "@@ -1 +1 @@\n-export const a = 1;\n+export const a = 2;",
    });
    // Both names plain: inside src/server, out of it and into it.
    const both = runAt(dir, [
      [
        moved("src/server/b.ts", "src/server/a.ts"),
        moved("src/components/a.ts", "src/server/a.ts"),
        moved("src/server/plain-lib.ts", "src/lib/plain-lib.ts"),
      ],
    ]);
    expect(both.code, both.out).toBe(0);
    // The new name closed (a mechanism's name, a route.ts), the old name closed, either alone refuses.
    const intoClosed = runAt(dir, [[moved("src/server/door.ts", "src/server/a.ts")]]);
    expect(intoClosed.code, intoClosed.out).toBe(1);
    expect(intoClosed.out).toContain(
      closedBy(
        "src/server/door.ts",
        "renamed",
        "src/server/door.ts is on the closed list (a server mechanism)",
      ),
    );
    const outOfClosed = runAt(dir, [[moved("src/server/b.ts", "src/server/route.ts")]]);
    expect(outOfClosed.code, outOfClosed.out).toBe(1);
    expect(outOfClosed.out).toContain(
      "src/server/route.ts — renamed to src/server/b.ts: src/server/** — server code (DEC-386); DEC-637 keeps it closed: src/server/route.ts is on the closed list (a server mechanism)",
    );
    // The old file's own lines count at its new name, wherever the old name sat.
    const outOfLeaky = runAt(dir, [[moved("src/lib/leaky.ts", "src/server/leaky.ts")]]);
    expect(outOfLeaky.code, outOfLeaky.out).toBe(1);
    expect(outOfLeaky.out).toContain(
      "src/server/leaky.ts — renamed to src/lib/leaky.ts: src/server/** — server code (DEC-386); DEC-637 keeps it closed: line 3 of src/server/leaky.ts at the base holds fetch(",
    );
    const intoServer = runAt(dir, [[moved("src/server/leaky-lib.ts", "src/lib/leaky-lib.ts")]]);
    expect(intoServer.code, intoServer.out).toBe(1);
    expect(intoServer.out).toContain(
      closedBy(
        "src/server/leaky-lib.ts",
        "renamed",
        "line 3 of src/lib/leaky-lib.ts at the base holds fetch(",
      ),
    );
    // A renamed file's added line is judged too.
    const withHandle = runAt(dir, [
      [moved("src/server/b.ts", "src/server/a.ts", withLine("const k = process.env.K;"))],
    ]);
    expect(withHandle.code, withHandle.out).toBe(1);
    expect(withHandle.out).toContain("holds process.env");
  });

  it("CF-LVB-42 a patchless server file is read from git; an unreadable side, a shape it cannot read and every other rule stay refused", () => {
    // No shas, no patch: refused with the reason, never a pass.
    const dir = baseWith({ "src/server/plain.ts": asText(PLAIN) });
    const unread = runAt(dir, [[noPatch("src/server/plain.ts")]]);
    expect(unread.code, unread.out).toBe(1);
    expect(unread.out).toContain(
      `src/server/plain.ts — modified: ${SERVER_RULE}; DEC-637 cannot judge it: the API carries no patch for it`,
    );
    // Planted git: the change is plain, then holds a closed line, then the file is a pure rename.
    const head = [...PLAIN];
    head[1] = "export const b = 3;";
    const dirty = [...PLAIN, "const k = process.env.K;"];
    const tree = plant(
      { "src/server/plain.ts": asText(PLAIN), "src/server/old.ts": asText(PLAIN) },
      {
        "src/server/plain.ts": asText(head),
        "src/server/dirty.ts": asText(dirty),
        "src/server/new.ts": asText(PLAIN),
      },
    );
    mkdirSync(join(tree.work, "src/server"), { recursive: true });
    writeFileSync(join(tree.work, "src/server/plain.ts"), asText(PLAIN));
    writeFileSync(join(tree.work, "src/server/old.ts"), asText(PLAIN));
    const viaGit = runInGit(
      [
        [
          noPatch("src/server/plain.ts"),
          {
            filename: "src/server/new.ts",
            previous_filename: "src/server/old.ts",
            status: "renamed",
          },
        ],
      ],
      tree,
    );
    expect(viaGit.code, viaGit.out).toBe(0);
    const viaGitDirty = runInGit([[{ filename: "src/server/dirty.ts", status: "added" }]], tree);
    expect(viaGitDirty.code, viaGitDirty.out).toBe(1);
    expect(viaGitDirty.out).toContain(
      closedBy(
        "src/server/dirty.ts",
        "added",
        "line 6 of src/server/dirty.ts in the head (an added line) holds process.env",
      ),
    );
    // A deletion needs no patch: the base's own content is the whole judgement.
    const gone = runAt(dir, [[{ filename: "src/server/plain.ts", status: "removed" }]]);
    expect(gone.code, gone.out).toBe(0);
    // A name the guard cannot read as a path refuses; so do the rules beside src/server/.
    for (const filename of [
      "src/server/a b.ts",
      "src/server/../routes/api/x.ts",
      "src/server/a;b.ts",
    ]) {
      const odd = runAt(dir, [[modified(filename, withLine("const a = 1;"))]]);
      expect(odd.code, filename).toBe(1);
      expect(odd.out, filename).toContain(
        `${filename} — modified: ${SERVER_RULE}; DEC-637 keeps it closed: a path its rule cannot read as a file name`,
      );
    }
    const beside: [string, string][] = [
      ["src/server/plain.sql", "*.sql — SQL anywhere (DEC-386)"],
      ["src/server.ts", "src/server.ts — the server's entry (INC-1372, INC-1398)"],
      ["src/routes/api/x.ts", "src/routes/api/** — server routes (DEC-386)"],
    ];
    for (const [path, rule] of beside) {
      const result = runAt(dir, [[modified(path, withLine("const a = 1;"))]]);
      expect(result.code, path).toBe(1);
      expect(result.out, path).toContain(`${path} — modified: ${rule}`);
    }
  }, 120_000);
});

/**
 * DEC-698, DEC-699 — THE MIGRATIONS EXCEPTION. A migration file the pull request adds is admitted when
 * the records list (DEC-432) proves its head content; every other change under supabase/** and every
 * other `.sql` file stays refused, list or no list. Built on the records plant: a planted remote and a
 * fake `gh` on `PATH`. INC-1201: every text here is the test's own.
 */
const NEW_MIGRATION = "supabase/migrations/20270101000000_fixture-a-b-9.sql";
const MIGRATION_SQL = "-- a planted migration\nselect 1;\n";
const DATABASE_RULE = "supabase/** — the database (DEC-386)";
const SQL_RULE = "*.sql — SQL anywhere (DEC-386)";
const addedFile = (filename: string): Entry => ({
  filename,
  status: "added",
  patch: "@@ -0,0 +1,2 @@\n+-- a planted migration\n+select 1;",
});
/** The head holds `head` and the list; the body states the list unless `body` is given. */
function migrationRun(
  entries: Entry[],
  head: Record<string, string>,
  list: string | null,
  body?: string,
) {
  const tree = plant(
    { "README.md": "base\n" },
    list === null ? head : { ...head, [RECORDS_LIST_PATH]: list },
  );
  const bodyFile = join(SCRATCH, `body-${(bodies += 1)}.txt`);
  writeFileSync(bodyFile, body ?? stated(sha256(list ?? "")));
  return runInGit([entries], tree, {
    PATH: `${ghBin}:${process.env.PATH ?? ""}`,
    REPO: "owner/name",
    PR_NUMBER: "7",
    FAKE_GH_BODY: bodyFile,
  });
}

describe("a new migration file the records list proves passes (DEC-698, DEC-699)", () => {
  it("CF-LVB-43 an added migration file equal to the list's line passes, alone and beside a ledger and a screen", () => {
    const head = { [NEW_MIGRATION]: MIGRATION_SQL };
    const alone = migrationRun([addedFile(NEW_MIGRATION)], head, listOf(head));
    expect(alone.code, alone.out).toBe(0);
    expect(alone.out).toContain(ALL_PASS(1));
    const more = { ...head, "roadmap.md": LEDGERS["roadmap.md"] ?? "" };
    const beside = migrationRun(
      [addedFile(NEW_MIGRATION), modified("roadmap.md"), modified("src/features/home/home.tsx")],
      more,
      listOf(more),
    );
    expect(beside.code, beside.out).toBe(0);
    expect(beside.out).toContain(ALL_PASS(3));
  }, 120_000);

  it("CF-LVB-44 no records line, a content one byte off, a path the list does not name, a file that is not added, a path of another shape and any other database or SQL path each stay refused", () => {
    const head = { [NEW_MIGRATION]: MIGRATION_SQL };
    const one = "1 change(s) outside what a Lovable branch may change (DEC-394)";
    const refused = (what: string, result: { code: number | null; out: string }, line: string) => {
      expect(result.code, `${what}\n${result.out}`).toBe(1);
      expect(result.out, what).toContain(one);
      expect(result.out, what).toContain(line);
    };
    // No records line: DEC-386's refusal exactly, with no word of the list.
    const none = migrationRun([addedFile(NEW_MIGRATION)], head, listOf(head), "A screen turn.\n");
    refused("no line", none, `${NEW_MIGRATION} — added: ${DATABASE_RULE}`);
    expect(none.out).not.toContain("DEC-432");
    // One byte off the list's line.
    refused(
      "one byte off",
      migrationRun(
        [addedFile(NEW_MIGRATION)],
        { [NEW_MIGRATION]: `${MIGRATION_SQL} ` },
        listOf(head),
      ),
      `${NEW_MIGRATION} — added: ${DATABASE_RULE}${NOT_ADMITTED("its head content is not the list's line for it")}`,
    );
    // A list that names another path.
    refused(
      "not named",
      migrationRun([addedFile(NEW_MIGRATION)], head, listOf({ "roadmap.md": "x\n" })),
      `${NEW_MIGRATION} — added: ${DATABASE_RULE}${NOT_ADMITTED("the list holds 0 lines for it, not one")}`,
    );
    // A landed file is never edited, removed, renamed or copied: the list is not asked.
    for (const status of ["modified", "removed", "renamed", "copied", "changed"]) {
      const result = migrationRun([{ ...addedFile(NEW_MIGRATION), status }], head, listOf(head));
      refused(status, result, `${NEW_MIGRATION} — ${status}: ${DATABASE_RULE}`);
      expect(result.out, status).not.toContain("DEC-432");
    }
    // A path of another shape under supabase/**, and SQL anywhere else: never asked, even when named.
    const others: [string, string][] = [
      ["supabase/migrations/nested/20270101000000_fixture.sql", DATABASE_RULE],
      ["supabase/migrations/20270101000000_Fixture.sql", DATABASE_RULE],
      ["supabase/migrations/2027010100000_fixture.sql", DATABASE_RULE],
      ["supabase/migrations/20270101000000_fixture.sql.txt", DATABASE_RULE],
      ["supabase/migrations/20270101000000_fixture_b.sql", DATABASE_RULE],
      ["supabase/config.toml", DATABASE_RULE],
      ["supabase/seed.sql", DATABASE_RULE],
      ["supabase/functions/fixture/index.ts", DATABASE_RULE],
      ["docs/20270101000000_fixture.sql", SQL_RULE],
      ["src/features/home/20270101000000_fixture.sql", SQL_RULE],
    ];
    for (const [path, rule] of others) {
      const planted = { [path]: MIGRATION_SQL };
      const result = migrationRun([addedFile(path)], planted, listOf(planted));
      refused(path, result, `${path} — added: ${rule}`);
      expect(result.out, path).not.toContain("DEC-432");
    }
  }, 240_000);
});
