import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ts from "typescript";
import { describe, expect, it, vi } from "vitest";
import {
  PICTURE_SCREENS,
  pictureFitProblems,
  type PictureMeasure,
} from "../../e2e/helpers/pictures";
import {
  FENCE_PREFIXES,
  likeAnywhere,
  likePrefix,
  SCRATCH_PREFIXES,
  type ScratchKind,
} from "../../e2e/helpers/scratch";
import { pattern } from "../lib/pattern";
import { codeOf, readAllowlist, report, TREE_SCAN_MS, visitTs, walkFiles } from "./kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * Housekeeping turn 2 (INC-1065, INC-1049, INC-1100; ruling 1 Q2, D324 (b)) — A TEST DOES ONE THING
 * ONE WAY, THROUGH THE SHARED E2E HELPER. The helpers: `asPerson`, `asAnonymous`, `asBearer` and
 * `pageDoor` (e2e/helpers/door-callers.ts), `passwordGrant` and `bearerClient` (session.ts),
 * `grantRole` and `grantScratchRole` (users.ts), `signInJobSuperAdmin` (ui.ts), the staff sign-in
 * `signInStaff`, `asStaff`, `staffSession` and `declareStaffFactor` (e2e/helpers/staff-factor.ts, cursor
 * bundle 6), and the account's language (e2e/helpers/account-language.ts).
 * - CF-HELPERS-1: no e2e/*.spec.ts declares its own copy — a local `function`, or a `const` holding
 *   a function, of a function any `e2e/helpers` module exports (read from the TypeScript tree,
 *   INC-1534: `copiedNames`) or of a retired name below (a `const asAnon = await …` answer is a
 *   value, not a copy);
 *   and no spec inserts a role inline (`.from("roles").insert(`, matched across lines; housekeeping
 *   turn 3b, LGA-22) — a scratch role is `grantScratchRole`'s (e2e/helpers/users.ts).
 * - CF-HELPERS-2: no e2e file disables `rules-of-hooks`: a harness helper is named by its verb,
 *   never `use…`.
 * - CF-HELPERS-3: no e2e/*.spec.ts writes `profiles.preferred_language`; a spec sets it through
 *   the language module (`.from("profiles").update({ … preferred_language`, matched across lines).
 *   The lease (users.ts) and the pooled super admin's reset (ui.ts) write the NULL baseline themselves.
 * - CF-HELPERS-5 (housekeeping turn 3b, INC-1103, DEC-367): no e2e/*.spec.ts calls
 *   `watchAccountLanguage` or `consumeAccountLanguage`, and the page's settled-language attribute
 *   (`data-lang-settled`, the dataset key `langSettled`) is named in src/ only by
 *   src/i18n/provider.tsx (its one home) and that rule's unit test, and in e2e/ only under
 *   e2e/helpers/ — every pick waits for it through `switchLanguage` (e2e/helpers/ui.ts).
 * - CF-HELPERS-6 (housekeeping turn 3b, INC-1104, ruling 1 item 2): every scratch prefix lives in
 *   e2e/helpers/scratch.ts. (a) No literal under e2e/helpers/, nor in e2e/global-setup.ts or
 *   e2e/global-teardown.ts, carries a scratch shape (`e2e-`, `e2e_`, `e2e+`, `e2e.`, `e2e%`,
 *   `E2E-Scratch-`, the fence codes) — a maker or matcher reads the list; the pool's names
 *   (`e2e-pool-`, `e2e_pool_reset`) are never swept and pass. (b) Every LIKE pattern of the two
 *   sweepers (`SWEEPERS`) is `likePrefix(…)` or `likeAnywhere(…)` over a prefix of the list, and
 *   every prefix of the list falls under one the reaper sweeps, but the kinds in `UNSWEPT_KINDS`.
 * - CF-HELPERS-7 (housekeeping turn 3b, ruling 1 item 6, INC-1102's class in the e2e tree): no
 *   file under e2e/helpers/, nor e2e/global-setup.ts or e2e/global-teardown.ts, calls `new RegExp(`
 *   or `RegExp(` — a pattern built from text goes through `matcher` (e2e/helpers/ui.ts, over
 *   scripts/lib/pattern.ts), which escapes every interpolated string.
 * - CF-HELPERS-8 (the pictures turn, INC-1121): every e2e/*.spec.ts naming a picture screen's test
 *   id (PICTURE_SCREENS, e2e/helpers/pictures.ts) calls `expectPicturesFit` — the drawn pictures
 *   are measured against their frames, never only their attributes.
 * - CF-HELPERS-9 (the pictures turn, ruling 1 answer 4, INC-1123): no e2e/*.spec.ts names a
 *   Playwright project (PROJECT_NAMES) in a string — a spec branches on `layoutOf(page)`
 *   (e2e/helpers/layout.ts), so a new engine at the same width never silently skips its branch.
 * - CF-HELPERS-10 (cursor-bundle-3, INC-1245): no file under e2e/ reads an answer's `data` (or
 *   `count`) and never its `error` — a failed read is a thrown error naming the read, never an
 *   empty list a test then passes over. The sites by definition (droppedErrorFindings): a
 *   destructure `const { data } = …`, a callback's `({ data }) =>`, `(await …).data`, and an
 *   awaited Supabase chain held in a name whose `.data` is read and whose `.error` (or the whole
 *   answer, passed on) never is. The allowlist holds one line a file with its count,
 *   `<file> drops-error (<n>)`, each until INC-1245; a changed count is a new finding and a stale line.
 * - CF-HELPERS-11 (cursor-ci-speed, DEC-488): the node mint (`aal2Session`, e2e/helpers/ui.ts) makes
 *   its first verify request at once — before it, no timer and no awaited call but its own auth
 *   requests (mintWaitFindings). Planted: the mint at 5cfe8b0c2 (its code-step wait).
 * - CF-HELPERS-12 (cursor-ci-speed, INC-1324): in any e2e function, a `signOutViaUi(` followed by a
 *   session write (`injectSession(`, `localStorage.setItem(`) waits `untilSignOutCleared(page)`
 *   (e2e/helpers/session.ts) between them (signOutWriteFindings). Planted: staff-factor.ts at 5cfe8b0c2.
 * - CF-HELPERS-13 (cursor-bundle-8c-2a, INC-1326): no e2e file but `e2e/global-setup.ts` posts the
 *   TOTP factor enrolment (the `"/factors"` path): the pool's mint and the staff helper both enrol
 *   through `enrolTotpFactor` (enrolmentFindings). Planted: staff-factor.ts at 3c9086dc0.
 * - CF-HELPERS-14 (cursor-bundle-8c-2a, INC-1334): outside `e2e/helpers/legal-chain.ts` (the pure home; `legal-scratch.ts` binds the service client to it), no e2e
 *   file inserts into or deletes from `legal_documents` or `legal_versions`, nor deletes
 *   `legal_acceptances` or `legal_notices` by version: the scratch legal chain is seeded and removed
 *   through the helper (legalChainFindings). Planted: legal-accept.spec.ts at 3c9086dc0. Its second
 *   test holds the two error-report tags the setup's sweep reads (`SCRATCH_PREFIXES.errorReportStaff`,
 *   `errorReportSender`) to the tags the two specs build.
 * - CF-HELPERS-15 (cursor-bundle-8c-2b, INC-1336): no e2e file but `e2e/helpers/layout.ts` defines
 *   `isCardTwin` — the one rule for which twin a table draws; each caller passes its own boundary
 *   (cardTwinFindings). Planted: admin-guides.spec.ts at b355cbe00 (its lines 67 to 70, inline).
 * - CF-HELPERS-16 (cursor-bundle-c7, INC-1411's siblings): outside `gotoStyle` (e2e/helpers/ui.ts), no
 *   e2e file opens `/dev/style` by `gotoReady(page, "/dev/style")` or `page.goto("/dev/style")` — the
 *   theme grid mounts late and moves what is under it (styleOpenFindings). Planted: dark-cards.spec.ts
 *   at 0efc30475 (its lines 20 and 21, inline).
 * - CF-HELPERS-17 (Lovable stage 2 part C, INC-1463): outside `e2e/helpers/a11y.ts`, no e2e file
 *   imports `@axe-core/playwright` or constructs `AxeBuilder` — every audit goes through the one
 *   audit, `auditPage` (axeBuilderFindings). Planted: house-style.spec.ts at 0866d9756 (its lines 1
 *   and 22, inline).
 * - CF-HELPERS-18 (Stage 2 b12, INC-1566): the setup's reaper sweeps the storage purge queue —
 *   `.from("storage_purges").delete()` by the scratch key prefix, `attempts` 0 and the cutoff
 *   (queueSweepFindings); a row the job tried and failed is the job's to retry.
 * - CF-HELPERS-19 (Stage 2 b12, INC-1557): a test whose body calls `.rpc("admin_stop_screening"` is
 *   `@global-state` and skips every layout but one through `projectLayoutOf` (stopPressFindings):
 *   the stop closes every market's switch, so two projects pressing it at once close each other's.
 * The page's client read by hand is CF-BC-1's (browser-client.test.ts) — one guard per concern.
 * Allowlist: e2e-helpers-allowlist.txt, `<file> <name> | reason | until`.
 */

/**
 * INC-1534 — CF-HELPERS-1 reads THE DEFINITION, not a list: every function an `e2e/helpers` module
 * exports (`export function`, `export const x = () => …`, or a local function named in an
 * `export { … }`), read from the TypeScript tree. `RETIRED_NAMES` are the names of helpers that were
 * folded into others and no module exports now; a copy of one is still refused. A name joins the
 * census by being exported, never by an edit here.
 */
export const RETIRED_NAMES = [
  "asAnon",
  "rpcResult",
  "rpcFromBrowser",
  "rpcAsPage",
  "doorError",
  "clientReady",
  "restBase",
  "answerOf",
  "grantAdmin",
  "scratchHolder",
  "signInAsSuperAdmin",
  "setAmharicAccount",
];
const isExported = (node: ts.Node) =>
  ts.canHaveModifiers(node) &&
  (ts.getModifiers(node) ?? []).some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
const holdsFunction = (init: ts.Expression | undefined) =>
  init !== undefined && (ts.isArrowFunction(init) || ts.isFunctionExpression(init));

/** The function names each helper module exports, with the module that exports them. */
export function helperExportNames(files: string[]): Map<string, string> {
  const names = new Map<string, string>();
  for (const file of files) {
    const source = ts.createSourceFile(
      file,
      readFileSync(file, "utf8"),
      ts.ScriptTarget.Latest,
      true,
    );
    const local = new Set<string>();
    for (const statement of source.statements) {
      if (ts.isFunctionDeclaration(statement) && statement.name) {
        local.add(statement.name.text);
        if (isExported(statement)) names.set(statement.name.text, file);
      } else if (ts.isVariableStatement(statement)) {
        for (const declaration of statement.declarationList.declarations) {
          if (!ts.isIdentifier(declaration.name) || !holdsFunction(declaration.initializer))
            continue;
          local.add(declaration.name.text);
          if (isExported(statement)) names.set(declaration.name.text, file);
        }
      }
    }
    for (const statement of source.statements) {
      if (
        !ts.isExportDeclaration(statement) ||
        statement.moduleSpecifier !== undefined ||
        statement.exportClause === undefined ||
        !ts.isNamedExports(statement.exportClause)
      )
        continue;
      for (const element of statement.exportClause.elements)
        if (local.has((element.propertyName ?? element.name).text))
          names.set(element.name.text, file);
    }
  }
  return names;
}

