import { readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import ts from "typescript";
import { describe, expect, it, vi } from "vitest";
import { TREE_SCAN_MS, visitTs, walkFiles } from "../../scripts/conformance/kit";
import { answeredRows } from "./answered-rows";
import { readerFailure } from "./reader-failure";

/**
 * INC-1816 — a database read hands on its rows through `answeredRows`, which refuses an answer that
 * is no list. `data ?? []` after `const { data, error } = await …` turns a broken answer into an
 * empty list, and the screen then says there is nothing.
 */
vi.setConfig({ testTimeout: TREE_SCAN_MS });

const ROOT = resolve(__dirname, "../..");

/** The local names a `const { data } = await …` gives an answer, each with the function it stands in. */
function answerNames(node: ts.Node): string[] {
  if (!ts.isVariableDeclaration(node) || node.initializer === undefined) return [];
  const names: string[] = [];
  const read = (pattern: ts.BindingName): void => {
    if (ts.isIdentifier(pattern)) return;
    for (const element of pattern.elements) {
      if (!ts.isBindingElement(element)) continue;
      if (ts.isArrayBindingPattern(pattern)) read(element.name);
      else if ((element.propertyName ?? element.name).getText() === "data")
        names.push(element.name.getText());
    }
  };
  if (ts.isAwaitExpression(node.initializer)) read(node.name);
  return names;
}

const isEmptyList = (node: ts.Expression) =>
  ts.isArrayLiteralExpression(node) && node.elements.length === 0;

/** Each `<answer> ?? []` of a file whose `<answer>` came from an awaited read. */
export function emptiedAnswers(file: string, text: string): string[] {
  const names = new Set<string>();
  visitTs(file, (node) => answerNames(node).forEach((name) => names.add(name)), text);
  const found: string[] = [];
  visitTs(
    file,
    (node, source) => {
      if (!ts.isBinaryExpression(node) || !isEmptyList(node.right)) return;
      if (node.operatorToken.kind !== ts.SyntaxKind.QuestionQuestionToken) return;
      if (!ts.isIdentifier(node.left) || !names.has(node.left.text)) return;
      found.push(`${file}:${source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1}`);
    },
    text,
  );
  return found;
}

/** The server's own reads, each with why it stands and what retires it; a line with no read left fails. */
const SERVER_READS: Readonly<Record<string, string>> = {
  "src/routes/api/listings/assist.ts": "the server routes' next task moves it (INC-1816)",
  "src/routes/api/listings/background.ts": "the server routes' next task moves it (INC-1816)",
  "src/routes/api/upload/photo.ts": "the server routes' next task moves it (INC-1816)",
  "src/server/media/links.ts": "the server routes' next task moves it (INC-1816)",
  "src/server/media/storage.ts": "the server routes' next task moves it (INC-1816)",
};

describe("INC-1816 a read's rows", () => {
  it("ANR-1 no screen's read under src turns a broken answer into an empty list; the server's five are named, one each", () => {
    const found = walkFiles([resolve(ROOT, "src")], { ext: ["ts", "tsx"], skipTests: true })
      .filter((path) => !/\.test\.tsx?$/.test(path) && !path.includes("/src/integrations/"))
      .flatMap((path) => emptiedAnswers(relative(ROOT, path), readFileSync(path, "utf8")));
    const fileOf = (hit: string) => hit.slice(0, hit.lastIndexOf(":"));
    expect(found.filter((hit) => !(fileOf(hit) in SERVER_READS))).toEqual([]);
    expect(found.map(fileOf).filter((file) => file in SERVER_READS)).toEqual(
      Object.keys(SERVER_READS),
    );
  });

  it("ANR-2 planted: the three forms are found; a query's data and the helper pass", () => {
    const read = "const { data, error } = await rpc('x');\n";
    const at = (text: string) => emptiedAnswers("src/a.ts", `async function f() {\n${text}}\n`);
    expect(at(`${read}return (data ?? []).map(String);\n`)).toEqual(["src/a.ts:3"]);
    expect(at("const { data: rows } = await rpc('x');\nreturn rows ?? [];\n")).toHaveLength(1);
    expect(at("const [{ data: a }] = await Promise.all([x]);\nreturn a ?? [];\n")).toHaveLength(1);
    expect(at(`${read}return answeredRows(data, 'x');\n`)).toEqual([]);
    expect(at("const { data } = useQuery(q);\nreturn data ?? [];\n")).toEqual([]);
  });

  it("ANR-3 an answer that is no list fails as a malformed read, named by its door; a list, the empty one too, is handed on", () => {
    for (const answer of [null, undefined, {}, "x"] as unknown[]) {
      let failure: unknown;
      try {
        answeredRows(answer as null, "my_door");
      } catch (error) {
        failure = error;
      }
      expect(readerFailure(failure)).toMatchObject({
        class: "malformed",
        message: "my_door: an answer that is no list",
      });
    }
    expect(answeredRows([], "my_door")).toEqual([]);
    expect(answeredRows([1], "my_door")).toEqual([1]);
  });
});
