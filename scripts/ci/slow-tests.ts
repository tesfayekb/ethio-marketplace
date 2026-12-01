/**
 * INC-1394's prevention (cursor bundle C5, Part B) — NO COMPONENT TEST RUNS NEAR ITS TIMEOUT.
 *
 * A component test that passes only because it finished just inside its timeout fails CI before
 * luck runs out (UFA-71 in monetisation-page-states.test.tsx was the case). ci.yml's
 * component-test job writes vitest's own JSON report (`--reporter=json --outputFile.json=<path>`,
 * beside the reporter the job uses today) and runs this file on it.
 *
 * THE TWO LIMITS (DEC-535, cursor bundle C5 ruling 3): a test FAILS this check when its measured
 * time is MORE than FAIL_FRACTION = 0.8 of the timeout it runs under (the test INC-1394 names: one
 * that passes only because it finished just inside its timeout); a test past WARN_FRACTION = 0.5
 * and not past 0.8 is REPORTED (one `::warning` line each, one summary line) and does not fail.
 * The numbers come from two CI runs of ONE code tree: run 46524254177 named no test past half of
 * its timeout and run 46526045270 named twelve, vitest taking 13 min 9 s against 8 min 11 s — a
 * wall-clock gate at half of a timeout follows the runner, so half cannot be the gate. HOW IT
 * MEASURES: the `duration` in milliseconds vitest's report gives each test (its own run, its
 * hooks included).
 *
 * THE TIMEOUT A TEST RUNS UNDER (ruling 2): vitest's JSON report carries none, so it is read per
 * test from the test's file. The script finds the `it` / `test` call whose title literal equals
 * the report's last title segment. If more than one call has that title, or the title is built and
 * not a literal, the file's LARGEST declared timeout stands. A call's declaration is its third
 * argument, or the `timeout` of an options object given as its second or third. It is evaluated
 * when it is a numeric literal (`_` separators included), an identifier bound to one in the file
 * or exported by scripts/conformance/kit.ts (TREE_SCAN_MS) and imported from it, or a product or
 * sum of these; anything else is a ReportError naming the file and line, never a guess. A call
 * that declares none runs under, in this order: the nearest enclosing `describe(…, { timeout })`
 * (or its third argument), a `vi.setConfig({ testTimeout })` of the file, vitest.config.ts's
 * `testTimeout`, vitest's own default (VITEST_DEFAULT_TIMEOUT_MS). A `timeout:` inside a process
 * call's options (`spawnSync`, `execSync`) or a Testing Library query's is not read: only calls of
 * `it` / `test` / `describe` / `suite` and `vi.setConfig` are. A report entry that carries its own
 * `timeout` (a later vitest may) wins over all of these.
 *
 * A test past the FAIL limit and named in scripts/conformance/slow-tests-allowlist.txt
 * (`<file> > <name> | <its milliseconds and limit> | <until>`, read by kit.ts's allowlist reader;
 * a line is stale only when its test is no longer in the report, never because a run came in under
 * the limit) is named as allowed and does not fail; the allowlist is read for the FAIL limit only,
 * a warning needs no line. A report that cannot be read, has a shape this
 * file does not know, holds no timed test, names a test file that cannot be read, or has a
 * declaration this file cannot evaluate is a failure of its own (exit 2), never a pass.
 *
 * Usage: `bun scripts/ci/slow-tests.ts <report.json> [allowlist]` — exit 0 (no test past the FAIL
 * limit, or each allowed; the warned ones printed), 1 (a test past it: file, name and milliseconds
 * named), 2 (the report is unusable).
 */
import { existsSync, readFileSync } from "node:fs";
import { isAbsolute, join, relative } from "node:path";

import ts from "typescript";

import { errorText } from "../../src/lib/error-text";
import { readAllowlist, visitTs } from "../conformance/kit";

/** A test FAILS the step when it runs past this fraction of its timeout (DEC-535). */
export const FAIL_FRACTION = 0.8;
/** A test past this fraction and not past FAIL_FRACTION is warned about, never failed (DEC-535). */
export const WARN_FRACTION = 0.5;
/**
 * Vitest's own default `testTimeout` where vitest.config.ts sets none: 5_000 ms, 15_000 ms only
 * with the browser mode on (https://vitest.dev/config/testtimeout; node_modules/vitest's config
 * resolver: `testTimeout ??= browser.enabled ? 15e3 : 5e3`).
 */