/** The names a spec may not declare: what the helpers export now, and the retired names. */
export const copiedNames = (
  helperFiles: string[] = walkFiles(["e2e/helpers"], { ext: ["ts"] }),
) => [...new Set([...helperExportNames(helperFiles).keys(), ...RETIRED_NAMES])];
const HOOKS_DISABLE = /rules-of-hooks/;
const LANGUAGE_WRITE =
  /\.from\(\s*["'`]profiles["'`]\s*\)\s*\.update\(\s*\{[^}]*?\bpreferred_language\b/g;
export const LANGUAGE_HOME = "e2e/helpers/account-language.ts";
const ROLE_INSERT = /\.from\(\s*["'`]roles["'`]\s*\)\s*\.insert\(/g;
const WATCH_CALL = /\b(?:watchAccountLanguage|consumeAccountLanguage)\s*\(/;
const SETTLED_NAME = /data-lang-settled|\blangSettled\b/;
export const SETTLED_HOMES = ["src/i18n/provider.tsx", "src/i18n/provider-d239.test.tsx"];
export const SCRATCH_HOME = "e2e/helpers/scratch.ts";
export const SWEEPERS = ["e2e/global-setup.ts", "e2e/helpers/locations.ts"];
const SCRATCH_SHAPE = /(?<![\w-])e2e(?:[-_+.%[](?!\s)|$)|E2E-Scratch-|(?<![A-Za-z])zx[xy](?![a-z])/;
const NEVER_SWEPT = ["e2e-pool-", "e2e_pool_reset"];
/** Kinds no reaper LIKE names, each with why. */
export const UNSWEPT_KINDS: Partial<Record<ScratchKind, string>> = {
  stem: "the real-row filters' complement (`not like e2e%`), never a sweep",
  underscore:
    "attribute keys are reaped by the attribute plan (SCRATCH_KEY over every attribute row) and public names go with their user; the reach rows (`e2e_lvl_r…`, listing_packages) have no sweep — housekeeping-3b report §13",
};
const ALLOWLIST = "scripts/conformance/e2e-helpers-allowlist.txt";

type HelperFinding = { file: string; line: number; what: string; key: string };

function lineAt(text: string, index: number): number {
  return text.slice(0, index).split("\n").length;
}

/** CF-HELPERS-1 — the spec's own declarations of a shared helper's name. */
export function copyFindings(specs: string[], names: readonly string[]): HelperFinding[] {
  const wanted = new Set(names);
  const findings: HelperFinding[] = [];
  for (const file of specs) {
    visitTs(file, (node, source) => {
      let name: ts.Identifier | undefined;
      if (ts.isFunctionDeclaration(node)) name = node.name;
      else if (
        ts.isVariableDeclaration(node) &&
        ts.isIdentifier(node.name) &&
        node.initializer !== undefined &&
        (ts.isArrowFunction(node.initializer) || ts.isFunctionExpression(node.initializer))
      )
        name = node.name;
      if (name === undefined || !wanted.has(name.text)) return;
      findings.push({
        file,
        line: source.getLineAndCharacterOfPosition(name.getStart(source)).line + 1,
        what: `declares its own ${name.text}: import the shared helper`,
        key: `${file} ${name.text}`,
      });
    });
  }
  return findings;
}

/** CF-HELPERS-1 — a spec's inline role insert, where `grantScratchRole` makes the scratch role. */
export function roleInsertFindings(specs: string[]): HelperFinding[] {
  const findings: HelperFinding[] = [];
  for (const file of specs) {
    const code = codeOf(readFileSync(file, "utf8"));
    for (const match of code.matchAll(ROLE_INSERT))
      findings.push({
        file,
        line: lineAt(code, match.index),
        what: "inserts a role inline: grantScratchRole (e2e/helpers/users.ts)",
        key: `${file} roles.insert`,
      });
  }
  return findings;
}

/**
 * CF-HELPERS-18 (Stage 2 b12, INC-1566) — the setup's reaper sweeps THE STORAGE PURGE QUEUE: the
 * deletion of a scratch photo row queues its file (a key of the scratch prefix), and the queue's
 * rows the job never tried (`attempts` 0) are dropped by key prefix and age; a row the job tried
 * and failed is its to retry. `text` is the setup's source; an empty answer is a sweep that
 * reads `.from("storage_purges").delete()` with the three filters.
 */
const QUEUE_SWEEP =
  /\.from\(\s*"storage_purges"\s*\)\s*\.delete\(\)\s*\.like\(\s*"key"\s*,\s*likePrefix\(\s*SCRATCH_PREFIXES\.dash\s*\)\s*\)\s*\.eq\(\s*"attempts"\s*,\s*0\s*\)\s*\.lt\(\s*"created_at"\s*,\s*cutoff\s*\)/;
export function queueSweepFindings(file: string, text: string): HelperFinding[] {
  return QUEUE_SWEEP.test(codeOf(text))
    ? []
    : [
        {
          file,
          line: 1,
          what: "does not sweep storage_purges by the scratch key prefix, attempts 0 and the cutoff (INC-1566)",
          key: `${file} storage_purges`,
        },
      ];
}

/**
 * CF-HELPERS-19 (Stage 2 b12, INC-1557) — a test that PRESSES THE EMERGENCY STOP runs in one project.
 * The stop (`admin_stop_screening`) sets to 0 every switch row that is on, every market's, so two
 * projects pressing it at once on the shared database close each other's scratch markets between a
 * test's two reads. A test whose body calls the door by name (`.rpc("admin_stop_screening"`) is
 * `@global-state` (the serial pass) AND skips every layout but one through `projectLayoutOf`
 * (e2e/helpers/layout.ts); a list of doors a test only calls to see them refused is no press.
 * INC-1595: a press through the screen — a click of `safety-stop-confirm-go`, or a wait for the
 * door's response `/rpc/admin_stop_screening` — is a press too.
 */
// INC-1595: a press through the screen counts too — a click of the stop's confirming control
// (`safety-stop-confirm-go`) and a wait for the door's response (`/rpc/admin_stop_screening`).
const STOP_PRESS =
  /\.rpc\(\s*"admin_stop_screening"|getByTestId\(\s*["'`]safety-stop-confirm-go["'`]\s*\)\s*\.click\(|waitForResponse\([^;]*\/rpc\/admin_stop_screening/s;
export function stopPressFindings(files: Array<{ file: string; text: string }>): HelperFinding[] {
  const findings: HelperFinding[] = [];
  for (const { file, text: source } of files) {
    if (!source.includes("admin_stop_screening") && !source.includes("safety-stop-confirm-go"))
      continue;
    visitTs(
      file,
      (node, tree) => {
        if (
          !ts.isCallExpression(node) ||
          !/^test(?:\.(?:only|fixme|slow|fail))?$/.test(node.expression.getText(tree))
        )
          return;
        const fn = node.arguments.find((a) => ts.isArrowFunction(a) || ts.isFunctionExpression(a));
        if (fn === undefined || !STOP_PRESS.test(codeOf(fn.getText(tree)))) return;
        const head = node.arguments
          .filter((a) => a !== fn)
          .map((a) => a.getText(tree))
          .join(" ");
        const body = codeOf(fn.getText(tree));
        const serial = /["']@global-state["']/.test(head);
        const once = /\btest\.skip\([^;]*projectLayoutOf\(/s.test(body);
        if (serial && once) return;
        findings.push({
          file,
          line: tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1,
          what: `presses the emergency stop in every project: tag it @global-state and test.skip(projectLayoutOf(testInfo) !== "<one layout>") (INC-1557)`,
          key: `${file} stop-press`,
        });
      },
      source,
    );
  }
  return findings;
}

/** CF-HELPERS-2 — a `rules-of-hooks` disable (the helper's name is the cause). */
export function hooksDisableFindings(files: string[]): HelperFinding[] {
  return files.flatMap((file) =>
    readFileSync(file, "utf8")
      .split("\n")
      .flatMap((text, index) =>
        HOOKS_DISABLE.test(text)
          ? [
              {
                file,
                line: index + 1,
                what: "disables rules-of-hooks: name the harness helper by its verb",
                key: `${file} rules-of-hooks`,
              },
            ]
          : [],
      ),
  );
}

/** CF-HELPERS-3 — a direct write of the account's language outside the language module. */
export function languageWriteFindings(files: string[], home = LANGUAGE_HOME): HelperFinding[] {
  const findings: HelperFinding[] = [];
  for (const file of files) {
    if (file === home) continue;
    const code = codeOf(readFileSync(file, "utf8"));
    for (const match of code.matchAll(LANGUAGE_WRITE))
      findings.push({
        file,
        line: lineAt(code, match.index),
        what: `writes profiles.preferred_language: use ${home}`,
        key: `${file} preferred_language`,
      });
  }
  return findings;
}

/** CF-HELPERS-5 — a spec arming the account-language watch itself. */
export function watchCallFindings(specs: string[]): HelperFinding[] {
  return specs.flatMap((file) =>
    codeOf(readFileSync(file, "utf8"))
      .split("\n")
      .flatMap((text, index) =>
        WATCH_CALL.test(text)
          ? [
              {
                file,
                line: index + 1,
                what: "arms the account-language watch itself: switchLanguage waits (DEC-367)",
                key: `${file} watch`,
              },
            ]
          : [],
      ),
  );
}

/** CF-HELPERS-5 — the settled-language attribute named outside its homes. */
export function settledNameFindings(files: string[]): HelperFinding[] {
  return files
    .filter((file) => !SETTLED_HOMES.includes(file) && !file.startsWith("e2e/helpers/"))
    .flatMap((file) =>
      readFileSync(file, "utf8")
        .split("\n")
        .flatMap((text, index) =>
          SETTLED_NAME.test(text)
            ? [
                {
                  file,
                  line: index + 1,
                  what: "names data-lang-settled outside src/i18n/provider.tsx and e2e/helpers/ (DEC-367)",
                  key: `${file} data-lang-settled`,
                },
              ]
            : [],
        ),
    );
}

/** CF-HELPERS-7 — a RegExp built by hand where the harness has `matcher`. */
export function regexpSiteFindings(files: string[]): HelperFinding[] {
  const findings: HelperFinding[] = [];
  for (const file of files) {
    visitTs(file, (node, source) => {
      if (
        (ts.isNewExpression(node) || ts.isCallExpression(node)) &&
        ts.isIdentifier(node.expression) &&
        node.expression.text === "RegExp"
      ) {
        const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
        findings.push({
          file,
          line,
          what: "builds a RegExp by hand: use matcher (e2e/helpers/ui.ts)",
          key: `${file} RegExp`,
        });
      }
    });
  }
  return findings;
}

function isModuleName(node: ts.StringLiteral): boolean {
  const parent = node.parent;
  return (
    ts.isImportDeclaration(parent) ||
    ts.isExportDeclaration(parent) ||
    ts.isExternalModuleReference(parent) ||
    (ts.isCallExpression(parent) && parent.expression.kind === ts.SyntaxKind.ImportKeyword)
  );
}

function literalText(node: ts.Node): string | null {
  if (ts.isStringLiteral(node)) return isModuleName(node) ? null : node.text;
  if (
    ts.isNoSubstitutionTemplateLiteral(node) ||
    ts.isTemplateHead(node) ||
    ts.isTemplateMiddle(node) ||
    ts.isTemplateTail(node) ||
    ts.isRegularExpressionLiteral(node)
  )
    return node.text;
  return null;
}

/** CF-HELPERS-6 (a) — a scratch shape written outside the list. */
export function scratchLiteralFindings(files: string[]): HelperFinding[] {
  const findings: HelperFinding[] = [];
  for (const file of files) {
    if (file === SCRATCH_HOME) continue;
    visitTs(file, (node, source) => {
      const text = literalText(node);
      if (text === null) return;
      const rest = NEVER_SWEPT.reduce((left, name) => left.split(name).join(""), text);
      if (!SCRATCH_SHAPE.test(rest)) return;
      findings.push({
        file,
        line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1,
        what: `writes a scratch prefix (${JSON.stringify(text)}): read it from ${SCRATCH_HOME}`,
        key: `${file} scratch`,
      });
    });
  }
  return findings;
}

/** A string's text in a spec, a template's parts joined by `${}` (PICTURE_SCREENS' form). */
function specText(node: ts.Node): string | null {
  if (ts.isStringLiteral(node)) return isModuleName(node) ? null : node.text;
  if (ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isTemplateExpression(node))
    return [node.head.text, ...node.templateSpans.map((span) => span.literal.text)].join("${}");
  return null;
}

/** CF-HELPERS-8 — a spec naming a picture screen that never measures its pictures. */
export function pictureCheckFindings(
  specFiles: string[],
  screens: readonly string[] = PICTURE_SCREENS,
): HelperFinding[] {
  const findings: HelperFinding[] = [];
  for (const file of specFiles) {
    const seen: { named: { id: string; line: number } | null; measures: boolean } = {
      named: null,
      measures: false,
    };
    visitTs(file, (node, source) => {
      if (
        ts.isCallExpression(node) &&
        ts.isIdentifier(node.expression) &&
        node.expression.text === "expectPicturesFit"
      )
        seen.measures = true;
      const text = specText(node);
      if (text === null || seen.named !== null) return;
      const id = screens.find((screen) => text.includes(screen));
      if (id !== undefined)
        seen.named = {
          id,
          line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1,
        };
    });
    if (seen.named !== null && !seen.measures) {
      const { id, line } = seen.named;
      findings.push({
        file,
        line,
        what: `names the picture screen ${id} and never calls expectPicturesFit (e2e/helpers/pictures.ts)`,
        key: `${file} expectPicturesFit`,
      });
    }
  }
  return findings;
}

/** The Playwright projects (playwright.config.ts) a spec may not name (CF-HELPERS-9). */
export const PROJECT_NAMES = ["mobile-360", "desktop-1280", "webkit-1280", "webkit-390"];

/** CF-HELPERS-9 — a spec naming a project, the form a branch on the project's name takes. */
export function projectNameFindings(
  specFiles: string[],
  names: readonly string[] = PROJECT_NAMES,
): HelperFinding[] {
  const findings: HelperFinding[] = [];
  for (const file of specFiles) {
    visitTs(file, (node, source) => {
      const text = specText(node);
      if (text === null || !names.includes(text)) return;
      findings.push({
        file,
        line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1,
        what: `names the project ${text}: branch on layoutOf(page) (e2e/helpers/layout.ts)`,
        key: `${file} project-name`,
      });
    });
  }
  return findings;
}

const LIKE_BUILDERS = new Set(["likePrefix", "likeAnywhere"]);
const FENCE_KINDS = (Object.keys(SCRATCH_PREFIXES) as ScratchKind[]).filter((kind) =>
  (Object.values(FENCE_PREFIXES) as string[]).includes(SCRATCH_PREFIXES[kind]),
);

function isScratchKind(name: string): name is ScratchKind {
  return Object.prototype.hasOwnProperty.call(SCRATCH_PREFIXES, name);
}

function kindOf(node: ts.Expression): ScratchKind | null {
  return ts.isPropertyAccessExpression(node) &&
    ts.isIdentifier(node.expression) &&
    node.expression.text === "SCRATCH_PREFIXES" &&
    isScratchKind(node.name.text)
    ? node.name.text
    : null;
}

/** The kinds a loop variable runs over: `for (const p of [SCRATCH_PREFIXES.k, …])` or the fence list. */
function loopKinds(name: ts.Identifier): ScratchKind[] | null {
  for (let at: ts.Node | undefined = name.parent; at !== undefined; at = at.parent) {
    if (!ts.isForOfStatement(at) || !ts.isVariableDeclarationList(at.initializer)) continue;
    const declared = at.initializer.declarations.some(
      (declaration) => ts.isIdentifier(declaration.name) && declaration.name.text === name.text,
    );
    if (!declared) continue;
    if (ts.isIdentifier(at.expression) && at.expression.text === "FENCE_PREFIX_LIST")
      return FENCE_KINDS;
    if (!ts.isArrayLiteralExpression(at.expression)) return null;
    const kinds = at.expression.elements.map((element) => kindOf(element));
    return kinds.every((kind) => kind !== null) ? kinds.filter((kind) => kind !== null) : null;
  }
  return null;
}

function likeArgument(node: ts.CallExpression): ts.Expression | null {
  if (!ts.isPropertyAccessExpression(node.expression)) return null;
  const method = node.expression.name.text;
  if (method === "like" || method === "ilike") return node.arguments[1] ?? null;
  const operator = node.arguments[1];
  if (
    method === "not" &&
    operator !== undefined &&
    ts.isStringLiteral(operator) &&
    (operator.text === "like" || operator.text === "ilike")
  )
    return node.arguments[2] ?? null;
  return null;
}

/** CF-HELPERS-6 (b) — each sweeper's LIKE patterns: the kinds they sweep, and every other form. */
export function sweepReading(files: string[]): {
  kinds: Set<ScratchKind>;
  findings: HelperFinding[];
} {
  const kinds = new Set<ScratchKind>();
  const findings: HelperFinding[] = [];
  for (const file of files) {
    visitTs(file, (node, source) => {
      if (!ts.isCallExpression(node)) return;
      const argument = likeArgument(node);
      if (argument === null) return;
      const line = source.getLineAndCharacterOfPosition(argument.getStart(source)).line + 1;
      const prefix =
        ts.isCallExpression(argument) &&
        ts.isIdentifier(argument.expression) &&
        LIKE_BUILDERS.has(argument.expression.text)
          ? argument.arguments[0]
          : undefined;
      const named =
        prefix === undefined
          ? null
          : ts.isIdentifier(prefix)
            ? loopKinds(prefix)
            : [kindOf(prefix)].filter((kind) => kind !== null);
      if (named === null || named.length === 0) {
        findings.push({
          file,
          line,
          what: `sweeps by a LIKE that is not likePrefix/likeAnywhere over ${SCRATCH_HOME}'s list`,
          key: `${file} like`,
        });
        return;
      }
      for (const kind of named) kinds.add(kind);
    });
  }
  return { kinds, findings };
}

/** The list's kinds no swept prefix covers (a swept prefix covers every name it begins). */
export function unsweptKinds(swept: ReadonlySet<ScratchKind>): ScratchKind[] {
  return (Object.keys(SCRATCH_PREFIXES) as ScratchKind[]).filter(
    (kind) =>
      ![...swept].some((sweptKind) =>
        SCRATCH_PREFIXES[kind].startsWith(SCRATCH_PREFIXES[sweptKind]),
      ),
  );
}

type LikeToken = { any: true } | { one: true } | { char: string };

/** LIKE's own reading of a pattern: `\` escapes, `%` is any run, `_` any one character. */
export function likeMatches(likePattern: string, text: string): boolean {
  const tokens: LikeToken[] = [];
  for (let index = 0; index < likePattern.length; index += 1) {
    const char = likePattern.charAt(index);
    if (char === "\\") {
      index += 1;
      tokens.push({ char: likePattern.charAt(index) });
    } else if (char === "%") tokens.push({ any: true });
    else if (char === "_") tokens.push({ one: true });
    else tokens.push({ char });
  }
  const from = (token: number, at: number): boolean => {
    const next = tokens[token];
    if (next === undefined) return at === text.length;
    if ("any" in next) {
      for (let end = at; end <= text.length; end += 1) if (from(token + 1, end)) return true;
      return false;
    }
    if (at >= text.length) return false;
    if ("one" in next || next.char === text.charAt(at)) return from(token + 1, at + 1);
    return false;
  };
  return from(0, 0);
}

/** The client's own verbs: a chain made of one of them is a Supabase answer (CF-HELPERS-10). */
const SUPABASE_VERBS = new Set([
  "from",
  "rpc",
  "schema",
  "storage",
  "auth",
  "functions",
  "select",
  "insert",
  "update",
  "upsert",
  "delete",
  "maybeSingle",
  "single",
  "eq",
  "in",
  "order",
  "limit",
  "range",
]);

/**
 * Whether the awaited expression's own call chain (`supabase.from(…).select(…)`, its callee names,
 * never its arguments' code) holds one of the client's verbs: `Array.from` inside a callback
 * handed to `.evaluate(` is a page read, not an answer.
 */
function isSupabaseChain(awaited: ts.AwaitExpression): boolean {
  return chainHoldsVerb(awaited.expression);
}

function chainHoldsVerb(start: ts.Expression): boolean {
  let node: ts.Expression = start;
  for (;;) {
    if (ts.isConditionalExpression(node))
      return chainHoldsVerb(node.whenTrue) || chainHoldsVerb(node.whenFalse);
    if (
      ts.isCallExpression(node) ||
      ts.isNonNullExpression(node) ||
      ts.isParenthesizedExpression(node)
    ) {
      node = node.expression;
    } else if (ts.isPropertyAccessExpression(node)) {
      if (SUPABASE_VERBS.has(node.name.text)) return true;
      node = node.expression;
    } else if (ts.isElementAccessExpression(node) || ts.isAsExpression(node)) {
      node = node.expression;
    } else return false;
  }
}

/** The property names an object binding pattern takes (`{ data: rows }` takes `data`). */
function takenKeys(binding: ts.ObjectBindingPattern): string[] {
  return binding.elements.map((element) => (element.propertyName ?? element.name).getText());
}

const takesAnswer = (keys: string[]) =>
  (keys.includes("data") || keys.includes("count")) && !keys.includes("error");

/**
 * CF-HELPERS-10 — every read of an answer's `data` (or `count`) that never reads its `error`.
 * The key is the file with its count of sites, `<file> drops-error (<n>)`, one allowlist line a
 * file (a file that gains or loses a site changes its key).
 */
export function droppedErrorFindings(files: string[]): HelperFinding[] {
  const findings: HelperFinding[] = [];
  for (const file of files) {
    const sites: Array<{ line: number; form: string }> = [];
    visitTs(file, (node, source) => {
      const site = (at: ts.Node, form: string) =>
        sites.push({
          line: source.getLineAndCharacterOfPosition(at.getStart(source)).line + 1,
          form,
        });
      // `const { data, … } = …` with no `error` taken.
      if (
        ts.isVariableDeclaration(node) &&
        ts.isObjectBindingPattern(node.name) &&
        node.initializer !== undefined &&
        takesAnswer(takenKeys(node.name))
      )
        site(node, "`data` by destructuring");
      // A callback's first parameter, `({ data }) => …`.
      if (ts.isArrowFunction(node) || ts.isFunctionExpression(node)) {
        const first = node.parameters[0];
        if (
          first !== undefined &&
          ts.isObjectBindingPattern(first.name) &&
          takesAnswer(takenKeys(first.name))
        )
          site(node, "`data` as a callback's parameter");
      }
      // `(await …).data`.
      if (
        ts.isPropertyAccessExpression(node) &&
        (node.name.text === "data" || node.name.text === "count") &&
        ts.isParenthesizedExpression(node.expression) &&
        ts.isAwaitExpression(node.expression.expression)
      )
        site(node, `\`(await …).${node.name.text}\``);
      // `const answer = await <Supabase chain>` whose `.data` is read and `.error` never is.
      if (
        ts.isVariableDeclaration(node) &&
        ts.isIdentifier(node.name) &&
        node.initializer !== undefined &&
        ts.isAwaitExpression(node.initializer) &&
        isSupabaseChain(node.initializer)
      ) {
        const name = node.name.text;
        const scope = node.parent.parent.parent.getText(source);
        const readsData = pattern`\\b${name}\\??\\.(data|count)\\b`.test(scope);
        const readsError = pattern`\\b${name}\\??\\.error\\b|\\b${name}\\b\\s*\\)`.test(scope);
        if (readsData && !readsError) site(node, `\`${name}.data\` held`);
      }
    });
    for (const { line, form } of sites)
      findings.push({
        file,
        line,
        what: `reads ${form} and never its error: read \`error\` and throw with the read's name and its text`,
        key: `${file} drops-error (${sites.length})`,
      });
  }
  return findings;
}

export const MINT_FILE = "e2e/helpers/ui.ts";
export const MINT_NAME = "aal2Session";
/** The calls the mint may await before its first verify: its own auth requests. */
const MINT_REQUESTS = new Set(["authFetch"]);
const TIMER_CALL = /\b(?:setTimeout|setInterval|waitForTimeout)\s*\(/g;
const AWAITED_CALL = /\bawait\s+(?:new\s+)?([\w.]+)\s*\(/g;

/**
 * CF-HELPERS-11 (cursor-ci-speed, DEC-488) — the node mint makes its first verify request at once:
 * between the function's start and its first `/verify` request, no timer and no awaited call but
 * its own auth requests (a sleeping helper is an awaited call).
 */
export function mintWaitFindings(file: string, text: string, name: string): HelperFinding[] {
  const findings: HelperFinding[] = [];
  const bodies: Array<{ start: number; text: string }> = [];
  visitTs(
    file,
    (node, source) => {
      if (ts.isFunctionDeclaration(node) && node.name?.text === name && node.body !== undefined)
        bodies.push({ start: node.body.getStart(source), text: node.body.getText(source) });
    },
    text,
  );
  const found = bodies[0];
  if (found === undefined)
    return [{ file, line: 1, what: `no function ${name} to read`, key: `${file} ${name}` }];
  const code = codeOf(found.text);
  const verifyAt = code.indexOf("/verify");
  if (verifyAt < 0)
    return [{ file, line: 1, what: `${name} makes no verify request`, key: `${file} ${name}` }];
  const before = code.slice(0, verifyAt);
  const at = (index: number) => lineAt(text, found.start + index);
  for (const match of before.matchAll(TIMER_CALL))
    findings.push({
      file,
      line: at(match.index),
      what: `${name} sets a timer before its first verify request (DEC-488): verify at once`,
      key: `${file} ${name}`,
    });
  for (const match of before.matchAll(AWAITED_CALL)) {
    const callee = match[1] ?? "";
    if (MINT_REQUESTS.has(callee)) continue;
    findings.push({
      file,
      line: at(match.index),
      what: `${name} awaits \`${callee}\` before its first verify request (DEC-488): verify at once`,
      key: `${file} ${name}`,
    });
  }
  return findings;
}

const SIGN_OUT_NAME = /\bsignOutViaUi\s*\(/;
const SESSION_WRITE = /\binjectSession\s*\(|\blocalStorage\s*\.\s*setItem\s*\(/;
const SIGN_OUT_CLEARED = /\buntilSignOutCleared\s*\(/;

/**
 * CF-HELPERS-12 (cursor-ci-speed, INC-1324) — no helper writes a session into a page whose
 * sign-out is still in flight: in the innermost function around a `signOutViaUi(` call, a session
 * write after it (`injectSession(`, `localStorage.setItem(`, nested callbacks included) has
 * `untilSignOutCleared(` between them.
 */
export function signOutWriteFindings(
  files: Array<{ file: string; text: string }>,
): HelperFinding[] {
  const findings: HelperFinding[] = [];
  for (const { file, text } of files) {
    if (!SIGN_OUT_NAME.test(text)) continue;
    visitTs(
      file,
      (node, source) => {
        if (
          !ts.isCallExpression(node) ||
          !ts.isIdentifier(node.expression) ||
          node.expression.text !== "signOutViaUi"
        )
          return;
        let around: ts.Node | undefined = node.parent;
        while (around !== undefined && !ts.isFunctionLike(around)) around = around.parent;
        if (around === undefined) return;
        const callAt = node.getStart(source);
        const after = codeOf(text.slice(callAt, around.getEnd()));
        const write = SESSION_WRITE.exec(after);
        if (write === null || SIGN_OUT_CLEARED.test(after.slice(0, write.index))) return;
        findings.push({
          file,
          line: lineAt(text, callAt),
          what: "signs the page out through the screen, then writes a session without `untilSignOutCleared(page)` between (INC-1324)",
          key: `${file} sign-out-write`,
        });
      },
      text,
    );
  }
  return findings;
}

export const ENROLMENT_HOME = "e2e/global-setup.ts";
const ENROLMENT_PATH = /["'`]\/factors["'`]/g;

/**
 * CF-HELPERS-13 (cursor-bundle-8c-2a, INC-1326) — one body enrols a TOTP factor: outside
 * `e2e/global-setup.ts` (where `enrolTotpFactor` sits beside `authFetch`), no e2e file names the
 * enrolment's path `"/factors"` (the challenge and verify paths carry the factor's id after it).
 */
export function enrolmentFindings(files: Array<{ file: string; text: string }>): HelperFinding[] {
  const findings: HelperFinding[] = [];
  for (const { file, text } of files) {
    if (file === ENROLMENT_HOME) continue;
    const code = codeOf(text);
    for (const match of code.matchAll(ENROLMENT_PATH))
      findings.push({
        file,
        line: lineAt(code, match.index),
        what: "posts the factor enrolment itself: import `enrolTotpFactor` (e2e/global-setup.ts)",
        key: `${file} factor-enrolment`,
      });
  }
  return findings;
}

export const CARD_TWIN_HOME = "e2e/helpers/layout.ts";

const WIDTH_COMPARISON = new Set([
  ts.SyntaxKind.LessThanToken,
  ts.SyntaxKind.LessThanEqualsToken,
  ts.SyntaxKind.GreaterThanToken,
  ts.SyntaxKind.GreaterThanEqualsToken,
]);
/** A branch that draws a table's card twin: a `-card` row id or the cards' list. */
const TWIN_TEXT = /-card\b|data-table-cards/;

function unwrapped(node: ts.Expression): ts.Expression {
  let current = node;
  while (ts.isParenthesizedExpression(current)) current = current.expression;
  return current;
}

/** `<page>.viewportSize()?.width`, alone or with a `?? <fallback>`. */
function isViewportWidth(node: ts.Expression): boolean {
  let current = unwrapped(node);
  if (
    ts.isBinaryExpression(current) &&
    current.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken
  )
    current = unwrapped(current.left);
  return (
    ts.isPropertyAccessExpression(current) &&
    current.name.text === "width" &&
    ts.isCallExpression(current.expression) &&
    ts.isPropertyAccessExpression(current.expression.expression) &&
    current.expression.expression.name.text === "viewportSize"
  );
}

/** A boundary: a number, or a name ending `_BOUNDARY`. */
function isBoundary(node: ts.Expression): boolean {
  const current = unwrapped(node);
  return (
    ts.isNumericLiteral(current) || (ts.isIdentifier(current) && /_BOUNDARY$/.test(current.text))
  );
}

/** The condition a conditional reads, without parentheses or a `!`. */
function conditionOf(node: ts.ConditionalExpression): ts.Expression {
  let current = unwrapped(node.condition);
  while (ts.isPrefixUnaryExpression(current) && current.operator === ts.SyntaxKind.ExclamationToken)
    current = unwrapped(current.operand);
  return current;
}

function drawsTwin(node: ts.ConditionalExpression, source: ts.SourceFile): boolean {
  return TWIN_TEXT.test(`${node.whenTrue.getText(source)} ${node.whenFalse.getText(source)}`);
}

/**
 * True when a viewport-width comparison picks a table's twin: it is the condition of a conditional
 * whose branch draws the card twin, or it is held in a name that such a conditional of the same
 * block reads.
 */
function picksTwin(comparison: ts.Expression, source: ts.SourceFile): boolean {
  let node: ts.Node = comparison;
  while (ts.isParenthesizedExpression(node.parent) || ts.isPrefixUnaryExpression(node.parent))
    node = node.parent;
  const holder = node.parent;
  if (ts.isConditionalExpression(holder) && unwrapped(holder.condition) === node)
    return drawsTwin(holder, source);
  if (!ts.isVariableDeclaration(holder) || !ts.isIdentifier(holder.name)) return false;
  const name = holder.name.text;
  let scope: ts.Node = holder;
  while (!ts.isBlock(scope.parent) && !ts.isSourceFile(scope.parent)) scope = scope.parent;
  let found = false;
  const walk = (child: ts.Node) => {
    if (found) return;
    if (ts.isConditionalExpression(child)) {
      const read = conditionOf(child);
      if (ts.isIdentifier(read) && read.text === name && drawsTwin(child, source)) found = true;
    }
    ts.forEachChild(child, walk);
  };
  walk(scope.parent);
  return found;
}

/**
 * CF-HELPERS-15 (cursor-bundle-8c-2b, INC-1336) — one body says which twin a table draws: outside
 * `e2e/helpers/layout.ts`, no e2e file declares a function (or an arrow held in a name) called
 * `isCardTwin`. The boundary is the table's own and is the caller's argument.
 *
 * Widened (cursor-bundle-8c-3c ruling 1, decision 5): nor does it write the rule inline — a
 * comparison of `<page>.viewportSize()?.width` (with or without a `??` fallback) against a number or
 * a `*_BOUNDARY` name that picks a twin: the condition of a conditional whose branch draws the card
 * twin (a `-card` id, `data-table-cards`), or a name that such a conditional of the same block
 * reads. A width read into a name first (`const width = …`) and a viewport size set by the test are
 * not seen (docs/features/ci-guards.md names the blind spot).
 */
export function cardTwinFindings(files: string[]): HelperFinding[] {
  const findings: HelperFinding[] = [];
  for (const file of files) {
    if (file === CARD_TWIN_HOME) continue;
    visitTs(file, (node, source) => {
      if (
        ts.isBinaryExpression(node) &&
        WIDTH_COMPARISON.has(node.operatorToken.kind) &&
        ((isViewportWidth(node.left) && isBoundary(node.right)) ||
          (isViewportWidth(node.right) && isBoundary(node.left))) &&
        picksTwin(node, source)
      ) {
        findings.push({
          file,
          line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1,
          what: `writes the card-twin rule inline: isCardTwin(page, <the table's boundary>) from ${CARD_TWIN_HOME}`,
          key: `${file} inline twin`,
        });
        return;
      }
      let name: ts.Identifier | undefined;
      if (ts.isFunctionDeclaration(node)) name = node.name;
      else if (
        ts.isVariableDeclaration(node) &&
        ts.isIdentifier(node.name) &&
        node.initializer !== undefined &&
        (ts.isArrowFunction(node.initializer) || ts.isFunctionExpression(node.initializer))
      )
        name = node.name;
      if (name === undefined || name.text !== "isCardTwin") return;
      findings.push({
        file,
        line: source.getLineAndCharacterOfPosition(name.getStart(source)).line + 1,
        what: `defines its own isCardTwin: import it from ${CARD_TWIN_HOME} with the table's boundary`,
        key: `${file} isCardTwin`,
      });
    });
  }
  return findings;
}

export const LEGAL_HOME = "e2e/helpers/legal-chain.ts";
const LEGAL_CHAIN_WRITE =
  /\.from\(\s*["'`]legal_(?:documents|versions)["'`]\s*\)\s*\.(?:insert|upsert|delete)\s*\(/g;
const LEGAL_VERSION_DELETE =
  /\.from\(\s*["'`]legal_(?:acceptances|notices)["'`]\s*\)\s*\.delete\s*\(\s*\)\s*\.(?:in|eq)\s*\(\s*["'`]version_id["'`]/g;

/**
 * CF-HELPERS-14 (cursor-bundle-8c-2a, INC-1334) — one helper seeds and removes the scratch legal
 * chain: outside `e2e/helpers/legal-chain.ts` (the pure home; `legal-scratch.ts` binds the service client to it), no e2e file inserts into, upserts into or deletes
 * from `legal_documents` or `legal_versions`, nor deletes `legal_acceptances` or `legal_notices` by
 * version (a delete by user is the pool's reset, not the chain). The keys are RESTRICT, so the
 * order of a removal is the helper's law, and the helper refuses a kind without the scratch prefix.
 */
export function legalChainFindings(files: Array<{ file: string; text: string }>): HelperFinding[] {
  const findings: HelperFinding[] = [];
  for (const { file, text } of files) {
    if (file === LEGAL_HOME) continue;
    const code = codeOf(text);
    for (const found of [
      ...code.matchAll(LEGAL_CHAIN_WRITE),
      ...code.matchAll(LEGAL_VERSION_DELETE),
    ])
      findings.push({
        file,
        line: lineAt(code, found.index),
        what: `writes the scratch legal chain itself: seed and remove through ${LEGAL_HOME}`,
        key: `${file} legal-chain`,
      });
  }
  return findings.sort((a, b) => a.line - b.line);
}

export const STYLE_OPEN_HOME = "e2e/helpers/ui.ts";
export const STYLE_OPEN_NAME = "gotoStyle";
const STYLE_PATH = /^\/dev\/style(?:[?#]|$)/;

/** The text a path argument starts with: a string, a template without a hole, a template's head. */
function pathStart(node: ts.Node): string | null {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isTemplateExpression(node)) return node.head.text;
  return null;
}

/**
 * CF-HELPERS-16 (cursor-bundle-c7, INC-1411's siblings) — one body opens `/dev/style`: outside
 * `gotoStyle` (e2e/helpers/ui.ts), which waits for the theme grid that mounts late and for the
 * page to stop moving, no e2e file calls `gotoReady(page, "/dev/style")` or `page.goto("/dev/style")`
 * (a query or hash after the path included, a template's literal head too). A route held in a name
 * or a list (the crawl's rows, phone-frame's route list) is not seen: those read a width or a load,
 * and act on no control (docs/features/ci-guards.md names the blind spot).
 */
export function styleOpenFindings(files: Array<{ file: string; text: string }>): HelperFinding[] {
  const findings: HelperFinding[] = [];
  for (const { file, text } of files) {
    if (!text.includes("/dev/style")) continue;
    visitTs(
      file,
      (node, source) => {
        if (!ts.isCallExpression(node)) return;
        const callee = node.expression;
        const opens =
          (ts.isIdentifier(callee) && callee.text === "gotoReady") ||
          (ts.isPropertyAccessExpression(callee) && callee.name.text === "goto");
        if (!opens) return;
        if (!node.arguments.some((arg) => STYLE_PATH.test(pathStart(arg) ?? ""))) return;
        let around: ts.Node | undefined = node.parent;
        while (around !== undefined && !ts.isFunctionLike(around)) around = around.parent;
        if (
          file === STYLE_OPEN_HOME &&
          around !== undefined &&
          ts.isFunctionDeclaration(around) &&
          around.name?.text === STYLE_OPEN_NAME
        )
          return;
        findings.push({
          file,
          line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1,
          what: `opens /dev/style itself: call ${STYLE_OPEN_NAME}(page) from ${STYLE_OPEN_HOME} (INC-1411)`,
          key: `${file} dev-style-open`,
        });
      },
      text,
    );
  }
  return findings;
}

/** CF-HELPERS-17 — the one audit's home: the only e2e file that may run axe itself. */
const AXE_HOME = "e2e/helpers/a11y.ts";
const AXE_PACKAGE = "@axe-core/playwright";

/**
 * CF-HELPERS-17 (Lovable stage 2 part C, INC-1463) — one audit: outside `e2e/helpers/a11y.ts`, whose
 * `auditPage` is the one body that runs axe, no e2e file imports `@axe-core/playwright` (a static or
 * a dynamic import) or constructs `AxeBuilder` (`new AxeBuilder(…)`, by its name). Read by syntax
 * tree: a comment or a string naming either is not read. No allowlist line.
 */
export function axeBuilderFindings(files: Array<{ file: string; text: string }>): HelperFinding[] {
  const findings: HelperFinding[] = [];
  for (const { file, text } of files) {
    if (file === AXE_HOME) continue;
    if (!text.includes(AXE_PACKAGE) && !text.includes("AxeBuilder")) continue;
    visitTs(
      file,
      (node, source) => {
        const line = () => source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
        const first = ts.isCallExpression(node) ? node.arguments[0] : undefined;
        const imports =
          (ts.isImportDeclaration(node) &&
            ts.isStringLiteral(node.moduleSpecifier) &&
            node.moduleSpecifier.text === AXE_PACKAGE) ||
          (ts.isCallExpression(node) &&
            node.expression.kind === ts.SyntaxKind.ImportKeyword &&
            first !== undefined &&
            ts.isStringLiteralLike(first) &&
            first.text === AXE_PACKAGE);
        if (imports) {
          findings.push({
            file,
            line: line(),
            what: `imports ${AXE_PACKAGE}: audit through auditPage from ${AXE_HOME} (INC-1463)`,
            key: `${file} axe-import`,
          });
          return;
        }
        if (
          ts.isNewExpression(node) &&
          ts.isIdentifier(node.expression) &&
          node.expression.text === "AxeBuilder"
        )
          findings.push({
            file,
            line: line(),
            what: `constructs AxeBuilder: audit through auditPage from ${AXE_HOME} (INC-1463)`,
            key: `${file} axe-builder`,
          });
      },
      text,
    );
  }
  return findings;
}

const e2eFiles = () => walkFiles(["e2e"], { ext: ["ts"] });
const harnessFiles = (files: string[]) =>
  files.filter(
    (file) =>
      file.startsWith("e2e/helpers/") ||
      file === "e2e/global-setup.ts" ||
      file === "e2e/global-teardown.ts",
  );
const specs = () => e2eFiles().filter((file) => /^e2e\/[^/]+\.spec\.ts$/.test(file));

/**
 * CF-HELPERS-20 (INC-1900) — A HELPER THAT GROWS A TEST'S BUDGET KEEPS ITS GROWTH. A helper that
 * waits on the test's behalf adds the wait to the running test's budget (`inOneWindow`,
 * `withinPreviewBudget` and `afterTotpStep`: `info.setTimeout(info.timeout + …)`, their named cause
 * under G38). A fixed `test.setTimeout(n)` after the call in the same test replaces that budget and
 * throws the wait away: SPT-4 set 120 s after `inOneWindow`, and timed out three times in seven days
 * when it began in the last 150 s of a clock hour. The growers are read by definition: every function
 * an e2e/helpers module exports whose body calls `.setTimeout(` with an argument that reads
 * `.timeout`. A test that calls one sets any fixed limit before the call; a limit that reads the
 * running budget (`test.info().timeout + …`) may follow it.
 */
const GROWS_BUDGET = /\.setTimeout\(\s*[^)]*\.timeout\b/;
export function budgetGrowers(files: Array<{ file: string; text: string }>): Set<string> {
  const growers = new Set<string>();
  for (const { file, text } of files)
    visitTs(
      file,
      (node, tree) => {
        if (!ts.isFunctionDeclaration(node) || node.name === undefined || node.body === undefined)
          return;
        if (!node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) return;
        if (GROWS_BUDGET.test(codeOf(node.body.getText(tree)))) growers.add(node.name.text);
      },
      text,
    );
  return growers;
}
const FIXED_LIMIT = /\b(?:test|testInfo|test\.info\(\))\.setTimeout\(([^;\n]*)/g;
export function budgetOrderFindings(
  files: Array<{ file: string; text: string }>,
  growers: Set<string>,
): HelperFinding[] {
  const findings: HelperFinding[] = [];
  if (growers.size === 0) return findings;
  const call = new RegExp(`\\b(?:${[...growers].join("|")})\\(`);
  for (const { file, text: source } of files) {
    if (![...growers].some((name) => source.includes(`${name}(`))) continue;
    visitTs(
      file,
      (node, tree) => {
        if (
          !ts.isCallExpression(node) ||
          !/^test(?:\.(?:only|fixme|slow|fail))?$/.test(node.expression.getText(tree))
        )
          return;
        const fn = node.arguments.find((a) => ts.isArrowFunction(a) || ts.isFunctionExpression(a));
        if (fn === undefined) return;
        const body = codeOf(fn.getText(tree));
        const grown = call.exec(body);
        if (grown === null) return;
        const start = tree.getLineAndCharacterOfPosition(fn.getStart(tree)).line;
        for (const limit of body.matchAll(FIXED_LIMIT)) {
          if ((limit.index ?? 0) < grown.index || /\.timeout\b/.test(limit[1] ?? "")) continue;
          findings.push({
            file,
            line: start + lineAt(body, limit.index ?? 0),
            what: `sets a fixed time limit after ${grown[0].slice(0, -1)} grew the test's budget, which throws the helper's wait away: set it before the call (INC-1900)`,
            key: `${file} budget-order`,
          });
        }
      },
      source,
    );
  }
  return findings;
}

describe("a test does one thing one way, through the shared e2e helper", () => {
  it(
    "CF-HELPERS-1 → CF-HELPERS-3, CF-HELPERS-5 → CF-HELPERS-17 no spec declares a helper's copy, no file disables rules-of-hooks, no spec writes preferred_language but through the language module, no spec arms the language watch and only the homes name the settled attribute, no harness file writes a scratch prefix or sweeps but through the list, no harness file builds a RegExp by hand, every spec naming a picture screen measures its pictures, no spec names a project, no e2e file reads an answer's data and never its error but on the allowlist, the node mint verifies at once, no sign-out through the screen is followed by a session write before the store cleared, only the setup's one body posts the factor enrolment, only the legal helper seeds or removes the scratch legal chain, only the layout helper defines the card twin, only gotoStyle opens /dev/style, and only the one audit runs axe",
    () => {
      const files = e2eFiles();
      const findings = [
        ...copyFindings(specs(), copiedNames()),
        ...roleInsertFindings(specs()),
        ...hooksDisableFindings(files),
        ...languageWriteFindings(specs()),
        ...watchCallFindings(specs()),
        ...settledNameFindings([...files, ...walkFiles(["src"], { ext: ["ts", "tsx"] })]),
        ...scratchLiteralFindings(harnessFiles(files)),
        ...sweepReading(SWEEPERS).findings,
        ...regexpSiteFindings(harnessFiles(files)),
        ...pictureCheckFindings(specs()),
        ...projectNameFindings(specs()),
        ...droppedErrorFindings(files),
        ...mintWaitFindings(MINT_FILE, readFileSync(MINT_FILE, "utf8"), MINT_NAME),
        ...signOutWriteFindings(files.map((file) => ({ file, text: readFileSync(file, "utf8") }))),
        ...enrolmentFindings(files.map((file) => ({ file, text: readFileSync(file, "utf8") }))),
        ...legalChainFindings(files.map((file) => ({ file, text: readFileSync(file, "utf8") }))),
        ...cardTwinFindings(files),
        ...styleOpenFindings(files.map((file) => ({ file, text: readFileSync(file, "utf8") }))),
        ...axeBuilderFindings(files.map((file) => ({ file, text: readFileSync(file, "utf8") }))),
        ...stopPressFindings(files.map((file) => ({ file, text: readFileSync(file, "utf8") }))),
        ...budgetOrderFindings(
          files.map((file) => ({ file, text: readFileSync(file, "utf8") })),
          budgetGrowers(
            files
              .filter((file) => file.includes("/helpers/"))
              .map((file) => ({ file, text: readFileSync(file, "utf8") })),
          ),
        ),
      ];
      const allowances = readAllowlist(
        ALLOWLIST,
        findings.map((f) => f.key),
      );
      console.log(
        `[e2e-helpers] e2e files: ${files.length}; findings: ${findings.length}; allowances: ${allowances.size}`,
      );
      expect(files.length).toBeGreaterThan(100);
      expect(report(findings.filter((f) => !allowances.has(f.key)))).toBe("");
    },
    TREE_SCAN_MS,
  );

  it("CF-HELPERS-6 the reaper's patterns match a name under every prefix it sweeps, LIKE's `_` is escaped, and every prefix of the list is swept but the named kinds", () => {
    const { kinds, findings } = sweepReading(["e2e/global-setup.ts"]);
    expect(findings).toEqual([]);
    expect(kinds.has("role"), "INC-1104: grantScratchRole's prefix is swept").toBe(true);
    expect(unsweptKinds(kinds).sort()).toEqual(Object.keys(UNSWEPT_KINDS).sort());
    for (const kind of kinds) {
      const prefix = SCRATCH_PREFIXES[kind];
      expect(likeMatches(likePrefix(prefix), `${prefix}run-1`), kind).toBe(true);
      expect(likeMatches(likeAnywhere(prefix), `x-${prefix}run-1`), kind).toBe(true);
      expect(likeMatches(likePrefix(prefix), `x${prefix}`), kind).toBe(false);
    }
    expect(likePrefix(SCRATCH_PREFIXES.role)).toBe("e2e\\_scratch\\_role\\_%");
    expect(likeMatches(likePrefix(SCRATCH_PREFIXES.role), "e2eXscratchXroleXab")).toBe(false);
    expect(likeMatches("e2e_scratch_role_%", "e2eXscratchXroleXab"), "unescaped").toBe(true);
    expect(
      likeMatches(likePrefix(SCRATCH_PREFIXES.dash), "e2e_scratch_role_ab"),
      "INC-1104: `e2e-%` never matched a scratch role",
    ).toBe(false);
  });

  it("planted: CF-HELPERS-1 → CF-HELPERS-3, CF-HELPERS-5 → CF-HELPERS-7 each find their planted copy, disable, write, watch, attribute and RegExp", () => {
    const dir = mkdtempSync(join(tmpdir(), "e2e-helpers-"));
    try {
      const spec = join(dir, "planted.spec.ts");
      writeFileSync(
        spec,
        [
          'import { test } from "@playwright/test";',
          "async function asPerson() {}",
          "test('t', async () => {",
          "  const rpcResult = () => null;",
          "  const scratchHolder = async function () {};",
          "  // eslint-disable-next-line react-hooks/rules-of-hooks -- planted",
          "  await adminClient()",
          '    .from("profiles")',
          "    .update({",
          "      preferred_language: 'am' })",
          '    .eq("id", "x");',
          "  await adminClient()",
          '    .from("roles")',
          "    .insert({ name: roleName, display_name: roleName, priority: 1 });",
          "});",
          "async function chooseFilter() {}",
          "async function chooseInList() {}",
          "const plantedArrow = async () => {};",
          "function plantedListed() {}",
          "function plantedPrivate() {}",
          "",
        ].join("\n"),
      );
      // INC-1534: the names are read from the helper modules' exports (a declaration, an arrow held
      // in a const, a local function named in an export list), never a list typed here; a function
      // a module keeps to itself is not a name.
      const helperModule = join(dir, "planted-helper.ts");
      writeFileSync(
        helperModule,
        [
          "export async function asPerson() {}",
          "export function chooseFilter() {}",
          "export const chooseInList = async () => {};",
          "export const plantedArrow = async () => {};",
          "function inner() {}",
          "export { inner as plantedListed };",
          "function plantedPrivate() {}",
          "export const plantedValue = 1;",
          "",
        ].join("\n"),
      );
      expect([...helperExportNames([helperModule]).keys()].sort()).toEqual([
        "asPerson",
        "chooseFilter",
        "chooseInList",
        "plantedArrow",
        "plantedListed",
      ]);
      expect(
        RETIRED_NAMES.every(
          (name) => !helperExportNames(walkFiles(["e2e/helpers"], { ext: ["ts"] })).has(name),
        ),
      ).toBe(true);
      expect(roleInsertFindings([spec]).map((f) => f.line)).toEqual([13]);
      expect(copyFindings([spec], copiedNames([helperModule])).map((f) => [f.line, f.key])).toEqual(
        [
          [2, `${spec} asPerson`],
          [4, `${spec} rpcResult`],
          [5, `${spec} scratchHolder`],
          [16, `${spec} chooseFilter`],
          [17, `${spec} chooseInList`],
          [18, `${spec} plantedArrow`],
          [19, `${spec} plantedListed`],
        ],
      );
      expect(hooksDisableFindings([spec]).map((f) => f.line)).toEqual([6]);
      expect(languageWriteFindings([spec]).map((f) => f.line)).toEqual([8]);
      expect(languageWriteFindings([spec], spec)).toEqual([]);
      const clean = join(dir, "clean.spec.ts");
      writeFileSync(
        clean,
        [
          'import { asPerson } from "./helpers/door-callers";',
          "const seller = await asPerson(person);",
          "const asAnon = await seller.rpc('x');",
          'await adminClient().from("profiles").update({ display_name: "x" });',
          'await grantScratchRole(seller.id, [["legal", "view"]], roles);',
          'await adminClient().from("roles").delete().in("id", [...roles]);',
          "",
        ].join("\n"),
      );
      expect(copyFindings([clean], copiedNames([helperModule]))).toEqual([]);
      expect(roleInsertFindings([clean])).toEqual([]);
      expect(hooksDisableFindings([clean])).toEqual([]);
      expect(languageWriteFindings([clean])).toEqual([]);
      const helper = join(dir, "planted-helper.ts");
      writeFileSync(
        helper,
        [
          'import { matcher } from "./ui";',
          "export const a = new RegExp(`^${label}$`);",
          "export const b = RegExp(label, 'i');",
          "export const c = matcher('i')`^${label}$`;",
          "export const d = /^literal$/;",
          "",
        ].join("\n"),
      );
      expect(regexpSiteFindings([helper]).map((f) => f.line)).toEqual([2, 3]);
      expect(regexpSiteFindings([clean])).toEqual([]);
      const waits = join(dir, "waits.spec.ts");
      writeFileSync(
        waits,
        [
          'import { watchAccountLanguage } from "./helpers/ui";',
          "const account = watchAccountLanguage(page);",
          "await consumeAccountLanguage (page);",
          'await expect(page.locator("html")).toHaveAttribute("data-lang-settled", "1");',
          'document.documentElement.dataset["langSettled"] = "1";',
          "// switchLanguage waits for the page",
          "",
        ].join("\n"),
      );
      expect(watchCallFindings([waits]).map((f) => f.line)).toEqual([2, 3]);
      expect(settledNameFindings([waits]).map((f) => f.line)).toEqual([4, 5]);
      expect(
        settledNameFindings([...SETTLED_HOMES, "e2e/helpers/ui.ts"]),
        "the homes may name it",
      ).toEqual([]);
      expect(watchCallFindings([clean])).toEqual([]);
      expect(
        harnessFiles([
          "e2e/helpers/x.ts",
          "e2e/global-setup.ts",
          "e2e/global-teardown.ts",
          "e2e/x.spec.ts",
        ]),
      ).toEqual(["e2e/helpers/x.ts", "e2e/global-setup.ts", "e2e/global-teardown.ts"]);
      const maker = join(dir, "planted-maker.ts");
      writeFileSync(
        maker,
        [
          'import { likePrefix, SCRATCH_PREFIXES } from "./scratch";',
          'import migrationPreflight from "../scripts/e2e-migration-preflight";',
          "export const a = `e2e_scratch_role_${letters}`;",
          'export const b = "e2e-cat-";',
          "export const c = `e2e+${id}@x`;",
          "export const d = /(^|-)e2e[_-]/;",
          'export const e = "E2E-Scratch-QM";',
          'export const f = ["zxx", "zxy-mo"];',
          'export const g = "e2e%";',
          "export const pool = `e2e-pool-${lane}`;",
          'export const reason = "e2e_pool_reset";',
          'export const tag = "[e2e:setup] e2e scratch listing";',
          "export const h = `${SCRATCH_PREFIXES.role}${letters}`;",
          'export const words = ["maintenance_prune_e2e_audit", "__ethio-e2e-injected"];',
          'export const prose = "scratch reviews go with their e2e- document";',
          "export const proof = `default/e2e-proof-${id}`;",
          "",
        ].join("\n"),
      );
      expect(scratchLiteralFindings([maker]).map((f) => f.line)).toEqual([
        3, 4, 5, 6, 7, 8, 8, 9, 16,
      ]);
      expect(scratchLiteralFindings([SCRATCH_HOME]), "the list is the home").toEqual([]);
      const sweeper = join(dir, "planted-sweeper.ts");
      writeFileSync(
        sweeper,
        [
          'await db.from("roles").select("id").like("name", "e2e-%");',
          'await db.from("roles").select("id").not("slug", "like", `${p}%`);',
          'await db.from("roles").select("id").ilike("name", likePrefix("e2e_"));',
          'await db.from("a").select("id").like("slug", likePrefix(SCRATCH_PREFIXES.dash));',
          'await db.from("a").select("id").not("slug", "like", likeAnywhere(SCRATCH_PREFIXES.user));',
          "for (const prefix of [SCRATCH_PREFIXES.dash, SCRATCH_PREFIXES.role])",
          '  await db.from("roles").select("id").like("name", likePrefix(prefix));',
          "for (const prefix of FENCE_PREFIX_LIST)",
          '  await db.from("t").delete().like("lang_code", likePrefix(prefix));',
          "for (const prefix of names)",
          '  await db.from("t").delete().like("lang_code", likePrefix(prefix));',
          'await db.from("t").select("id").eq("slug", "e2e-x").not("id", "in", "(1)");',
          "",
        ].join("\n"),
      );
      const reading = sweepReading([sweeper]);
      expect(reading.findings.map((f) => f.line)).toEqual([1, 2, 3, 11]);
      expect([...reading.kinds].sort()).toEqual(
        ["dash", "fenceApprove", "fenceBulk", "role", "user"].sort(),
      );
      expect(unsweptKinds(new Set(["dash"]))).toContain("role");
      expect(unsweptKinds(new Set(["dash"]))).not.toContain("category");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("planted: CF-HELPERS-8 and CF-HELPERS-9 find a picture screen never measured and a project's name, and pass the helpers", () => {
    const dir = mkdtempSync(join(tmpdir(), "e2e-helpers-pictures-"));
    try {
      const bare = join(dir, "bare.spec.ts");
      writeFileSync(
        bare,
        [
          'import { test } from "./fixtures";',
          "test('t', async ({ page }, testInfo) => {",
          '  test.skip(testInfo.project.name !== "desktop-1280", "one width");',
          "  await page.getByTestId(`my-listing-${id}-picture`).waitFor();",
          "  const wide = testInfo.project.name === 'webkit-1280';",
          "  const tag = `scratch-${testInfo.project.name}`;",
          "});",
          "",
        ].join("\n"),
      );
      const measured = join(dir, "measured.spec.ts");
      writeFileSync(
        measured,
        [
          'import { test } from "./fixtures";',
          'import { layoutOf } from "./helpers/layout";',
          'import { expectPicturesFit } from "./helpers/pictures";',
          "test('t', async ({ page }) => {",
          '  test.skip(layoutOf(page) !== "desktop", "one layout");',
          '  await expectPicturesFit(page, page.getByTestId("gallery-main"));',
          "});",
          "",
        ].join("\n"),
      );
      expect(pictureCheckFindings([bare, measured]).map((f) => [f.line, f.key])).toEqual([
        [4, `${bare} expectPicturesFit`],
      ]);
      expect(projectNameFindings([bare, measured]).map((f) => [f.line, f.key])).toEqual([
        [3, `${bare} project-name`],
        [5, `${bare} project-name`],
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("planted: CF-HELPERS-10 finds each form of a read that drops its error, keys a file by its count, and passes a read of the error", () => {
    const dir = mkdtempSync(join(tmpdir(), "e2e-helpers-dropped-"));
    try {
      const dropping = join(dir, "dropping.spec.ts");
      writeFileSync(
        dropping,
        [
          "export async function plants(supabase: Client, page: Page) {",
          '  const { data } = await supabase.from("t").select("id");',
          '  const { count } = await supabase.from("t").select("id", { count: "exact" });',
          '  const rows = (await supabase.rpc("f")).data;',
          '  const held = await supabase.from("t").select("id");',
          "  void held.data;",
          '  await supabase.from("t").select("id").then(({ data: rows2 }) => rows2);',
          "}",
          "",
        ].join("\n"),
      );
      const reading = join(dir, "reading.spec.ts");
      writeFileSync(
        reading,
        [
          "export async function reads(supabase: Client, answerOf: (x: unknown) => void) {",
          '  const { data, error } = await supabase.from("t").select("id");',
          "  if (error) throw new Error(`reads: ${error.message}`);",
          '  const held = await supabase.from("t").select("id");',
          "  if (held.error) throw new Error(held.error.message);",
          "  void held.data;",
          '  const passed = await supabase.from("t").select("id");',
          "  void passed.data;",
          "  answerOf(passed);",
          '  const { other } = await supabase.from("t").select("id");',
          '  const { data: shaped, error: refused } = await supabase.rpc("f");',
          "  void [data, other, shaped, refused];",
          "}",
          "",
        ].join("\n"),
      );
      expect(droppedErrorFindings([dropping, reading]).map((f) => [f.line, f.key])).toEqual([
        [2, `${dropping} drops-error (5)`],
        [3, `${dropping} drops-error (5)`],
        [4, `${dropping} drops-error (5)`],
        [5, `${dropping} drops-error (5)`],
        [7, `${dropping} drops-error (5)`],
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("planted: CF-HELPERS-11 refuses the mint at 5cfe8b0c2 (its code-step wait) and a timer before the first verify, and passes the mint today", () => {
    const base = readFileSync("scripts/fixtures/e2e-helpers/aal2-session-5cfe8b0c2.ts.txt", "utf8");
    const planted = mintWaitFindings(MINT_FILE, base, MINT_NAME);
    expect(planted.map((f) => f.what)).toEqual([
      "aal2Session awaits `untilUnusedStep` before its first verify request (DEC-488): verify at once",
    ]);
    const timer = base.replace(
      "  let verified",
      "  setTimeout(() => undefined, 1);\n  let verified",
    );
    expect(mintWaitFindings(MINT_FILE, timer, MINT_NAME).map((f) => f.what)).toContain(
      "aal2Session sets a timer before its first verify request (DEC-488): verify at once",
    );
    expect(
      mintWaitFindings(MINT_FILE, "export async function other() {}\n", MINT_NAME).map(
        (f) => f.what,
      ),
    ).toEqual(["no function aal2Session to read"]);
    expect(mintWaitFindings(MINT_FILE, readFileSync(MINT_FILE, "utf8"), MINT_NAME)).toEqual([]);
  });

  it("planted: CF-HELPERS-12 refuses staff-factor.ts at 5cfe8b0c2 (a session written after the sign-out with no wait), and passes the helper today", () => {
    const base = readFileSync("scripts/fixtures/e2e-helpers/staff-factor-5cfe8b0c2.ts.txt", "utf8");
    const file = "e2e/helpers/staff-factor.ts";
    expect(signOutWriteFindings([{ file, text: base }]).map((f) => [f.line, f.key])).toEqual([
      [155, `${file} sign-out-write`],
    ]);
    expect(signOutWriteFindings([{ file, text: readFileSync(file, "utf8") }])).toEqual([]);
    const formOnly = [
      "export async function switchPersona(page: Page) {",
      "  await signOutViaUi(page);",
      "  await signIn(page, email, password);",
      "}",
    ].join("\n");
    expect(signOutWriteFindings([{ file: "e2e/planted.spec.ts", text: formOnly }])).toEqual([]);
  });

  it("planted: CF-HELPERS-13 refuses staff-factor.ts at 3c9086dc0 (an enrolment body of its own), and passes every e2e file today", () => {
    const base = readFileSync("scripts/fixtures/e2e-helpers/staff-factor-3c9086dc0.ts.txt", "utf8");
    const file = "e2e/helpers/staff-factor.ts";
    expect(enrolmentFindings([{ file, text: base }]).map((f) => [f.line, f.key])).toEqual([
      [80, `${file} factor-enrolment`],
    ]);
    const home = { file: ENROLMENT_HOME, text: 'await authFetch("/factors", { method: "POST" });' };
    expect(enrolmentFindings([home])).toEqual([]);
    const challenge = { file, text: "await authFetch(`/factors/${id}/challenge`, init);" };
    expect(enrolmentFindings([challenge])).toEqual([]);
    const commented = { file, text: '// authFetch("/factors", init)\n' };
    expect(enrolmentFindings([commented])).toEqual([]);
    for (const path of e2eFiles())
      expect(enrolmentFindings([{ file: path, text: readFileSync(path, "utf8") }]), path).toEqual(
        [],
      );
  });

  it("planted: CF-HELPERS-14 refuses legal-accept.spec.ts at 3c9086dc0 (its own seed and destroy), and passes every e2e file today", () => {
    const base = readFileSync("scripts/fixtures/e2e-helpers/legal-accept-3c9086dc0.ts.txt", "utf8");
    const file = "e2e/legal-accept.spec.ts";
    expect(legalChainFindings([{ file, text: base }]).map((f) => [f.line, f.key])).toEqual(
      [50, 54, 57, 60, 74, 90].map((line) => [line, `${file} legal-chain`]),
    );
    const home = {
      file: LEGAL_HOME,
      text: 'await client.from("legal_documents").delete().in("id", ids);',
    };
    expect(legalChainFindings([home])).toEqual([]);
    // ruling 2 (DEC-596): the binding the specs import writes nothing itself, and the market's remover
    // reaches the home by a call, its own deletes by the market's code being no part of the chain
    const binding = {
      file: "e2e/helpers/legal-scratch.ts",
      text: 'await adminClient().from("legal_documents").delete().in("id", ids);',
    };
    expect(legalChainFindings([binding]).map((f) => [f.line, f.key])).toEqual([
      [1, "e2e/helpers/legal-scratch.ts legal-chain"],
    ]);
    const remover = {
      file: "e2e/helpers/scratch-market-rows.ts",
      text: [
        'await removeMarketLegalChain(supabase, "l2b", code);',
        'await supabase.from("legal_acceptances").delete().eq("home_country_code", code);',
      ].join("\n"),
    };
    expect(legalChainFindings([remover])).toEqual([]);
    const byUser = { file, text: 'await c.from("legal_acceptances").delete().eq("user_id", id);' };
    expect(legalChainFindings([byUser]), "a delete by user is the pool's reset").toEqual([]);
    const reads = {
      file,
      text: 'await c.from("legal_versions").select("id").eq("document_id", d);',
    };
    expect(legalChainFindings([reads]), "a read is not the chain").toEqual([]);
    const commented = { file, text: '// c.from("legal_versions").delete().in("id", ids)\n' };
    expect(legalChainFindings([commented])).toEqual([]);
    const noticeByVersion = {
      file,
      text: 'await c.from("legal_notices").delete().in("version_id", ids);',
    };
    expect(legalChainFindings([noticeByVersion]).map((f) => f.line)).toEqual([1]);
    for (const path of e2eFiles())
      expect(legalChainFindings([{ file: path, text: readFileSync(path, "utf8") }]), path).toEqual(
        [],
      );
  });

  it("planted: CF-HELPERS-15 refuses admin-guides.spec.ts at b355cbe00 (its own isCardTwin) and admin-services.spec.ts at 6493ccfff (its rule inline), and passes every e2e file today", () => {
    // e2e/admin-guides.spec.ts at b355cbe00, lines 67 to 70, as `git show` prints them.
    const base = [
      "const TWIN_BOUNDARY = 1024;",
      "function isCardTwin(page: Page) {",
      "  return (page.viewportSize()?.width ?? TWIN_BOUNDARY) < TWIN_BOUNDARY;",
      "}",
      "",
    ].join("\n");
    const dir = mkdtempSync(join(tmpdir(), "cf-helpers-15-"));
    try {
      const planted = join(dir, "admin-guides.spec.ts");
      writeFileSync(planted, base);
      expect(cardTwinFindings([planted]).map((f) => [f.line, f.key])).toEqual([
        [2, `${planted} isCardTwin`],
      ]);
      const arrow = join(dir, "arrow.spec.ts");
      writeFileSync(
        arrow,
        "const isCardTwin = (page: Page) => (page.viewportSize()?.width ?? 1280) < 1280;\n",
      );
      expect(cardTwinFindings([arrow]).map((f) => f.line)).toEqual([1]);
      const caller = join(dir, "caller.spec.ts");
      writeFileSync(
        caller,
        'import { isCardTwin } from "./helpers/layout";\nconst card = isCardTwin(page, 1024);\n',
      );
      expect(cardTwinFindings([caller]), "a caller is not a definition").toEqual([]);
      expect(cardTwinFindings([CARD_TWIN_HOME]), "the helper is the one body").toEqual([]);

      // Widened (cursor-bundle-8c-3c, INC-1336's remainder): e2e/admin-services.spec.ts at
      // 6493ccfff, its lines 285 to 289, as `git show` prints them.
      const inline = join(dir, "admin-services.spec.ts");
      writeFileSync(
        inline,
        [
          "    const cards = (page.viewportSize()?.width ?? 1024) < 1024;",
          "    // Bundle 13 turn 14 — the spend by day below is a table too: the features' table is named by its caption.",
          "    const surface: Locator = cards",
          '      ? page.getByTestId("data-table-cards")',
          '      : page.getByRole("table", { name: en["admin.ai.caption"] });',
          "",
        ].join("\n"),
      );
      expect(cardTwinFindings([inline]).map((f) => [f.line, f.key])).toEqual([
        [1, `${inline} inline twin`],
      ]);
      const forms = join(dir, "forms.spec.ts");
      writeFileSync(
        forms,
        [
          'const twin = (page.viewportSize()?.width ?? 1280) < 1280 ? "-card" : "";',
          "const wide = (page.viewportSize()?.width ?? 1024) >= TWIN_BOUNDARY;",
          "const row = wide ? `row-${id}` : `row-${id}-card`;",
          "const phone = (page.viewportSize()?.width ?? 1280) < 768;",
          'const menu = phone ? page.getByTestId("menu-sheet") : page.getByTestId("menu-rail");',
          "function isPhone(page: Page) {",
          "  return (page.viewportSize()?.width ?? 1280) < 768;",
          "}",
          "const card = isCardTwin(page, 1024);",
          'const pick = card ? "data-table-cards" : "table";',
          "",
        ].join("\n"),
      );
      expect(
        cardTwinFindings([forms]).map((f) => f.line),
        "a twin picked inline, or by a name a conditional reads; never a layout check or the helper",
      ).toEqual([1, 2]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
    expect(cardTwinFindings(e2eFiles())).toEqual([]);
  });

  it("planted: CF-HELPERS-17 refuses house-style.spec.ts at 0866d9756 (its own axe), and passes auditPage's own body and every e2e file today", () => {
    // e2e/house-style.spec.ts at 0866d9756, lines 1 and 22, as `git show` prints them.
    const base = [
      'import AxeBuilder from "@axe-core/playwright";',
      "  const result = await new AxeBuilder({ page }).analyze();",
      "",
    ].join("\n");
    const file = "e2e/house-style.spec.ts";
    expect(axeBuilderFindings([{ file, text: base }]).map((f) => [f.line, f.key])).toEqual([
      [1, `${file} axe-import`],
      [2, `${file} axe-builder`],
    ]);
    // e2e/helpers/a11y.ts: its import and auditPage's own axe run (the body cut to that line).
    const body = [
      'import AxeBuilder from "@axe-core/playwright";',
      "export async function auditPage(page: Page, name: string, where: string): Promise<A11yAnswer> {",
      "  await settled(page);",
      "  const result = await new AxeBuilder({ page }).analyze();",
      "}",
      "",
    ].join("\n");
    expect(axeBuilderFindings([{ file: AXE_HOME, text: body }])).toEqual([]);
    expect(
      axeBuilderFindings([{ file: "e2e/planted.spec.ts", text: body }]).map((f) => f.line),
      "the same body in another file runs a second audit",
    ).toEqual([1, 4]);
    const forms = [
      'const { default: Axe } = await import("@axe-core/playwright");',
      'await auditPage(page, "home", "mobile"); // new AxeBuilder({ page })',
      'const word = "@axe-core/playwright";',
      "",
    ].join("\n");
    expect(
      axeBuilderFindings([{ file: "e2e/forms.spec.ts", text: forms }]).map((f) => f.line),
      "a dynamic import is an import; a comment and a string are not",
    ).toEqual([1]);
    expect(
      axeBuilderFindings(
        e2eFiles().map((path) => ({ file: path, text: readFileSync(path, "utf8") })),
      ),
    ).toEqual([]);
  });

  it("planted: CF-HELPERS-16 refuses dark-cards.spec.ts at 0efc30475 (a bare open of /dev/style), and passes gotoStyle's own body and every e2e file today", () => {
    // e2e/dark-cards.spec.ts at 0efc30475, lines 20 and 21, as `git show` prints them.
    const base = [
      '    await gotoReady(page, "/dev/style");',
      '    const grid = page.getByTestId("style-dark-cards");',
      "",
    ].join("\n");
    const file = "e2e/dark-cards.spec.ts";
    expect(styleOpenFindings([{ file, text: base }]).map((f) => [f.line, f.key])).toEqual([
      [1, `${file} dev-style-open`],
    ]);
    // e2e/helpers/ui.ts at 0efc30475, lines 325 and 326: the helper's own opening is the one body
    // (its closing brace added).
    const body = [
      "export async function gotoStyle(page: Page) {",
      '  await gotoReady(page, "/dev/style");',
      "}",
      "",
    ].join("\n");
    expect(styleOpenFindings([{ file: STYLE_OPEN_HOME, text: body }])).toEqual([]);
    expect(
      styleOpenFindings([{ file: "e2e/planted.spec.ts", text: body }]).map((f) => f.line),
      "the same body in another file is a bare open",
    ).toEqual([2]);
    const forms = [
      'await page.goto("/dev/style");',
      "await page.goto(`/dev/style?lang=am`);",
      'await gotoReady(page, "/dev/style#grid");',
      "await gotoReady(page, `/dev/style${query}`);",
      'await gotoReady(page, "/dev/styles");',
      'await gotoReady(page, "/dev/primitives");',
      'await gotoStyle(page); // gotoReady(page, "/dev/style")',
      "",
    ].join("\n");
    expect(
      styleOpenFindings([{ file: "e2e/forms.spec.ts", text: forms }]).map((f) => f.line),
      "a goto, a query, a hash and a template's head are opens; another path, the helper and a comment are not",
    ).toEqual([1, 2, 3, 4]);
    expect(
      styleOpenFindings(
        e2eFiles().map((path) => ({ file: path, text: readFileSync(path, "utf8") })),
      ),
    ).toEqual([]);
  });

  it("CF-HELPERS-18 the setup's reaper sweeps the storage purge queue by the scratch key prefix, and a setup without the line, or with another filter, fails", () => {
    const setup = "e2e/global-setup.ts";
    expect(queueSweepFindings(setup, readFileSync(setup, "utf8"))).toEqual([]);
    const sweep = (filters: string) =>
      `await supabase.from("storage_purges").delete()${filters}.select("id");`;
    const whole =
      '.like("key", likePrefix(SCRATCH_PREFIXES.dash)).eq("attempts", 0).lt("created_at", cutoff)';
    expect(queueSweepFindings(setup, sweep(whole))).toEqual([]);
    for (const planted of [
      "",
      sweep(".lt('created_at', cutoff)"),
      sweep('.like("key", likePrefix(SCRATCH_PREFIXES.dash)).lt("created_at", cutoff)'),
      sweep('.like("key", "e2e-%").eq("attempts", 0).lt("created_at", cutoff)'),
      `// ${sweep(whole)}`,
    ])
      expect(queueSweepFindings(setup, planted).map((f) => f.key)).toEqual([
        `${setup} storage_purges`,
      ]);
  });

  it("planted: CF-HELPERS-20 finds a fixed time limit set after a helper grew the test's budget, passes one set before it or one that reads the running budget, and reads the three growers from the helpers", () => {
    const helper = [
      'import { test } from "../fixtures";',
      "export async function waitAWindow(): Promise<void> {",
      "  const info = test.info();",
      "  if (info.timeout > 0) info.setTimeout(info.timeout + 5_000);",
      "}",
      "export function fixedOnly(): void {",
      "  test.setTimeout(5_000);",
      "}",
    ].join("\n");
    const growers = budgetGrowers([{ file: "e2e/helpers/planted.ts", text: helper }]);
    expect([...growers]).toEqual(["waitAWindow"]);
    const spec = (body: string) =>
      ['import { test } from "./fixtures";', 'test("S a", async () => {', body, "});"].join("\n");
    const read = (body: string) =>
      budgetOrderFindings([{ file: "e2e/planted.spec.ts", text: spec(body) }], growers).map((f) => [
        f.line,
        f.key,
      ]);
    // SPT-4's order before INC-1900's fix
    expect(read("await waitAWindow();\ntest.setTimeout(120_000);")).toEqual([
      [4, "e2e/planted.spec.ts budget-order"],
    ]);
    expect(read("await waitAWindow();\ntest.info().setTimeout(90_000);")).toEqual([
      [4, "e2e/planted.spec.ts budget-order"],
    ]);
    expect(read("test.setTimeout(120_000);\nawait waitAWindow();")).toEqual([]);
    expect(read("await waitAWindow();\ntest.setTimeout(test.info().timeout + 60_000);")).toEqual(
      [],
    );
    expect(read("await waitAWindow();\n// test.setTimeout(120_000);")).toEqual([]);
    expect(read("await fixedOnly();\ntest.setTimeout(120_000);")).toEqual([]);
    // the growers by definition, read from the real helpers
    const real = budgetGrowers(
      walkFiles(["e2e/helpers"], { ext: ["ts"] }).map((file) => ({
        file,
        text: readFileSync(file, "utf8"),
      })),
    );
    for (const name of ["inOneWindow", "withinPreviewBudget", "afterTotpStep"])
      expect(real.has(name), name).toBe(true);
  });

  it("CF-HELPERS-19 a test that presses the emergency stop is @global-state and runs in one layout; a list of doors it only sees refused, and a commented press, are none", () => {
    const test = (head: string, body: string) =>
      [
        'import { test } from "./fixtures";',
        `test(${head}, async ({ request: _request }, testInfo) => {`,
        body,
        "});",
      ].join("\n");
    const press = 'await stopper.staff.rpc("admin_stop_screening", { p_reason: "x" });';
    const once = 'test.skip(projectLayoutOf(testInfo) !== "desktop", "one layout");';
    const read = (text: string) => stopPressFindings([{ file: "e2e/planted.spec.ts", text }]);
    expect(read(test('"S a", { tag: "@global-state" }', `${once}\n${press}`))).toEqual([]);
    for (const planted of [
      test('"S b", { tag: "@global-state" }', press),
      test('"S c"', `${once}\n${press}`),
      test(
        '"S d", { tag: "@global-state" }',
        `test.skip(layoutOf(page) !== "desktop", "x");\n${press}`,
      ),
    ])
      expect(read(planted).map((f) => [f.line, f.key])).toEqual([
        [2, "e2e/planted.spec.ts stop-press"],
      ]);
    // doors listed to be seen refused, and a press in a comment, are not a press
    expect(
      read(
        test('"S e"', 'for (const door of ["admin_stop_screening"]) await member.rpc(door, {});'),
      ),
    ).toEqual([]);
    expect(read(test('"S f"', `// ${press}`))).toEqual([]);
    // INC-1595: a press through the screen, by its click or by its wait for the door's response
    const click = 'await confirmation.getByTestId("safety-stop-confirm-go").click();';
    const wait =
      'const answered = page.waitForResponse((r) => r.url().includes("/rest/v1/rpc/admin_stop_screening"));';
    for (const planted of [
      test('"S g", { tag: "@global-state" }', click),
      test('"S h", { tag: "@global-state" }', wait),
    ])
      expect(read(planted).map((f) => [f.line, f.key])).toEqual([
        [2, "e2e/planted.spec.ts stop-press"],
      ]);
    expect(read(test('"S i", { tag: "@global-state" }', `${once}\n${click}`))).toEqual([]);
    expect(
      read(test('"S j"', 'await page.getByTestId("safety-stop-open-confirm").click();')),
    ).toEqual([]);
    for (const file of ["e2e/screening-pipeline.spec.ts", "e2e/admin-services.spec.ts"])
      expect(stopPressFindings([{ file, text: readFileSync(file, "utf8") }])).toEqual([]);
  });

  it("CF-HELPERS-14 the setup's error-report sweep reads the tags the two specs build", () => {
    const tag = (path: string) => {
      const text = readFileSync(path, "utf8");
      const found = /`\$\{SCRATCH_PREFIXES\.dash\}(erb|erep)`/.exec(text);
      return found === null ? null : `${SCRATCH_PREFIXES.dash}${found[1]}`;
    };
    expect(tag("e2e/admin-errors.spec.ts")).toBe(SCRATCH_PREFIXES.errorReportStaff);
    expect(tag("e2e/error-reports.spec.ts")).toBe(SCRATCH_PREFIXES.errorReportSender);
  });

  it("CF-HELPERS-8 the geometry check: INC-1121's 80 × 480 drawn box in an 80 × 60 frame fails with its sizes; fitting pictures pass", () => {
    const frame = { left: 0, top: 0, width: 80, height: 60 };
    const picture = (over: Partial<PictureMeasure>): PictureMeasure => ({
      testId: "my-listing-x-picture",
      src: "https://x.example/card.jpg",
      loaded: true,
      natural: { width: 360, height: 480 },
      content: frame,
      fit: "cover",
      position: "50% 50%",
      frame: { fit: "cover", box: frame },
      ...over,
    });
    const fits = (pictures: PictureMeasure[], failed: string[] = [], atLeast = 1) =>
      pictureFitProblems({ pictures, failed }, atLeast);

    const sliver = fits([picture({ content: { left: 0, top: 0, width: 80, height: 480 } })]);
    expect(sliver).toEqual([
      "my-listing-x-picture: the image's box overflows its frame — natural 360×480, drawn 80×480, frame 80×60 (https://x.example/card.jpg)",
      "my-listing-x-picture: a cropped picture does not fill its frame — natural 360×480, drawn 80×480, frame 80×60 (https://x.example/card.jpg)",
    ]);
    expect(fits([picture({})])).toEqual([]);

    // A whole picture: a square in a 4:3 box touches top and bottom; drawn wide it fails.
    const contain = { fit: "contain", frame: { fit: "contain", box: frame } };
    expect(fits([picture({ ...contain, natural: { width: 512, height: 512 } })])).toEqual([]);
    expect(
      fits([picture({ ...contain, fit: "fill", natural: { width: 512, height: 512 } })]).map(
        (line) => line.split(" — ")[0],
      ),
    ).toEqual([
      "my-listing-x-picture: drawn with object-fit fill, its frame says contain",
      "my-listing-x-picture: a whole picture is drawn out of its ratio",
    ]);
    // The QR's padding: the content box inside the frame, the picture whole inside it.
    const padded = { left: 9, top: 9, width: 182, height: 182 };
    const qr = { left: 1, top: 1, width: 198, height: 198 };
    expect(
      fits([
        picture({
          fit: "contain",
          natural: { width: 200, height: 200 },
          content: padded,
          frame: { fit: "contain", box: qr },
        }),
      ]),
    ).toEqual([]);
    // The gallery's object-top: a wide photo at the top of its 4:3 frame still fits.
    expect(
      fits([picture({ ...contain, natural: { width: 1600, height: 900 }, position: "50% 0%" })]),
    ).toEqual([]);

    expect(fits([picture({ loaded: false, natural: { width: 0, height: 0 } })])[0]).toMatch(
      /^my-listing-x-picture: never loaded — /,
    );
    expect(fits([picture({ frame: null })])[0]).toMatch(/drawn outside Picture/);
    expect(fits([], ["gallery-main"])).toEqual([
      "0 picture(s) measured, at least 1 expected",
      "gallery-main: the failed-load state is showing",
    ]);
    expect(fits([], [], 0)).toEqual([]);
  });
});
