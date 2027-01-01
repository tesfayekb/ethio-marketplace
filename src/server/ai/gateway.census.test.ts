import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { relative } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { TREE_SCAN_MS, codeOf, readAllowlist, walkFiles } from "../../../scripts/conformance/kit";
import { AI_FEATURES } from "./meter";
import { canonicalJson, taskStamp } from "./gateway";
import { providerSchemaOf } from "./response-schema";
import {
  AI_TASKS,
  reviewerIsTranslator,
  translationTestLeavesThePair,
  type AiMaterial,
  type AiTask,
} from "./tasks";
import { migrationAiFeatures } from "./features-census";
import { render } from "./template";
import { UNTRUSTED_RULE } from "@/lib/untrusted-text";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * The provider and stand-in names the census watches for, in every spelling a
 * reader can use (turn 16, B5): `process.env.X`, `process.env["X"]` and
 * `process.env['X']`, a destructured `const { X } = process.env`,
 * `import.meta.env.X`, `serverEnv("X")`, `vi.stubEnv("X"` and
 * `standInMode("X")` — across line breaks.
 */
const NAMES =
  "(?:GEMINI_|PHOTOROOM_|GOOGLE_TRANSLATE_|OPENAI_|ANTHROPIC_|E2E_FAKE_|GEMINI_FAKE|AI_FAKE)[A-Z_0-9]*";
const NAME_ONLY = new RegExp(`^${NAMES}$`);

const AI_STAND_IN_FLAGS = [
  "E2E_FAKE_ASSIST",
  "E2E_FAKE_PHOTO_POLICY",
  "E2E_FAKE_BACKGROUND",
  "GEMINI_FAKE",
  "AI_FAKE",
];

function envNames(source: string): string[] {
  const found = new Set<string>();
  const forms: RegExp[] = [
    new RegExp(`process\\.env\\s*\\.\\s*(${NAMES})`, "g"),
    new RegExp(`process\\.env\\s*\\[\\s*["'](${NAMES})["']\\s*\\]`, "g"),
    new RegExp(`import\\.meta\\.env\\s*\\.\\s*(${NAMES})`, "g"),
    new RegExp(`(?:serverEnv|stubEnv|standInMode)\\(\\s*["'](${NAMES})["']`, "g"),
  ];
  for (const form of forms) {
    for (const match of source.matchAll(form)) found.add(match[1] ?? "");
  }
  for (const match of source.matchAll(/\{([\s\S]*?)\}\s*=\s*process\.env/g)) {
    for (const name of (match[1] ?? "").split(",")) {
      const clean = name.trim().split(/[:\s]/)[0] ?? "";
      if (NAME_ONLY.test(clean)) found.add(clean);
    }
  }
  found.delete("");
  // DEC-249 — the geocoder's flag is not an AI call and stays outside this census.
  found.delete("E2E_FAKE_GEOCODE");
  return [...found];
}

function findings(file: string, text: string): { host: boolean; env: string[]; standIn: boolean } {
  const source = codeOf(text);
  return {
    host:
      !file.startsWith("src/server/ai/providers/") &&
      /generativelanguage\.googleapis\.com|aiplatform\.googleapis\.com|translation\.googleapis\.com|sdk\.photoroom\.com|api\.openai\.com|api\.anthropic\.com|openrouter\.ai|api\.deepl\.com|:generateContent/.test(
        source,
      ),
    env:
      file.startsWith("src/server/ai/") || file === "src/server/stand-in.ts"
        ? []
        : envNames(source),
    standIn:
      !file.startsWith("src/server/ai/") &&
      new RegExp(`standInMode\\(\\s*["'](?:${AI_STAND_IN_FLAGS.join("|")})["']`).test(source),
  };
}

/**
 * INC-1504 (Stage 2, part 4) — THE VERSION RECORD. A task's words: its instruction, its fields (key,
 * label, kind and limits), its temperature, its prompt mode and, where the gateway derives one (a
 * gemini text task), the response schema its answer shape gives, as one canonical JSON. The record
 * `scripts/conformance/ai-task-versions.txt` holds one line `id | version | sha256` for each task.
 */