export const VITEST_DEFAULT_TIMEOUT_MS = 5000;
/** The allowlist this check and its test read. */
export const ALLOWLIST = "scripts/conformance/slow-tests-allowlist.txt";
/** The module whose exported numbers a test file may name as its timeout (relative to the root). */
export const KIT = "scripts/conformance/kit.ts";

/** Where a test's timeout came from. */
export type TimeoutSource =
  | "report"
  | "own call"
  | "describe"
  | "setConfig"
  | "file's largest"
  | "configured";

export interface Timed {
  file: string;
  name: string;
  ms: number;
  timeout: number;
  source: TimeoutSource;
}

/** A report this file cannot judge (the exit code 2 class). */
export class ReportError extends Error {}

type Scope = {
  /** The file's own const declarations, by name. */
  consts: ReadonlyMap<string, ts.Expression>;
  /** Numbers the file imports from kit.ts, by local name. */
  imported: ReadonlyMap<string, number>;
};

/** The number a declaration of a timeout names: a literal, a sum or product of them, or a const. */
function numberOf(node: ts.Expression, scope: Scope, depth = 0): number | undefined {
  if (depth > 8) return undefined;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (ts.isParenthesizedExpression(node)) return numberOf(node.expression, scope, depth + 1);
  if (ts.isIdentifier(node)) {
    const bound = scope.consts.get(node.text);
    if (bound !== undefined) return numberOf(bound, scope, depth + 1);
    return scope.imported.get(node.text);
  }
  if (
    ts.isBinaryExpression(node) &&
    (node.operatorToken.kind === ts.SyntaxKind.AsteriskToken ||
      node.operatorToken.kind === ts.SyntaxKind.PlusToken)
  ) {
    const left = numberOf(node.left, scope, depth + 1);
    const right = numberOf(node.right, scope, depth + 1);
    if (left === undefined || right === undefined) return undefined;
    return node.operatorToken.kind === ts.SyntaxKind.AsteriskToken ? left * right : left + right;
  }
  return undefined;
}

/** vitest.config.ts's `testTimeout` (read from its text, as the files' declarations are), else vitest's own default. */
export function configuredTimeout(file = "vitest.config.ts", text?: string): number {
  const held: { value?: number } = {};
  const none: Scope = { consts: new Map(), imported: new Map() };
  visitTs(
    file,
    (node) => {
      if (
        ts.isPropertyAssignment(node) &&
        ts.isIdentifier(node.name) &&
        node.name.text === "testTimeout"
      )
        held.value = numberOf(node.initializer, none);
    },
    text,
  );
  return held.value !== undefined && held.value > 0 ? held.value : VITEST_DEFAULT_TIMEOUT_MS;
}

/** The FAIL limit, in milliseconds, of a test that runs under `timeout`. */
export function failLimitFor(timeout: number): number {
  return timeout * FAIL_FRACTION;
}

/** The WARN limit, in milliseconds, of a test that runs under `timeout`. */
export function warnLimitFor(timeout: number): number {
  return timeout * WARN_FRACTION;
}

const TEST_ROOTS: ReadonlySet<string> = new Set(["it", "test"]);
const GROUP_ROOTS: ReadonlySet<string> = new Set(["describe", "suite"]);

/** The identifier a call's callee starts from: `it` of `it.skip.each([...])(...)`. */
function rootOf(node: ts.Expression): string | undefined {
  let at: ts.Expression = node;
  for (;;) {
    if (ts.isIdentifier(at)) return at.text;
    if (ts.isPropertyAccessExpression(at) || ts.isCallExpression(at)) at = at.expression;
    else return undefined;
  }
}

/** The value of `key` in an object literal, when it has one. */
function propertyOf(object: ts.ObjectLiteralExpression, key: string): ts.Expression | undefined {
  for (const property of object.properties)
    if (
      ts.isPropertyAssignment(property) &&
      (ts.isIdentifier(property.name) || ts.isStringLiteral(property.name)) &&
      property.name.text === key
    )
      return property.initializer;
  return undefined;
}

/** A timeout a file declares: where it stands, its text, and its value when this file can evaluate it. */
interface Declared {
  line: number;
  text: string;
  value: number | undefined;
}

interface TestCall {
  /** The title when it is a literal. */
  title: string | undefined;
  own: Declared | undefined;
  /** The enclosing describe / suite declarations, innermost first (a group that declares none is left out). */
  groups: Declared[];
}

