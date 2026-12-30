import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ts from "typescript";
import { afterEach, describe, expect, it, vi } from "vitest";

import { readAllowlist, TREE_SCAN_MS, visitTs, walkFiles } from "../../scripts/conformance/kit";
import { en } from "./locales/en";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * INC-1531 — EVERY ENGLISH MESSAGE KEY HAS A SOURCE READER OR A LIVE ALLOWANCE. Amharic follows
 * English by its type. Only an AST literal whose whole text is the key reads it; comments, tests,
 * specs, scripts and the locale files themselves do not. A run-time family is declared below with
 * its fixed prefix and one builder whose line (or either of the next two) holds that prefix as a
 * template head or the left string of `+`. Stale and duplicate allowances fail through the kit.
 * Three run-time readers (the guide sheet, the import dialog, the plural reader) are declared with
 * the template their line must hold; a guide stem (`prefix`/`partsPrefix`) reads `<stem>.guide.*`,
 * an import stem (`keyPrefix`) reads `<stem>.*`, and a plural form is read when its base is.
 */
type Family = { prefix: string; builder: string };

const FAMILIES: readonly Family[] = [
  { prefix: "adPage.report.reason.", builder: "src/features/ad-page/report-ad-dialog.tsx:114" },
  { prefix: "admin.ai.log.outcome.", builder: "src/features/admin-ai/ai-calls.tsx:52" },
  {
    prefix: "admin.attributes.type.",
    builder: "src/features/admin-attributes/attribute-dialogs.tsx:434",
  },
  {
    prefix: "admin.attributes.format.",
    builder: "src/features/admin-attributes/components/attribute-v2-fields.tsx:161",
  },
  {
    prefix: "admin.attributes.preset.",
    builder: "src/features/admin-attributes/components/attribute-v2-fields.tsx:261",
  },
  {
    prefix: "admin.countries.market.status.",
    builder: "src/features/admin-countries/countries-page.tsx:204",
  },
  {
    prefix: "admin.countries.unit.",
    builder: "src/features/admin-countries/countries-page.tsx:242",
  },
  {
    prefix: "admin.countries.market.check.",
    builder: "src/features/admin-countries/country-market-part.tsx:140",
  },
  { prefix: "admin.listings.reason.", builder: "src/features/admin-listings/history.ts:169" },
  {
    prefix: "admin.listings.status.",
    builder: "src/features/admin-listings/listing-page.tsx:191",
  },
  {
    prefix: "admin.listings.history.by.",
    builder: "src/features/admin-listings/listing-page.tsx:364",
  },
  {
    prefix: "admin.listings.move.done.",
    builder: "src/features/admin-listings/listing-page.tsx:386",
  },
  { prefix: "legal.kind.", builder: "src/features/admin-listings/listing-page.tsx:1023" },
  // lovable-lx2 part 2b: the mails' words are read by the server alone (no page downloads them).
  { prefix: "mail.", builder: "src/server/mail/render.ts:117" },
  {
    prefix: "admin.listings.cert.action.",
    builder: "src/features/admin-listings/listing-page.tsx:1051",
  },
  { prefix: "admin.listings.view.", builder: "src/features/admin-listings/listings-page.tsx:309" },
  {
    prefix: "admin.locations.level.",
    builder: "src/features/admin-locations/location-dialogs.tsx:232",
  },
  {
    prefix: "admin.legal.action.",
    builder: "src/features/admin/legal/legal-editor-form.tsx:202",
  },
  {
    prefix: "admin.legal.fact.",
    builder: "src/features/admin/legal/legal-facts-card.tsx:27",
  },
  {
    prefix: "admin.legal.facts.",
    builder: "src/features/admin/legal/legal-facts-card.tsx:108",
  },
  { prefix: "admin.legal.status.", builder: "src/features/admin/legal/legal-page.tsx:297" },
  { prefix: "admin.roles.perm.", builder: "src/features/admin/roles/permission-matrix.tsx:25" },
  {
    prefix: "admin.roles.perm.help.",
    builder: "src/features/admin/roles/permission-matrix.tsx:47",
  },
];

type Reader = { template: string; at: string };

const READERS: readonly Reader[] = [
  {
    template: "${spec.prefix}.guide.${suffix}",
    at: "src/components/shell/block-guide-sheet.tsx:55",
  },
  {
    template: "${partsHome}.guide.${partWord}.${part}",
    at: "src/components/shell/block-guide-sheet.tsx:58",
  },
  { template: "${keyPrefix}.${suffix}", at: "src/features/admin/import-dialog.tsx:214" },
  { template: "${key}.${form}", at: "src/i18n/read-with-values.ts:69" },
];

const GUIDE_STEM = new Set(["prefix", "partsPrefix"]);
const IMPORT_STEM = new Set(["keyPrefix"]);
const PLURAL = /\.(?:zero|one|two|few|many|other)$/;