type TaskWords = Pick<
  AiTask<unknown>,
  | "id"
  | "version"
  | "instruction"
  | "wordings"
  | "fields"
  | "temperature"
  | "thinking"
  | "maxOutputTokens"
  | "promptMode"
  | "provider"
  | "output"
>;

function wordsOf(task: TaskWords): string {
  return canonicalJson({
    instruction: task.instruction,
    fields: task.fields.map((field) => ({
      key: field.key,
      label: field.label,
      kind: field.kind ?? "text",
      max: field.max,
      maxItems: field.maxItems ?? null,
      allow:
        field.allow instanceof RegExp
          ? `/${field.allow.source}/${field.allow.flags}`
          : (field.allow ?? null),
      fallback: field.fallback ?? null,
      none: field.none === true,
    })),
    temperature: task.temperature ?? null,
    promptMode: task.promptMode ?? null,
    // INC-1959: named only where a task sets them, so a task without them keeps its line.
    ...(task.wordings === undefined ? {} : { wordings: task.wordings }),
    ...(task.thinking === undefined ? {} : { thinking: task.thinking }),
    ...(task.maxOutputTokens === undefined ? {} : { maxOutputTokens: task.maxOutputTokens }),
    schema: task.provider === "gemini-text" ? providerSchemaOf(task.output) : null,
  });
}

function wordsHash(task: TaskWords): string {
  return createHash("sha256").update(wordsOf(task)).digest("hex");
}

function readVersionRecord(text: string): Map<string, { version: number; hash: string }> {
  const record = new Map<string, { version: number; hash: string }>();
  for (const line of text.split("\n")) {
    if (line.trim() === "" || line.startsWith("#")) continue;
    const [id = "", version = "", hash = ""] = line.split(" | ").map((part) => part.trim());
    record.set(id, { version: Number(version), hash });
  }
  return record;
}

function versionFindings(
  tasks: readonly TaskWords[],
  record: Map<string, { version: number; hash: string }>,
): string[] {
  const found: string[] = [];
  for (const task of tasks) {
    const line = record.get(task.id);
    const hash = wordsHash(task);
    if (line === undefined) {
      found.push(
        `${task.id}: no line in the version record: write ${task.id} | ${task.version} | ${hash}`,
      );
    } else if (line.version !== task.version) {
      found.push(
        `${task.id}: version ${task.version}, its line says ${line.version}: write ${task.id} | ${task.version} | ${hash}`,
      );
    } else if (line.hash !== hash) {
      found.push(
        `${task.id}: its words changed under version ${task.version}: raise the task's version and write ${task.id} | ${task.version + 1} | ${hash} in the same commit`,
      );
    }
  }
  for (const id of record.keys()) {
    if (!tasks.some((task) => task.id === id))
      found.push(`${id}: a line with no task in the registry`);
  }
  return found;
}