/** What a test file declares, read once. */
export interface FileTimeouts {
  calls: TestCall[];
  setConfig: Declared[];
  all: Declared[];
}

/** The exported numbers of kit.ts's text (consts holding a literal, a product or a sum). */
export function kitNumbers(text: string): Map<string, number> {
  const consts = new Map<string, ts.Expression>();
  visitTs(
    KIT,
    (node) => {
      if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer)
        consts.set(node.name.text, node.initializer);
    },
    text,
  );
  const scope: Scope = { consts, imported: new Map() };
  const numbers = new Map<string, number>();
  for (const [name, expression] of consts) {
    const value = numberOf(expression, scope);
    if (value !== undefined) numbers.set(name, value);
  }
  return numbers;
}

/** The timeouts a test file declares. `text` serves a planted file; `kit` the numbers kit.ts exports. */
export function declaredTimeouts(
  file: string,
  text?: string,
  kit: ReadonlyMap<string, number> = new Map(),
): FileTimeouts {
  const consts = new Map<string, ts.Expression>();
  const imported = new Map<string, number>();
  const calls: TestCall[] = [];
  const setConfig: Declared[] = [];
  const all: Declared[] = [];
  const made = new Map<ts.Node, Declared | undefined>();
  const pending: Array<() => void> = [];
  const scope: Scope = { consts, imported };
  const declare = (node: ts.Expression, source: ts.SourceFile): Declared => {
    const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
    return { line: line + 1, text: node.getText(source), value: undefined };
  };
  /** A call's declaration: the third argument, or the `timeout` of an options object (second or third). */
  const declarationOf = (call: ts.CallExpression, source: ts.SourceFile): Declared | undefined => {
    if (made.has(call)) return made.get(call);
    let expression: ts.Expression | undefined;
    const [, second, third] = call.arguments;
    for (const argument of [second, third])
      if (argument !== undefined && ts.isObjectLiteralExpression(argument))
        expression = propertyOf(argument, "timeout") ?? expression;
    if (expression === undefined && third !== undefined && !ts.isObjectLiteralExpression(third))
      expression = third;
    const declared = expression === undefined ? undefined : declare(expression, source);
    if (declared !== undefined && expression !== undefined) {
      const at = expression;
      pending.push(() => {
        declared.value = numberOf(at, scope);
      });
      all.push(declared);
    }
    made.set(call, declared);
    return declared;
  };
  visitTs(
    file,
    (node, source) => {
      if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer)
        consts.set(node.name.text, node.initializer);
      if (
        ts.isImportDeclaration(node) &&
        ts.isStringLiteral(node.moduleSpecifier) &&
        /(?:^|\/)kit$/.test(node.moduleSpecifier.text) &&
        node.importClause?.namedBindings !== undefined &&
        ts.isNamedImports(node.importClause.namedBindings)
      )
        for (const element of node.importClause.namedBindings.elements) {
          const value = kit.get((element.propertyName ?? element.name).text);
          if (value !== undefined) imported.set(element.name.text, value);
        }
      if (!ts.isCallExpression(node)) return;
      const root = rootOf(node.expression);
      if (root === undefined) return;
      if (TEST_ROOTS.has(root)) {
        const [first] = node.arguments;
        const title =
          first !== undefined &&
          (ts.isStringLiteral(first) || ts.isNoSubstitutionTemplateLiteral(first))
            ? first.text
            : undefined;
        const groups: Declared[] = [];
        for (let at: ts.Node | undefined = node.parent; at !== undefined; at = at.parent)
          if (ts.isCallExpression(at)) {
            const group = rootOf(at.expression);
            if (group !== undefined && GROUP_ROOTS.has(group)) {
              const declared = declarationOf(at, source);
              if (declared !== undefined) groups.push(declared);
            }
          }
        calls.push({ title, own: declarationOf(node, source), groups });
      } else if (GROUP_ROOTS.has(root)) {
        declarationOf(node, source);
      } else if (root === "vi" && ts.isPropertyAccessExpression(node.expression)) {
        const [argument] = node.arguments;
        if (node.expression.name.text !== "setConfig" || !argument) return;
        const set = ts.isObjectLiteralExpression(argument)
          ? propertyOf(argument, "testTimeout")
          : undefined;
        if (set === undefined) return;
        const declared = declare(set, source);
        pending.push(() => {
          declared.value = numberOf(set, scope);
        });
        setConfig.push(declared);
        all.push(declared);
      }
    },
    text,
  );
  // consts and imports are known only once the whole file is read: evaluate last
  for (const evaluate of pending) evaluate();
  return { calls, setConfig, all };
}