type Stems = { guide: Set<string>; imports: Set<string> };

function nameOf(node: ts.Node): string | null {
  if (ts.isPropertyAssignment(node) || ts.isJsxAttribute(node))
    return ts.isIdentifier(node.name) || ts.isStringLiteral(node.name) ? node.name.text : null;
  return null;
}

function literalsUnder(node: ts.Node, into: Set<string>): void {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) into.add(node.text);
  ts.forEachChild(node, (child) => literalsUnder(child, into));
}

/** Every literal inside a `prefix`/`partsPrefix` value (guide) or a `keyPrefix` value (import). */
function sourceStems(root: string): Stems {
  const stems: Stems = { guide: new Set(), imports: new Set() };
  for (const file of walkFiles([root], { ext: ["ts", "tsx"], skipTests: true, skip: LOCALES }))
    visitTs(file, (node) => {
      const name = nameOf(node);
      if (name === null) return;
      const value = ts.isPropertyAssignment(node) ? node.initializer : node.getChildAt(2);
      if (value === undefined) return;
      if (GUIDE_STEM.has(name)) literalsUnder(value, stems.guide);
      if (IMPORT_STEM.has(name)) literalsUnder(value, stems.imports);
    });
  return stems;
}

/** A reader whose line no longer holds its template is a fault, checked as AST. */
function readerFaults(readers: readonly Reader[], root = "."): string[] {
  const faults: string[] = [];
  for (const reader of readers) {
    const at = reader.at.lastIndexOf(":");
    const file = join(root, reader.at.slice(0, at));
    const declared = Number(reader.at.slice(at + 1));
    if (at <= 0 || !Number.isInteger(declared) || !existsSync(file)) {
      faults.push(`${reader.at}: reader file does not exist`);
      continue;
    }
    let holds = false;
    visitTs(file, (node, source) => {
      if (!ts.isTemplateExpression(node)) return;
      const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
      if (line === declared && node.getText(source) === `\`${reader.template}\``) holds = true;
    });
    if (!holds) faults.push(`${reader.at}: does not hold ${reader.template}`);
  }
  return faults;
}

const ALLOWLIST = "src/i18n/unread-keys-allowlist.txt";
const LOCALES = /(?:^|[\\/])i18n[\\/]locales[\\/]/;

/** Every whole string or no-substitution template literal in non-test source outside the locales. */
function sourceLiterals(root: string): Set<string> {
  const found = new Set<string>();
  for (const file of walkFiles([root], { ext: ["ts", "tsx"], skipTests: true, skip: LOCALES }))
    visitTs(file, (node) => {
      if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
        found.add(node.text);
    });
  return found;
}

/** The keys no literal or declared family reads. */
function residueOf(
  keys: readonly string[],
  literals: ReadonlySet<string>,
  families: readonly Family[],
  stems: Stems = { guide: new Set(), imports: new Set() },
): string[] {
  const read = (key: string): boolean =>
    literals.has(key) ||
    families.some((family) => key.startsWith(family.prefix)) ||
    [...stems.guide].some((stem) => key.startsWith(`${stem}.guide.`)) ||
    [...stems.imports].some((stem) => key.startsWith(`${stem}.`));
  return keys.filter((key) => !read(key) && !(PLURAL.test(key) && read(key.replace(PLURAL, ""))));
}

/** A missing, moved or empty family is a fault; its builder is checked as AST, never as text. */
function familyFaults(keys: readonly string[], families: readonly Family[], root = "."): string[] {
  const faults: string[] = [];
  for (const family of families) {
    const at = family.builder.lastIndexOf(":");
    const name = family.builder.slice(0, at);
    const declared = Number(family.builder.slice(at + 1));
    const file = join(root, name);
    if (at <= 0 || !Number.isInteger(declared) || !existsSync(file)) {
      faults.push(`${family.builder}: builder file does not exist`);
      continue;
    }
    let builds = false;
    visitTs(file, (node, source) => {
      const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
      if (line < declared || line > declared + 2) return;
      if (ts.isTemplateExpression(node) && node.head.text === family.prefix) builds = true;
      if (
        ts.isBinaryExpression(node) &&
        node.operatorToken.kind === ts.SyntaxKind.PlusToken &&
        (ts.isStringLiteral(node.left) || ts.isNoSubstitutionTemplateLiteral(node.left)) &&
        node.left.text === family.prefix
      )
        builds = true;
    });
    if (!builds) faults.push(`${family.builder}: does not build ${family.prefix}`);
    if (!keys.some((key) => key.startsWith(family.prefix)))
      faults.push(`${family.builder}: ${family.prefix} reads no key`);
  }
  return faults;
}

let planted: string | null = null;
afterEach(() => {
  if (planted !== null) rmSync(planted, { recursive: true, force: true });
  planted = null;
});

