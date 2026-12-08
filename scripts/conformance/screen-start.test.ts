import { readFileSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";
import { expect, it } from "vitest";
import { report, TREE_SCAN_MS, visitTs, walkFiles } from "./kit";

// Ruling 1 answer 2: these three successful seller writers start the ad's check.
const DOORS = ["edit_my_listing", "renew_listing", "appeal_listing"];
// The one browser mechanism and the handler itself may name the screening route.
const ROUTE_HOLDERS = [
  "src/features/my-listings/screen-start.ts",
  "src/routes/api/listings/screen.ts",
];
const ROUTE = "/api/listings/screen";
type Finding = { file: string; line: number; what: string };

function callName(node: ts.CallExpression): string | undefined {
  if (ts.isIdentifier(node.expression)) return node.expression.text;
  if (ts.isPropertyAccessExpression(node.expression)) return node.expression.name.text;
  return undefined;
}

function bodyOf(node: ts.Node): ts.Node | undefined {
  let parent = node.parent;
  while (parent !== undefined) {
    if (
      ts.isFunctionDeclaration(parent) ||
      ts.isFunctionExpression(parent) ||
      ts.isArrowFunction(parent) ||
      ts.isMethodDeclaration(parent)
    )
      return parent.body;
    parent = parent.parent;
  }
  return undefined;
}

function findingsOf(file: string, text: string): Finding[] {
  const findings: Finding[] = [];
  visitTs(
    file,
    (node, source) => {
      const line = () => source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
      if (
        (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) &&
        node.text === ROUTE &&
        !ROUTE_HOLDERS.includes(file)
      )
        findings.push({
          file,
          line: line(),
          what: "names the screening route outside its one mechanism",
        });
      if (!ts.isCallExpression(node) || callName(node) !== "rpc") return;
      const door = node.arguments[0];
      if (door === undefined || !ts.isStringLiteral(door) || !DOORS.includes(door.text)) return;
      const body = bodyOf(node);
      let started = false;
      if (body !== undefined) {
        const walk = (child: ts.Node) => {
          if (
            ts.isCallExpression(child) &&
            callName(child) === "startScreening" &&
            bodyOf(child) === body &&
            child.getStart(source) > node.getStart(source)
          )
            started = true;
          ts.forEachChild(child, walk);
        };
        walk(body);
      }
      if (!started)
        findings.push({
          file,
          line: line(),
          what: `${door.text} has no later startScreening in its writer`,
        });
    },
    text,
  );
  return findings;
}

it(
  "CF-SST-1 every seller screening writer starts after its door; only the mechanism and handler name the route",
  () => {
    const root = process.cwd();
    const findings: Finding[] = [];
    for (const path of walkFiles([join(root, "src")], {
      ext: ["ts", "tsx"],
      skipTests: true,
      skip: /(?:routeTree\.gen\.ts|\.generated\.ts)$/,
    })) {
      const file = relative(root, path).split("\\").join("/");
      findings.push(...findingsOf(file, readFileSync(path, "utf8")));
    }
    expect(report(findings)).toBe("");
  },
  TREE_SCAN_MS,
);

it("CF-SST-2 planted: each of the three writers without its later start fails by its line", () => {
  for (const door of DOORS) {
    expect(
      report(
        findingsOf("src/writer.ts", `async function write() {\n await rpc("${door}", {});\n}`),
      ),
    ).toBe(`src/writer.ts:2 ${door} has no later startScreening in its writer`);
    expect(
      findingsOf(
        "src/writer.ts",
        `async function write() { await rpc("${door}", {}); void startScreening(id); }`,
      ),
    ).toEqual([]);
    expect(
      findingsOf(
        "src/writer.ts",
        `async function write() { void startScreening(id); await rpc("${door}", {}); }`,
      ),
    ).toHaveLength(1);
    expect(
      findingsOf(
        "src/writer.ts",
        `async function write() { await rpc("${door}", {}); const later = () => startScreening(id); }`,
      ),
    ).toHaveLength(1);
  }
});

it("CF-SST-3 planted: a second route holder fails by its line", () => {
  const text = `\nconst route = "${ROUTE}";`;
  expect(report(findingsOf("src/second.ts", text))).toBe(
    "src/second.ts:2 names the screening route outside its one mechanism",
  );
  for (const file of ROUTE_HOLDERS) expect(findingsOf(file, text)).toEqual([]);
});
