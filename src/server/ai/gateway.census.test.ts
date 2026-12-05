import { readFileSync } from "node:fs";
import { relative } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { codeOf, readAllowlist, walkFiles } from "../../../scripts/conformance/kit";
import { AI_FEATURES } from "./meter";
import { taskStamp } from "./gateway";
import { AI_TASKS, reviewerIsTranslator, type AiMaterial } from "./tasks";
import { migrationAiFeatures } from "./features-census";
import { render } from "./template";
import { UNTRUSTED_RULE } from "@/lib/untrusted-text";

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
    expect(gateway).toMatch(/recordAiSpend\(task\.feature, units, log\)/);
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