describe("AI gateway conformance", () => {
  const rows = walkFiles(["src", "e2e", "scripts"], { ext: ["ts", "tsx"], skipTests: true }).map(
    (file) => ({
      file: relative(process.cwd(), file) || file,
      ...findings(file, readFileSync(file, "utf8")),
    }),
  );
  const found = rows
    .filter((row) => row.host || row.env.length > 0 || row.standIn)
    .map((row) => row.file);
  const allowed = readAllowlist("scripts/conformance/ai-gateway-allowlist.txt", found);
  it("GWC-1 provider hosts live in adapters or the expiring allowlist", () => {
    expect(rows.filter((row) => row.host && !allowed.has(row.file))).toEqual([]);
  });
  it("GWC-2 provider keys/models and stand-in reads live under ai", () => {
    expect(rows.filter((row) => row.env.length > 0 && !allowed.has(row.file))).toEqual([]);
  });
  it("GWC-3 registered feature names match the newest migration", () => {
    expect([...AI_FEATURES].sort()).toEqual(migrationAiFeatures());
  });
  it("GWC-4 tasks bound deadlines and every string output and close instructions", () => {
    for (const task of AI_TASKS) {
      expect(task.timeoutMs).toBeLessThanOrEqual(120_000);
      const valid = task.fake({ alias: "cocacola", name: "Sofas" }) as Record<string, unknown>;
      expect(task.output.safeParse(valid).success).toBe(true);
      // An unknown key never survives the schema: refused outright (strict) or
      // stripped (the photo screen's object, whose responseSchema already names
      // every key).
      const withExtra = task.output.safeParse({ ...valid, extra: true });
      if (withExtra.success) {
        expect(withExtra.data).not.toHaveProperty("extra");
      }
      for (const [key, value] of Object.entries(valid)) {
        if (typeof value === "string") {
          // Bounded either by refusal or by the task's own clamp (the writing
          // helper's transform cuts to the field's ceiling before the bounds).
          const oversized = task.output.safeParse({ ...valid, [key]: "x".repeat(10_000) });
          if (oversized.success) {
            const stored = (oversized.data as Record<string, unknown>)[key];
            expect(typeof stored === "string" && stored.length < 10_000).toBe(true);
          }
        }
      }
      const rendered = render(task, {});
      if (task.promptMode === "inline") {
        expect(rendered.user).toContain(UNTRUSTED_RULE);
        expect(rendered.user.split(UNTRUSTED_RULE)).toHaveLength(2);
      } else {
        expect(rendered.system.endsWith(UNTRUSTED_RULE)).toBe(true);
        expect(rendered.system.split(UNTRUSTED_RULE)).toHaveLength(2);
      }
    }
  });
  it("GWC-8 image-answer tasks declare an image schema; every input image is bounded and required whole-image tasks declare all", () => {
    type TaskShape = {
      id: string;
      provider: string;
      images?: { max: number; maxBytes: number; all?: true };
      output: { safeParse: (value: unknown) => { success: boolean } };
    };
    const problems = (task: TaskShape): string[] => {
      const found: string[] = [];
      // The two image providers (turn 19, ruling R3 d): a text model and the
      // translation adapter answer text, never image bytes.
      if (task.provider === "gemini-image" || task.provider === "photoroom-segment") {
        const image = task.output.safeParse({ bytes: new Uint8Array([1]), mime: "image/png" });
        if (!image.success) found.push(`${task.id}: no image output schema`);
        const text = task.output.safeParse({ text: "rendered as text" });
        if (text.success) found.push(`${task.id}: an image answer parses as text`);
      }
      if (
        (task.id === "photo_screen" ||
          task.id === "background_removal" ||
          task.id === "planted_removal") &&
        task.images?.all !== true
      )
        found.unshift(`${task.id}: no images.all`);
      if (task.images !== undefined) {
        if (!(task.images.max > 0)) found.push(`${task.id}: no images.max`);
        if (!(task.images.maxBytes > 0)) found.push(`${task.id}: no images.maxBytes`);
      }
      return found;
    };
    expect(AI_TASKS.flatMap((task) => problems(task))).toEqual([]);
    // The planted task: a Photoroom task without images.all and with a text
    // output is flagged on both counts.
    const background = AI_TASKS.find((task) => task.id === "background_removal");
    const nameCheck = AI_TASKS.find((task) => task.id === "name_check");
    if (background === undefined || nameCheck === undefined) throw new Error("missing task");
    const planted: TaskShape = {
      ...background,
      id: "planted_removal",
      images: { max: 1, maxBytes: 4_000_000 },
      output: nameCheck.output,
    };
    expect(problems(planted)).toEqual([
      "planted_removal: no images.all",
      "planted_removal: no image output schema",
    ]);
  });
  it("GWC-9 a task's units are a pure count of its material, and a task without them is metered as 1", () => {
    type UnitsTask = { id: string; units?: (material: AiMaterial) => unknown };
    const IMPURE: RegExp[] = [
      /\basync\b/,
      /\bawait\b/,
      /\bfetch\(/,
      /\bupstream\(/,
      /process\.env/,
      /\bimport\(/,
      /\.rpc\(/,
      /\bDate\.now\(/,
      /\bMath\.random\(/,
      /\bconsole\./,
    ];
    const material = { target: "am", texts: ["Hello", "{count} items"] };
    const problems = (task: UnitsTask): string[] => {
      if (task.units === undefined) return [];
      const text = task.units.toString();
      const found = IMPURE.filter((pattern) => pattern.test(text)).map(
        (pattern) => `${task.id}: units ${pattern.source}`,
      );
      let first: unknown;
      let second: unknown;
      try {
        first = task.units(material);
        second = task.units(material);
      } catch {
        return [...found, `${task.id}: units throws`];
      }
      if (typeof first !== "number" || !Number.isInteger(first) || first < 0 || first !== second)
        found.push(`${task.id}: units is not a stable count`);
      return found;
    };
    const tasks: readonly UnitsTask[] = AI_TASKS;
    expect(tasks.flatMap((task) => problems(task))).toEqual([]);
    // The site's text task counts the characters it sends: 5 + 13.
    expect(tasks.find((task) => task.id === "site_translation")?.units?.(material)).toBe(18);
    // The planted task: units that read the network are reported on every count.
    const planted: UnitsTask = {
      id: "planted_units",
      units: async () => (await fetch("https://example.invalid")).status,
    };
    // No real request leaves the test: the planted read meets a stub.
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(null, { status: 200 })),
    );
    try {
      expect(problems(planted)).toEqual([
        "planted_units: units \\basync\\b",
        "planted_units: units \\bawait\\b",
        "planted_units: units \\bfetch\\(",
        "planted_units: units is not a stable count",
      ]);
    } finally {
      vi.unstubAllGlobals();
    }
    // A task without units is metered as 1: the gateway's one spend call.
    const gateway = codeOf(readFileSync("src/server/ai/gateway.ts", "utf8"));
    expect(gateway).toMatch(/let units = 1;/);
    expect(gateway).toMatch(/units = task\.units !== undefined \? task\.units\(resolved\) : 1;/);
    expect(gateway).toMatch(
      /recordAiSpend\(task\.feature, units, log, usage === null \? null : \{ model, usage \}\)/,
    );
  });
  /**
   * Stage 2, part 3 (DEC-580) — the reviewer is never the translator: the registry's load refuses a
   * pair that names one model fallback or one environment name, and the stamps differ as registered.
   */
  it("GWC-11 the reviewer is never the translator: a planted registry whose review names the translator's fallback or environment name is refused, and the stamps of the registered pair differ", () => {
    const translator = AI_TASKS.find((task) => task.id === "site_translation");
    const reviewer = AI_TASKS.find((task) => task.id === "translation_review");
    if (translator === undefined || reviewer === undefined) throw new Error("missing task");
    expect(reviewerIsTranslator(AI_TASKS)).toBe(false);
    expect(translator.model.fallback).not.toBe(reviewer.model.fallback);
    expect(translator.model.env).not.toBe(reviewer.model.env);
    const sameFallback = {
      ...reviewer,
      model: { ...reviewer.model, fallback: translator.model.fallback },
    };
    const sameEnv = { ...reviewer, model: { ...reviewer.model, env: translator.model.env } };
    expect(reviewerIsTranslator([translator, sameFallback])).toBe(true);
    expect(reviewerIsTranslator([translator, sameEnv])).toBe(true);
    expect(taskStamp("translation_review").model).not.toBe(taskStamp("site_translation").model);
    // The load itself calls the check, so a registry that fails it never loads.
    expect(codeOf(readFileSync("src/server/ai/tasks.ts", "utf8"))).toMatch(
      /if \(reviewerIsTranslator\(AI_TASKS\)\)\s*throw new Error/,
    );
  });
  /**
   * Stage 2, part 3 — the checks module is pure (DEC-580): the only module it may import is the token
   * rules, which import nothing; no client, no gateway, no module that reads the environment or the
   * network, and no call that does.
   */
  it("GWC-13 the checks module is pure: it imports no client, no gateway and no server module that reads the environment or the network; a planted import is reported", () => {
    const ALLOWED = new Set(["./ai/translate-tokens"]);
    const impure = (source: string): string[] => {
      const code = codeOf(source);
      const imports = [
        ...[...code.matchAll(/\bfrom\s+["']([^"']+)["']/g)].map((match) => match[1] ?? ""),
        ...[...code.matchAll(/\b(?:import|require)\(\s*["']([^"']+)["']/g)].map(
          (match) => match[1] ?? "",
        ),
        ...[...code.matchAll(/^\s*import\s+["']([^"']+)["']/gm)].map((match) => match[1] ?? ""),
      ];
      const calls = [/process\.env/, /\bfetch\(/, /\bupstream\(/, /\bsupabase/i, /\.rpc\(/];
      return [
        ...imports.filter((specifier) => !ALLOWED.has(specifier)).map((s) => `import ${s}`),
        ...calls.filter((pattern) => pattern.test(code)).map((pattern) => `call ${pattern.source}`),
      ];
    };
    expect(impure(readFileSync("src/server/translation-checks.ts", "utf8"))).toEqual([]);
    // The one module it may import imports nothing itself.
    expect(impure(readFileSync("src/server/ai/translate-tokens.ts", "utf8"))).toEqual([]);
    const planted = [
      'import { aiCall } from "./ai/gateway";',
      'import { supabaseAdmin } from "@/integrations/supabase/client.server";',
      'import { aiGate } from "./ai/meter";',
      'const lazy = await import("@/server/upstream");',
      "const key = process.env.GEMINI_API_KEY;",
    ].join("\n");
    expect(impure(planted)).toEqual([
      "import ./ai/gateway",
      "import @/integrations/supabase/client.server",
      "import ./ai/meter",
      "import @/server/upstream",
      "call process\\.env",
      "call \\bsupabase",
    ]);
  });
  /**
   * Stage 2, part 3 (DEC-581) — the server's key speaks about a translation's verdict in ONE place:
   * no file under src/ but the verdict module names a verdict function (the generated types and the
   * tests aside), and no file but the translate route imports that module.
   */
  it("GWC-12 no source file under src/ but the one verdict module names a verdict function, and no file but the translate route imports that module; a planted second caller is reported", () => {
    const MODULE = "src/server/translation-verdict.ts";
    const ROUTE = "src/routes/api/translate.ts";
    const GENERATED = "src/integrations/supabase/types.ts";
    const read = (file: string, text: string) => {
      const code = codeOf(text);
      return {
        file,
        names: /\b(?:ui|entity)_translation_verdict\b/.test(code),
        imports: /["'][^"']*\btranslation-verdict["']/.test(code),
      };
    };
    const judge = (rows: ReturnType<typeof read>[]) => ({
      namers: rows
        .filter((row) => row.names && row.file !== MODULE && row.file !== GENERATED)
        .map((row) => row.file),
      importers: rows.filter((row) => row.imports && row.file !== ROUTE).map((row) => row.file),
    });
    const tree = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true }).map((file) =>
      read(relative(process.cwd(), file) || file, readFileSync(file, "utf8")),
    );
    expect(judge(tree)).toEqual({ namers: [], importers: [] });
    // The module itself names a verdict function, so the guard is reading what it claims to read.
    expect(tree.find((row) => row.file === MODULE)?.names).toBe(true);
    // The planted second caller: one file that names a function, one that imports the module.
    expect(
      judge([
        read("src/lib/planted-a.ts", 'await client.rpc("ui_translation_verdict", {});'),
        read(
          "src/lib/planted-b.ts",
          'import { recordTranslationVerdict } from "@/server/translation-verdict";',
        ),
        read(ROUTE, 'import { recordTranslationVerdict } from "@/server/translation-verdict";'),
      ]),
    ).toEqual({ namers: ["src/lib/planted-a.ts"], importers: ["src/lib/planted-b.ts"] });
  });
  /** Lane CTA — what stands is read with the server's key in ONE place, and only the translate route asks. */
  it("GWC-17 no file but the translate route imports the reading of what stands by value; a planted second caller is reported and a type-only import is not", () => {
    const ROUTE = "src/routes/api/translate.ts";
    const importers = (files: { file: string; text: string }[]) =>
      files
        .filter(({ text }) =>
          /(?<!import type [^;]*)from\s+["'][^"']*\btranslation-standing["']/.test(codeOf(text)),
        )
        .map(({ file }) => file);
    const tree = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true }).map((file) => ({
      file: relative(process.cwd(), file) || file,
      text: readFileSync(file, "utf8"),
    }));
    expect(importers(tree)).toEqual([ROUTE]);
    expect(
      importers([
        {
          file: "src/lib/planted-a.ts",
          text: 'import { readStanding } from "@/server/translation-standing";',
        },
        {
          file: "src/lib/planted-b.ts",
          text: 'import type { Standing } from "@/server/translation-standing";',
        },
      ]),
    ).toEqual(["src/lib/planted-a.ts"]);
  });
  /**
   * Stage 2, part 4 (DEC-582) — the server's key speaks about a language's test in ONE place: no file
   * under src/ but the test's hand names a function of the test or the kit's core that the service role
   * alone runs (the generated types and the tests aside), and no file but the test's route imports that
   * module by value. A type-only import carries no key and no call, and is not an import here.
   */
  it("GWC-15 no source file under src/ but the one test module names a function of the translation test or the kit's core that the service role alone runs, and no file but the test's route imports that module; a planted second caller is reported", () => {
    const MODULE = "src/server/translation-test-hand.ts";
    const ROUTE = "src/routes/api/translate-test.ts";
    const GENERATED = "src/integrations/supabase/types.ts";
    const read = (file: string, text: string) => {
      const code = codeOf(text);
      return {
        file,
        names: /\b(?:translation_test_chunk|translation_test_record|translation_kit_core)\b/.test(
          code,
        ),
        imports: /(?<!import type [^;]*)from\s+["'][^"']*\btranslation-test-hand["']/.test(code),
      };
    };
    const judge = (rows: ReturnType<typeof read>[]) => ({
      namers: rows
        .filter((row) => row.names && row.file !== MODULE && row.file !== GENERATED)
        .map((row) => row.file),
      importers: rows.filter((row) => row.imports && row.file !== ROUTE).map((row) => row.file),
    });
    const tree = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true }).map((file) =>
      read(relative(process.cwd(), file) || file, readFileSync(file, "utf8")),
    );
    expect(judge(tree)).toEqual({ namers: [], importers: [] });
    // The module itself names its functions, and the route imports it, so the guard reads what it claims.
    expect(tree.find((row) => row.file === MODULE)?.names).toBe(true);
    expect(tree.find((row) => row.file === ROUTE)?.imports).toBe(true);
    // The planted second callers: a file that names a function, a file that imports the module by value,
    // and a type-only import, which is allowed.
    expect(
      judge([
        read("src/lib/planted-a.ts", 'await client.rpc("translation_test_record", {});'),
        read("src/lib/planted-b.ts", 'await client.rpc("translation_kit_core", {});'),
        read(
          "src/lib/planted-c.ts",
          'import { recordTestChunk } from "@/server/translation-test-hand";',
        ),
        read(
          "src/lib/planted-d.ts",
          'import type { TestChunkItem } from "@/server/translation-test-hand";',
        ),
        read(ROUTE, 'import { recordTestChunk } from "@/server/translation-test-hand";'),
      ]),
    ).toEqual({
      namers: ["src/lib/planted-a.ts", "src/lib/planted-b.ts"],
      importers: ["src/lib/planted-c.ts"],
    });
  });
  /**
   * Stage 2, part 4 (DEC-582) — the test measures the pair's two models and no third: the registry's
   * load refuses a test task that names another model than the pair's.
   */
  it("GWC-14 the test's tasks ride the pair's models: a planted registry in which translation_back or translation_versus leaves the reviewer's model, or translation_same the translator's, is refused", () => {
    const task = (id: string) => {
      const found = AI_TASKS.find((entry) => entry.id === id);
      if (found === undefined) throw new Error(`missing task ${id}`);
      return found;
    };
    const translator = task("site_translation");
    const reviewer = task("translation_review");
    const [back, same, versus] = [
      task("translation_back"),
      task("translation_same"),
      task("translation_versus"),
    ];
    expect(translationTestLeavesThePair(AI_TASKS)).toBe(false);
    expect(back.model).toEqual(reviewer.model);
    expect(versus.model).toEqual(reviewer.model);
    expect(same.model).toEqual(translator.model);
    // The registered pair's stamps: the test's tasks answer under the pair's models.
    expect(taskStamp("translation_back").model).toBe(taskStamp("translation_review").model);
    expect(taskStamp("translation_versus").model).toBe(taskStamp("translation_review").model);
    expect(taskStamp("translation_same").model).toBe(taskStamp("site_translation").model);
    const registry = (id: string, model: { env: string; fallback: string }) =>
      AI_TASKS.map((entry) => (entry.id === id ? { ...entry, model } : entry));
    const other = { env: "GEMINI_OTHER_MODEL", fallback: "gemini-other" };
    for (const id of ["translation_back", "translation_versus", "translation_same"]) {
      expect(translationTestLeavesThePair(registry(id, other))).toBe(true);
      expect(
        translationTestLeavesThePair(registry(id, { ...task(id).model, env: other.env })),
      ).toBe(true);
      expect(
        translationTestLeavesThePair(registry(id, { ...task(id).model, fallback: other.fallback })),
      ).toBe(true);
    }
    // back and versus on the translator's model, same on the reviewer's: each is refused.
    expect(translationTestLeavesThePair(registry("translation_back", translator.model))).toBe(true);
    expect(translationTestLeavesThePair(registry("translation_same", reviewer.model))).toBe(true);
    // A registry that lacks a test task is refused too.
    expect(
      translationTestLeavesThePair(AI_TASKS.filter((entry) => entry.id !== "translation_same")),
    ).toBe(true);
    // The load itself calls the check, so a registry that fails it never loads.
    expect(codeOf(readFileSync("src/server/ai/tasks.ts", "utf8"))).toMatch(
      /if \(translationTestLeavesThePair\(AI_TASKS\)\)\s*throw new Error/,
    );
  });
  /**
   * INC-1504 — a task's version names its words (DEC-582): the record holds one line for each task of
   * the registry, its id, its version and the sha256 of its words; a change of the words under the
   * same version fails, and the failure names the new line.
   */
  it("GWC-16 a task's version names its words: every task of the registry has its line of id, version and hash; a planted change of an instruction, of a field's label, of a temperature and of an answer's shape under the same version is each refused, and so are a task with no line and a line with no task", () => {
    const RECORD = "scripts/conformance/ai-task-versions.txt";
    const record = readVersionRecord(readFileSync(RECORD, "utf8"));
    const findings = versionFindings(AI_TASKS, record);
    expect(findings, findings.join("\n")).toEqual([]);
    expect(record.size).toBe(AI_TASKS.length);
    const task = AI_TASKS.find((entry) => entry.id === "translation_review");
    if (task === undefined) throw new Error("missing task");
    const planted = (change: Partial<TaskWords>): TaskWords[] => [{ ...task, ...change }];
    const lines = readVersionRecord(
      `${task.id} | ${task.version} | ${wordsHash(task)}\nplanted_line | 1 | ${"0".repeat(64)}\n`,
    );
    const first = (change: Partial<TaskWords>) => versionFindings(planted(change), lines)[0] ?? "";
    // Unchanged: only the line with no task is reported.
    expect(versionFindings(planted({}), lines)).toEqual([
      "planted_line: a line with no task in the registry",
    ]);
    expect(first({ instruction: `${task.instruction} Be brief.` })).toContain(
      `${task.id}: its words changed under version ${task.version}`,
    );
    expect(
      first({
        fields: task.fields.map((field, at) =>
          at === 0 ? { ...field, label: "Language" } : field,
        ),
      }),
    ).toContain(`${task.id}: its words changed under version ${task.version}`);
    expect(first({ wordings: { other: "Say so." } })).toContain(
      `${task.id}: its words changed under version ${task.version}`,
    );
    expect(first({ temperature: 0.5 })).toContain(
      `${task.id}: its words changed under version ${task.version}`,
    );
    expect(first({ output: z.object({ items: z.array(z.string()) }).strict() })).toContain(
      `${task.id}: its words changed under version ${task.version}`,
    );
    // The fix the failure asks for: the version raised with its new line is accepted.
    const raised = { ...task, version: task.version + 1, temperature: 0.5 };
    const newLine = readVersionRecord(`${raised.id} | ${raised.version} | ${wordsHash(raised)}\n`);
    expect(versionFindings([raised], newLine)).toEqual([]);
    // A raised version without its line's new hash, and a task with no line, are refused.
    expect(versionFindings([{ ...task, version: task.version + 1 }], lines).join("\n")).toContain(
      `${task.id}: version ${task.version + 1}, its line says ${task.version}: write `,
    );
    expect(versionFindings([{ ...task, id: "planted_task" }], lines).join("\n")).toContain(
      "planted_task: no line in the version record: write ",
    );
  });
  it("GWC-5 planted provider call and secret read are both reported", () => {
    const planted =
      'fetch("https://generativelanguage.googleapis.com/v1beta/models/x:generateContent", { headers: { key: process.env.GEMINI_API_KEY } });';
    const found = findings("src/server/planted.ts", planted);
    expect(found.host).toBe(true);
    expect(found.env).toEqual(["GEMINI_API_KEY"]);
  });
  it("GWC-6 every stand-in call with an AI flag outside the gateway is allowlisted", () => {
    expect(rows.filter((row) => row.standIn && !allowed.has(row.file))).toEqual([]);
  });
  it("GWC-7 a planted file holding each env-read form once is reported once per form", () => {
    const planted = [
      "const a = process.env.GEMINI_API_KEY;",
      'const b = process.env["PHOTOROOM_API_KEY"];',
      "const c = process.env['GOOGLE_TRANSLATE_API_KEY'];",
      "const { OPENAI_KEY } = process.env;",
      "const d = import.meta.env.GEMINI_FAKE;",
      'serverEnv("ANTHROPIC_API_KEY");',
      'vi.stubEnv("E2E_FAKE_ASSIST", "1");',
      'standInMode("AI_FAKE");',
    ].join("\n");
    expect(findings("src/server/planted.ts", planted).env.sort()).toEqual(
      [
        "GEMINI_API_KEY",
        "PHOTOROOM_API_KEY",
        "GOOGLE_TRANSLATE_API_KEY",
        "OPENAI_KEY",
        "GEMINI_FAKE",
        "ANTHROPIC_API_KEY",
        "E2E_FAKE_ASSIST",
        "AI_FAKE",
      ].sort(),
    );
  });
  /**
   * Foundations turn A1 (INC-952, DEC-280) — every task declares whether it judges a person, in
   * its own registry entry, literally true or false: the type requires the key, and this census
   * reads the source so a task cannot inherit, spread or compute its mark.
   */
  it("GWC-10 every task in tasks.ts declares its person-mark literally, and a planted task without one is reported", () => {
    const unmarked = (source: string): string[] =>
      source
        .split("defineTask({")
        .slice(1)
        .filter((entry) => !/\n\s*judgesPerson: (?:true|false),/.test(entry))
        .map((entry) => /id: "([^"]+)"/.exec(entry)?.[1] ?? "<no id>");
    const source = readFileSync("src/server/ai/tasks.ts", "utf8");
    expect(source.split("defineTask({").length - 1).toBe(AI_TASKS.length);
    expect(unmarked(source)).toEqual([]);
    for (const task of AI_TASKS) expect(typeof task.judgesPerson).toBe("boolean");
    const planted = [
      'defineTask({\n    id: "marked",\n    judgesPerson: true,\n  })',
      'defineTask({\n    id: "planted_judge",\n    feature: "x",\n  })',
    ].join("\n");
    expect(unmarked(planted)).toEqual(["planted_judge"]);
  });
});