/** The largest declared timeout of a test file, or undefined when it declares none. */
export function declaredTimeout(
  file: string,
  text?: string,
  kit: ReadonlyMap<string, number> = new Map(),
): number | undefined {
  const { all } = declaredTimeouts(file, text, kit);
  return largest(file, all);
}

function valueOfDeclared(file: string, declared: Declared): number {
  if (declared.value === undefined)
    throw new ReportError(
      `the timeout declared at ${file}:${declared.line} (${declared.text}) is not a number this check can read`,
    );
  return declared.value;
}

function largest(file: string, declared: readonly Declared[]): number | undefined {
  const values = declared.map((d) => valueOfDeclared(file, d));
  return values.length === 0 ? undefined : Math.max(...values);
}

/** The timeout the test titled `title` runs under, and where it came from. */
export function timeoutOf(
  file: string,
  timeouts: FileTimeouts,
  title: string,
  configured: number,
): { timeout: number; source: TimeoutSource } {
  const named = timeouts.calls.filter((call) => call.title === title);
  const [call] = named;
  if (named.length === 1 && call !== undefined) {
    if (call.own !== undefined)
      return { timeout: valueOfDeclared(file, call.own), source: "own call" };
    const [group] = call.groups;
    if (group !== undefined) return { timeout: valueOfDeclared(file, group), source: "describe" };
    const set = largest(file, timeouts.setConfig);
    if (set !== undefined) return { timeout: set, source: "setConfig" };
    return { timeout: configured, source: "configured" };
  }
  const biggest = largest(file, timeouts.all);
  return biggest === undefined
    ? { timeout: configured, source: "configured" }
    : { timeout: biggest, source: "file's largest" };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function finite(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

/** The test file's text: read from disk, or served by a planted caller. */
export type SourceReader = (path: string) => string | undefined;

export function diskSource(path: string): string | undefined {
  return existsSync(path) ? readFileSync(path, "utf8") : undefined;
}

/**
 * Every timed test of a vitest JSON report (a test with no duration — skipped, todo — is not
 * timed). A shape this does not know, a test file it cannot read, or a declaration it cannot
 * evaluate is a ReportError.
 */
export function timedTests(
  report: unknown,
  configured: number,
  root = process.cwd(),
  read: SourceReader = diskSource,
): Timed[] {
  if (!isRecord(report) || !Array.isArray(report.testResults))
    throw new ReportError("the report has no testResults list");
  const kit = kitNumbers(read(join(root, KIT)) ?? "");
  const timed: Timed[] = [];
  for (const entry of report.testResults) {
    if (
      !isRecord(entry) ||
      typeof entry.name !== "string" ||
      !Array.isArray(entry.assertionResults)
    )
      throw new ReportError("a testResults entry has no name and assertionResults");
    const path = isAbsolute(entry.name) ? entry.name : join(root, entry.name);
    const file = relative(root, path) || entry.name;
    if (!entry.assertionResults.every(isRecord))
      throw new ReportError(`an assertion of ${file} is not an object`);
    const measured = entry.assertionResults.filter(
      (test) => isRecord(test) && test.duration !== undefined && test.duration !== null,
    );
    let timeouts: FileTimeouts | undefined;
    if (measured.length > 0) {
      const text = read(path);
      if (text === undefined) throw new ReportError(`the test file ${file} cannot be read`);
      timeouts = declaredTimeouts(path, text, kit);
    }
    for (const test of measured) {
      if (!isRecord(test) || typeof test.title !== "string" || timeouts === undefined)
        throw new ReportError(`an assertion of ${file} has no title`);
      if (!finite(test.duration))
        throw new ReportError(`the duration of "${test.title}" in ${file} is not a number`);
      const reported = test.timeout;
      if (reported !== undefined && !(finite(reported) && reported > 0))
        throw new ReportError(`the timeout of "${test.title}" in ${file} is not a positive number`);
      const name =
        typeof test.fullName === "string" && test.fullName !== "" ? test.fullName : test.title;
      const under = finite(reported)
        ? { timeout: reported, source: "report" as const }
        : timeoutOf(file, timeouts, test.title, configured);
      timed.push({ file, name, ms: test.duration, ...under });
    }
  }
  return timed;
}

/** The tests past their FAIL limit, slowest first. */
export function slowOnes(timed: readonly Timed[]): Timed[] {
  return timed.filter((t) => t.ms > failLimitFor(t.timeout)).sort((a, b) => b.ms - a.ms);
}

/** The tests past their WARN limit and not past their FAIL limit, slowest first. */
export function warnedOnes(timed: readonly Timed[]): Timed[] {
  return timed
    .filter((t) => t.ms > warnLimitFor(t.timeout) && t.ms <= failLimitFor(t.timeout))
    .sort((a, b) => b.ms - a.ms);
}

/** A test's allowlist key: its file and its name, as the line writes them. */
export function keyOf(t: Pick<Timed, "file" | "name">): string {
  return `${t.file} > ${t.name}`;
}

/** One finding's text: file, name and milliseconds, with the limit and where the timeout came from. */
export function describeSlow(t: Timed): string {
  return `${t.file} › ${t.name}: ${Math.round(t.ms)} ms, over ${failLimitFor(t.timeout)} ms (${FAIL_FRACTION} of its ${t.timeout} ms timeout, from ${t.source})`;
}

/** A warning line (GitHub's annotation): file, name, milliseconds and the timeout it runs under. */
export function warningLine(t: Timed): string {
  const message =
    `${t.name}: ${Math.round(t.ms)} ms of its ${t.timeout} ms timeout (past ${WARN_FRACTION}, from ${t.source})`
      .replace(/%/g, "%25")
      .replace(/\r/g, "%0D")
      .replace(/\n/g, "%0A");
  return `::warning file=${t.file},title=slow component test::${message}`;
}

/** The whole check on a report's text: its output lines and its exit code. */
export function check(
  text: string,
  options: {
    configured: number;
    root?: string;
    read?: SourceReader;
    allowlist?: string;
  },
): { code: 0 | 1 | 2; lines: string[] } {
  let report: unknown;
  try {
    report = JSON.parse(text);
  } catch {
    return { code: 2, lines: ["slow-tests: the report is not JSON"] };
  }
  let timed: Timed[];
  try {
    timed = timedTests(report, options.configured, options.root, options.read);
  } catch (error) {
    if (!(error instanceof ReportError)) throw error;
    return { code: 2, lines: [`slow-tests: ${error.message}`] };
  }
  if (timed.length === 0) return { code: 2, lines: ["slow-tests: the report holds no timed test"] };
  const keys = timed.map(keyOf);
  let allowed = new Map<string, unknown>();
  if (options.allowlist !== undefined) {
    try {
      allowed = readAllowlist(options.allowlist, keys);
    } catch (error) {
      return { code: 2, lines: [`slow-tests: ${errorText(error)}`] };
    }
  }
  const slow = slowOnes(timed);
  const failing = slow.filter((t) => !allowed.has(keyOf(t)));
  const warned = warnedOnes(timed);
  const lines = [
    ...failing.map((t) => `slow test: ${describeSlow(t)}`),
    ...slow
      .filter((t) => allowed.has(keyOf(t)))
      .map((t) => `slow test, allowed: ${describeSlow(t)}`),
    ...warned.map(warningLine),
    `slow-tests: ${timed.length} tests timed, ${failing.length} past ${FAIL_FRACTION} of their timeout (fail), ${slow.length - failing.length} of the past allowed, ${warned.length} past ${WARN_FRACTION} (warned) (configured ${options.configured} ms)`,
  ];
  return { code: failing.length === 0 ? 0 : 1, lines };
}

function main(): number {
  const path = process.argv[2];
  if (path === undefined) {
    console.error("usage: bun scripts/ci/slow-tests.ts <vitest-report.json>");
    return 2;
  }
  let text: string;
  try {
    text = readFileSync(path, "utf8");
  } catch {
    console.error("slow-tests: the report file cannot be read");
    return 2;
  }
  const { code, lines } = check(text, {
    configured: configuredTimeout(),
    allowlist: process.argv[3] ?? ALLOWLIST,
  });
  for (const line of lines) (code === 0 ? console.log : console.error)(line);
  return code;
}

if (import.meta.main) process.exit(main());