function plant(files: Record<string, string>): string {
  planted = mkdtempSync(join(tmpdir(), "unread-keys-"));
  for (const [name, text] of Object.entries(files)) {
    const path = join(planted, name);
    mkdirSync(join(path, ".."), { recursive: true });
    writeFileSync(path, text);
  }
  return planted;
}

describe("unread-keys census (INC-1531)", () => {
  it(
    "UKC-1 every English key has a literal or family reader, or a live allowance; stale and duplicate lines fail",
    () => {
      const keys = Object.keys(en);
      expect(familyFaults(keys, FAMILIES)).toEqual([]);
      expect(readerFaults(READERS)).toEqual([]);
      const stems = sourceStems("src");
      expect(stems.guide.size).toBeGreaterThan(0);
      expect(stems.imports.size).toBeGreaterThan(0);
      const residue = residueOf(keys, sourceLiterals("src"), FAMILIES, stems);
      const allowances = readAllowlist(ALLOWLIST, residue);
      expect(residue.filter((key) => !allowances.has(key))).toEqual([]);
      console.log(
        `[UKC-1] keys: ${keys.length}; families: ${FAMILIES.length}; residue: ${residue.length}; allowlist: ${allowances.size}`,
      );
    },
    TREE_SCAN_MS,
  );

  it("UKC-2 a planted unread key fails and the same key read by a literal passes", () => {
    const root = plant({
      "src/unread/unread.ts": 'export const other = "other.key";\n',
      "src/read/read.ts": 'export const read = "planted.unread";\n',
    });
    const keys = ["planted.unread"];
    expect(residueOf(keys, sourceLiterals(join(root, "src/unread")), [])).toEqual(keys);
    expect(residueOf(keys, sourceLiterals(join(root, "src/read")), [])).toEqual([]);
  });

  it("UKC-3 a planted family with a moved builder fails and one whose builder holds its prefix passes", () => {
    const root = plant({
      "src/wrong.ts": "export const key = `other.${id}`;\n",
      "src/right.ts": 'export const key = "planted." + id;\n',
    });
    const keys = ["planted.one"];
    expect(familyFaults(keys, [{ prefix: "planted.", builder: "src/wrong.ts:1" }], root)).toEqual([
      "src/wrong.ts:1: does not build planted.",
    ]);
    expect(familyFaults(keys, [{ prefix: "planted.", builder: "src/right.ts:1" }], root)).toEqual(
      [],
    );
    expect(familyFaults([], [{ prefix: "planted.", builder: "src/right.ts:1" }], root)).toEqual([
      "src/right.ts:1: planted. reads no key",
    ]);
  });

  it("UKC-4 a literal inside a comment, a test file or a locale file reads nothing", () => {
    const root = plant({
      "src/screen.ts": '// t("planted.comment")\nexport const other = "other.key";\n',
      "src/screen.test.ts": 'export const read = "planted.test";\n',
      "src/i18n/locales/en-planted.ts": 'export const read = "planted.locale";\n',
    });
    const reads = sourceLiterals(join(root, "src"));
    expect([...reads].filter((key) => key.startsWith("planted."))).toEqual([]);
  });

  it("UKC-5 a stale allowlist line fails", () => {
    const root = plant({
      "stale.txt": "planted.stale | no reader found at af60f7896 | INC-1531\n",
    });
    const found = ["planted.read"];
    expect(() => readAllowlist(join(root, "stale.txt"), found)).toThrow("stale allowance");
  });

  it("UKC-6 a planted guide stem reads only its .guide. keys and an import stem reads every key under it", () => {
    const root = plant({
      "src/guide.ts": 'export const spec = { prefix: "planted.guide" };\n',
      "src/import.tsx": 'export const x = <Dialog keyPrefix="planted.import" />;\n',
    });
    const stems = sourceStems(join(root, "src"));
    const keys = [
      "planted.guide.guide.title",
      "planted.guide.title",
      "planted.import.title",
      "planted.import.count.one",
    ];
    expect(residueOf(keys, new Set(), [], stems)).toEqual(["planted.guide.title"]);
  });

  it("UKC-7 a plural form is read when its base is read, and not otherwise", () => {
    const keys = ["planted.count.one", "planted.count.other", "planted.lone.few"];
    expect(residueOf(keys, new Set(["planted.count"]), [])).toEqual(["planted.lone.few"]);
  });

  it("UKC-8 a reader whose line no longer holds its template fails and one whose line holds it passes", () => {
    const root = plant({
      "src/reader.ts": "export const k = (key: string, form: string) => `${key}.${form}`;\n",
    });
    expect(readerFaults([{ template: "${key}.${form}", at: "src/reader.ts:1" }], root)).toEqual([]);
    expect(readerFaults([{ template: "${key}.${other}", at: "src/reader.ts:1" }], root)).toEqual([
      "src/reader.ts:1: does not hold ${key}.${other}",
    ]);
  });
});
