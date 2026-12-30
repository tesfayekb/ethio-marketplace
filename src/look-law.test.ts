import { readFileSync } from "node:fs";
import { resolve, relative } from "node:path";
import ts from "typescript";
import { expect, it, vi } from "vitest";
import { TREE_SCAN_MS, report, visitTs, walkFiles } from "../scripts/conformance/kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/** D135 / G29: a card lifts by its shadow, never a plain one-pixel border. */
function plainCardBorder(value: string): boolean {
  const classes = value.split(/\s+/).map((part) => part.replace(/^(?:md:|lg:|xl:)/, ""));
  return (
    classes.includes("bg-card") &&
    classes.some((part) => part.startsWith("rounded-")) &&
    classes.includes("border") &&
    classes.includes("border-border") &&
    !classes.includes("border-dashed")
  );
}

it("LL-1 cards never carry a plain border", () => {
  const findings: string[] = [];
  for (const path of walkFiles([resolve("src")], {
    ext: ["tsx"],
    skipTests: true,
    skip: /[\\/]src[\\/]components[\\/]ui$/,
  })) {
    // INC-998 — the scan reads only what it needs: a file without both class names cannot
    // carry a plain card border, so it is never parsed (parsing every .tsx outgrew 5 s under load).
    const text = readFileSync(path, "utf8");
    if (!text.includes("bg-card") || !text.includes("border-border")) continue;
    visitTs(path, (node, source) => {
      if (
        ts.isStringLiteral(node) ||
        ts.isNoSubstitutionTemplateLiteral(node) ||
        ts.isTemplateExpression(node)
      ) {
        const value = ts.isTemplateExpression(node)
          ? [node.head.text, ...node.templateSpans.map((span) => span.literal.text)].join(" ")
          : node.text;
        if (plainCardBorder(value)) {
          const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
          findings.push(`${relative(process.cwd(), path)}:${line + 1}`);
        }
      }
    });
  }
  expect(
    findings,
    `${findings.length} sites in ${new Set(findings.map((site) => site.split(":")[0])).size} files\n${findings.join("\n")}`,
  ).toEqual([]);
});

it("LL-2 the look-law matcher distinguishes surfaces and state borders", () => {
  expect(plainCardBorder("rounded-lg border border-border bg-card p-4")).toBe(true);
  expect(plainCardBorder("md:rounded-lg md:border md:border-border md:bg-card")).toBe(true);
  expect(plainCardBorder("rounded-card bg-card shadow-card")).toBe(false);
  expect(plainCardBorder("rounded-card border-2 border-gold bg-gold/15")).toBe(false);
  expect(plainCardBorder("mt-4 rounded-card border border-dashed border-border bg-card p-6")).toBe(
    false,
  );
});

/**
 * DEC-556 — a status colour comes from the theme's tokens (src/styles.css), never a Tailwind
 * palette class: the step (`-600`) is what tells a palette class from a token (`text-warning`,
 * `bg-neutral-soft`), and a token carries both themes, so no `dark:` twin is written.
 */
const PALETTE =
  /(?<![\w-])(?:[\w-]+:)*(?:text|bg|border(?:-[xysetblr])?|ring|fill|stroke|from|via|to|divide|outline|decoration|accent|caret|shadow)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(?:50|[1-9]00|950)(?:\/\d+)?(?![\w-])/g;

function paletteClasses(value: string): string[] {
  return value.match(PALETTE) ?? [];
}

it("LLP-1 no Tailwind palette colour class in a source file under src/", () => {
  const findings: Array<{ file: string; line: number; what: string }> = [];
  for (const path of walkFiles([resolve("src")], { ext: ["ts", "tsx"], skipTests: true })) {
    const lines = readFileSync(path, "utf8").split("\n");
    lines.forEach((text, index) => {
      for (const what of paletteClasses(text))
        findings.push({ file: relative(process.cwd(), path), line: index + 1, what });
    });
  }
  expect(report(findings)).toBe("");
});

it("LLP-2 the palette matcher finds a palette step and passes a token", () => {
  expect(paletteClasses("text-sm text-amber-600")).toEqual(["text-amber-600"]);
  expect(paletteClasses("dark:bg-emerald-400/20")).toEqual(["dark:bg-emerald-400/20"]);
  expect(paletteClasses("border-s-red-500")).toEqual(["border-s-red-500"]);
  for (const token of ["text-warning", "border-warning-line", "bg-neutral-soft", "text-neutral"])
    expect(paletteClasses(token)).toEqual([]);
});
