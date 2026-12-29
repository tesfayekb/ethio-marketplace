import { beforeEach, describe, expect, it, vi } from "vitest";

import type { RouteAnswer, RouteInit, RoutePath } from "@/lib/route-client";

import { entityItemOf, nameCatalogueOf } from "./name-context";

/** Lane LRT — a name item as its one maker writes it (a name the catalogue does not hold: no note). */
const NAME_ITEM = entityItemOf(
  { entityType: "category", entityId: "x", field: "name", sourceValue: "s" },
  nameCatalogueOf({}),
  500,
);

/**
 * Foundations turn 19 — the machine-translation client on callRoute
 * (CHANGE 5, ruling R4): the route's per-item reason codes map to existing
 * keys and carry no detail line; every non-answered kind throws today's words.
 */
const route = vi.hoisted(() => ({
  answer: { kind: "signedOut" } as RouteAnswer,
  calls: [] as { path: RoutePath; init: RouteInit | undefined }[],
}));
vi.mock("@/lib/route-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/route-client")>()),
  callRoute: async (path: RoutePath, init?: RouteInit) => {
    route.calls.push({ path, init });
    return route.answer;
  },
}));

const db = vi.hoisted(() => ({
  calls: [] as string[],
  args: [] as unknown[],
  data: null as unknown,
  error: null as unknown,
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: async (name: string, args?: unknown) => {
      db.calls.push(name);
      db.args.push(args);
      return { data: db.data, error: db.error };
    },
  },
}));

import { StepUpCancelled } from "@/features/auth/mfa/mfa-service";
import { ReaderError, readerFailure } from "@/lib/reader-failure";

import ROWS from "./translation-mark.fixture.json";

import {
  approveAllTranslations,
  deleteLanguage,
  fetchUiBundle,
  aiTranslate,
  aiTranslateAgain,
  aiTranslateEntities,
  importTranslations,
  listEntityTranslations,
  listLanguages,
  listProviderLanguages,
  listTranslations,
  RpcShapeError,
  saveTranslation,
  serverMessage,
  syncUiKeys,
  TRANSLATE_AGAIN_CALL_MS,
  TRANSLATE_CALL_MS,
  TRANSLATION_REFUSALS,
  translationRefusalKey,
} from "./translations-service";

function answered(status: number, payload: Record<string, unknown> | null): RouteAnswer {
  return {
    kind: "answered",
    status,
    ok: status >= 200 && status < 300,
    payload,
    error: typeof payload?.error === "string" ? payload.error : null,
    detail: typeof payload?.detail === "string" ? payload.detail : null,
    headers: new Headers(),
    bytes: null,
  };
}

beforeEach(() => {
  route.answer = { kind: "signedOut" };
  route.calls = [];
  db.calls = [];
  db.data = null;
  db.error = null;
});

describe("the machine-translation client (Foundations turn 19)", () => {
  it("TRS-1 each reason code maps to its key, and a code never becomes a detail line", () => {
    const table: [string, string][] = [
      ["providerUnavailable", "admin.translations.error.generic"],
      ["providerNoText", "admin.translations.error.generic"],
      ["permission", "admin.translations.error.permission"],
      ["stepUp", "admin.translations.error.stepUp"],
      ["scope", "admin.translations.error.scope"],
      ["baseLocked", "admin.translations.error.baseLocked"],
      ["unknownTarget", "admin.translations.error.generic"],
      ["emptyValue", "admin.translations.error.generic"],
      ["writerFailed", "admin.translations.error.generic"],
    ];
    for (const [code, key] of table) {
      expect(translationRefusalKey(new Error(code)), code).toBe(key);
      expect(serverMessage(new Error(code)), code).toBeNull();
    }
    // The routes' own codes (INC-1354) keep the words their sentences had; a code the family words
    // has no detail line.
    expect(translationRefusalKey(new Error("languageNotAssigned"))).toBe(
      "admin.translations.error.scope",
    );
    expect(serverMessage(new Error("languageNotAssigned"))).toBeNull();
    expect(translationRefusalKey(new Error("noFile"))).toBe("admin.translations.error.fileEmpty");
    expect(serverMessage(new Error("noFile"))).toBeNull();
    // An inherited member is not a code (own-key rule).
    expect(translationRefusalKey(new Error("constructor"))).toBe(
      "admin.translations.error.generic",
    );
    expect(serverMessage(new Error("constructor"))).toBeNull();
  });

  it("TRS-6 the press dial's 429 shows admin.translations.ai.rateLimited, with no detail line", async () => {
    route.answer = answered(429, { error: "rateLimited" });
    const failure = await aiTranslate({ lang: "am", items: [{ key: "k", source: "s" }] }).catch(
      (error: unknown) => error,
    );
    expect(translationRefusalKey(failure)).toBe("admin.translations.ai.rateLimited");
    expect(serverMessage(failure)).toBeNull();
    // An import's own rateLimited refusal keeps its file key.
    expect(translationRefusalKey(new Error("rateLimited"))).toBe(
      "admin.translations.error.fileTooMany",
    );
  });

  it("TRS-2b INC-1274 an ended sign-in (no session, or the route's 401) reads as session.expired, never raw", async () => {
    const translate = () => aiTranslate({ lang: "am", items: [{ key: "k", source: "s" }] });
    route.answer = { kind: "signedOut" };
    const none = await translate().catch((error: unknown) => error);
    expect(translationRefusalKey(none)).toBe("session.expired");
    expect(serverMessage(none)).toBeNull();
    route.answer = answered(401, { error: "notSignedIn" });
    const refused = await translate().catch((error: unknown) => error);
    expect(translationRefusalKey(refused)).toBe("session.expired");
  });

  it("TRS-2c INC-1274 the import's no-session answer and its 401 read as session.expired", async () => {
    route.answer = { kind: "signedOut" };
    const none = await importTranslations({ lang: "am", text: "k,v" }).catch((e: unknown) => e);
    expect(translationRefusalKey(none)).toBe("session.expired");
    route.answer = answered(401, {});
    const bare = await importTranslations({ lang: "am", text: "k,v" }).catch((e: unknown) => e);
    expect(translationRefusalKey(bare)).toBe("session.expired");
  });

  it("TRS-2 INC-1304 the non-answered kinds and a refusal are the route client's one typed failure", async () => {
    const translate = () => aiTranslate({ lang: "am", items: [{ key: "k", source: "s" }] });
    route.answer = { kind: "signedOut" };
    const signedOut = { message: "signedOut", failure: { class: "auth", status: 401 } };
    await expect(translate()).rejects.toMatchObject(signedOut);
    await expect(listProviderLanguages()).rejects.toMatchObject(signedOut);
    route.answer = { kind: "unreachable", reason: "timeout" };
    const network = { failure: { class: "network" } };
    await expect(translate()).rejects.toMatchObject(network);
    await expect(listProviderLanguages()).rejects.toMatchObject(network);
    route.answer = answered(403, { error: "languageNotAssigned" });
    await expect(translate()).rejects.toThrow("languageNotAssigned");
    route.answer = answered(502, null);
    const server = { message: "route 502", failure: { class: "server", status: 502 } };
    await expect(translate()).rejects.toMatchObject(server);
    await expect(listProviderLanguages()).rejects.toMatchObject(server);
    for (const thrown of [
      await translate().catch((e: unknown) => e),
      await importTranslations({ lang: "am", text: "k,v" }).catch((e: unknown) => e),
    ])
      expect(thrown).toBeInstanceOf(ReaderError);
    // The calls: POST with the JSON body, GET with none, both signed in.
    expect(route.calls[0]).toEqual({
      path: "/api/translate",
      init: {
        method: "POST",
        json: { scope: "ui", target_lang: "am", items: [{ key: "k", source: "s" }] },
        auth: "required",
        timeoutMs: 150_000,
      },
    });
    expect(route.calls[1]).toEqual({
      path: "/api/translate",
      init: { method: "GET", auth: "required" },
    });
  });

  it("TRS-3 a 2xx payload is narrowed by its shape, never cast", async () => {
    route.answer = answered(200, {
      done: 2,
      flagged: 1,
      failed: [{ key: "a", reason: "providerNoText" }, { key: 5 }, "x"],
    });
    expect(
      await aiTranslateEntities({
        lang: "am",
        items: [NAME_ITEM],
      }),
    ).toEqual({
      done: 2,
      flagged: 1,
      failed: [{ key: "a", reason: "providerNoText" }],
      outcomes: [],
      unshaped: 0,
    });
    route.answer = answered(200, {
      languages: [{ code: "am", name: "Amharic" }, { code: 1 }, null],
    });
    expect(await listProviderLanguages()).toEqual([{ code: "am", name: "Amharic" }]);
  });

  it("PLR-1 an answer whose languages are not a list is a failed read, never an empty picker (INC-1436)", async () => {
    route.answer = answered(200, { languages: "am" });
    await expect(listProviderLanguages()).rejects.toMatchObject({
      failure: { class: "malformed" },
    });
  });

  it("RFL-3 a flag read-back the route could not make reads as unknown (null), never 0", async () => {
    route.answer = answered(200, { done: 2, flagged: null, flagRead: "failed", failed: [] });
    expect(await aiTranslate({ lang: "am", items: [{ key: "k", source: "s" }] })).toEqual({
      done: 2,
      flagged: null,
      failed: [],
      outcomes: [],
      unshaped: 0,
    });
    route.answer = answered(200, { done: 2, failed: [] });
    expect((await aiTranslate({ lang: "am", items: [{ key: "k", source: "s" }] })).flagged).toBe(
      null,
    );
    route.answer = answered(200, { done: 2, flagged: 0, failed: [] });
    expect((await aiTranslate({ lang: "am", items: [{ key: "k", source: "s" }] })).flagged).toBe(0);
  });
});

describe("the family's doors on codes (DEC-333, F1-3)", () => {
  const coded = (message: string) => ({ code: "P0D01", message, details: null, hint: null });

  it("TRS-7 every code the family's doors raise reads its key through the one reader, with no detail line", () => {
    const table: [string, string][] = [
      ["permissionDenied", "admin.translations.error.permission"],
      ["permissionDenied:language", "admin.translations.error.scope"],
      ["baseLocked", "admin.translations.error.baseLocked"],
      ["translationFlagged", "admin.translations.error.flaggedApprove"],
      ["notFullyApproved", "admin.translations.error.coverage"],
      ["languagePublished", "admin.translations.error.deletePublished"],
      ["baseLanguage", "admin.translations.error.deleteBase"],
      ["catalogEmpty", "admin.translations.error.generic"],
      ["badValue:code", "admin.translations.error.codeInvalid"],
      ["badValue:action", "admin.translations.error.generic"],
      ["badValue:field", "admin.translations.error.generic"],
      ["tooManyRows", "admin.translations.error.fileTooMany"],
      ["rateLimited", "admin.translations.error.fileTooMany"],
      ["stepUpRequired", "admin.translations.error.stepUp"],
      ["badLanguage", "admin.translations.error.badLanguage"],
      ["emptyList", "admin.translations.error.generic"],
      ["nameRequired", "admin.categories.error.nameRequired"],
      ["pseudoLanguage", "admin.translations.error.generic"],
      ["required:value", "post.refusal.required"],
      ["tooLong:context", "post.refusal.tooLong"],
      ["unknownBatch", "admin.translations.error.generic"],
      ["unknownEntity", "admin.translations.error.generic"],
      ["unknownKey", "admin.translations.error.unknownKey"],
      ["unknownTranslation", "admin.translations.error.unknownTranslation"],
      ["unknownUser", "admin.users.error.unknownUser"],
      ["noSuchCode", "admin.translations.error.generic"],
    ];
    for (const [message, key] of table) {
      expect(translationRefusalKey(coded(message)), message).toBe(key);
      expect(serverMessage(coded(message)), message).toBeNull();
    }
    // The shell's envelope: the code and its detail from the first refusal.
    const envelope = {
      ok: false,
      code: "P0D01",
      message: "permissionDenied:language",
      refusals: [{ reason: "permissionDenied", detail: "language" }],
    };
    expect(translationRefusalKey(envelope)).toBe("admin.translations.error.scope");
    expect(serverMessage(envelope)).toBeNull();
    // Step-up stays P0009's sentence; a cancelled step-up says nothing.
    expect(translationRefusalKey({ code: "P0009", message: "step-up required" })).toBe(
      "admin.translations.error.stepUp",
    );
    expect(translationRefusalKey(new StepUpCancelled())).toBeNull();
    // A screen extends the family with its own layer's words for a code.
    const flags = {
      ...TRANSLATION_REFUSALS,
      words: { ...TRANSLATION_REFUSALS.words, catalogEmpty: "admin.translations.syncFirstTooltip" },
    } as const;
    expect(translationRefusalKey(coded("catalogEmpty"), flags)).toBe(
      "admin.translations.syncFirstTooltip",
    );
    expect(translationRefusalKey(coded("permissionDenied:language"), flags)).toBe(
      "admin.translations.error.scope",
    );
  });

  it("TRS-8 a failure the reader does not know is the generic key and keeps its own text beneath", () => {
    const failure = new Error("Failed to fetch");
    expect(translationRefusalKey(failure)).toBe("admin.translations.error.generic");
    expect(serverMessage(failure)).toBeNull();
    expect(serverMessage(new Error("  "))).toBeNull();
  });

  it("TRS-9 the import route's code keeps its detail: a translator outside the language reads the scope line", async () => {
    route.answer = answered(403, { error: "permissionDenied", detail: "language" });
    const failure = await importTranslations({ lang: "am", text: "x" }).catch((e: unknown) => e);
    expect(translationRefusalKey(failure)).toBe("admin.translations.error.scope");
    route.answer = answered(400, { error: "wrongFile", detail: "categories" });
    const shape = await importTranslations({ lang: "am", text: "x" }).catch((e: unknown) => e);
    expect(translationRefusalKey(shape)).toBe("admin.translations.error.fileShape");
    expect(serverMessage(shape)).toBeNull();
  });

  it("TRS-10 each door's answer passes its shape guard, or the call fails: never a count or a success assumed", async () => {
    db.data = { ok: true };
    await expect(saveTranslation({ key: "k", lang: "am", value: "v" })).resolves.toBeUndefined();
    for (const data of [null, {}, { ok: false }, { ok: "true" }]) {
      db.data = data;
      await expect(saveTranslation({ key: "k", lang: "am", value: "v" })).rejects.toBeInstanceOf(
        RpcShapeError,
      );
    }
    db.data = { approved: 3, skipped_flagged: "1" };
    expect(await approveAllTranslations("am")).toEqual({ approved: 3, skippedFlagged: 1 });
    db.data = { approved: 3 };
    await expect(approveAllTranslations("am")).rejects.toBeInstanceOf(RpcShapeError);
    db.data = { keys_added: 2, am_seeded: 1, languages: 4, en_upserted: 9 };
    expect(await syncUiKeys({ en: {}, am: {} })).toEqual({ inserted: 2, seeded: 1, languages: 4 });
    db.data = { en_upserted: 9 };
    await expect(syncUiKeys({ en: {}, am: {} })).rejects.toBeInstanceOf(RpcShapeError);
    db.data = { code: "zz", assignments: 1, ui_rows: 2, entity_rows: 0, revisions: 5 };
    expect(await deleteLanguage("zz")).toEqual({
      assignments: 1,
      uiRows: 2,
      entityRows: 0,
      revisions: 5,
    });
    db.data = { code: "zz" };
    await expect(deleteLanguage("zz")).rejects.toBeInstanceOf(RpcShapeError);
    route.answer = answered(200, {
      imported: 1,
      flagged: 0,
      unchanged: 2,
      skipped: 0,
      batch_id: null,
    });
    expect(await importTranslations({ lang: "am", text: "x" })).toEqual({
      imported: 1,
      flagged: 0,
      unchanged: 2,
      skipped: 0,
      batchId: null,
    });
    route.answer = answered(200, { imported: 1 });
    await expect(importTranslations({ lang: "am", text: "x" })).rejects.toBeInstanceOf(
      RpcShapeError,
    );
  });

  it("TRS-11 a door's refusal is thrown as one typed failure, for the reader", async () => {
    db.error = coded("translationFlagged");
    const failure = await saveTranslation({ key: "k", lang: "am", value: "v" }).catch(
      (e: unknown) => e,
    );
    expect(failure).toBeInstanceOf(ReaderError);
    expect(readerFailure(failure)).toMatchObject({
      class: "refused",
      code: "P0D01",
      message: "translationFlagged",
    });
    expect(translationRefusalKey(failure)).toBe("admin.translations.error.flaggedApprove");
  });
});

describe("the console's bundle read (INC-1023, turn D2)", () => {
  it("TRS-B1 reads get_ui_bundle_parts and joins the parts, written over copied", async () => {
    db.calls = [];
    db.data = { written: { a: "W", s: "W2" }, copied: { a: "C", b: "C2", e: "" } };
    expect(await fetchUiBundle("am")).toEqual({ a: "W", b: "C2", s: "W2" });
    expect(db.calls).toEqual(["get_ui_bundle_parts"]);
  });
});

it("TRS-12 the translate call carries its own 150-second deadline, for both scopes", async () => {
  route.calls = [];
  route.answer = answered(200, { done: 0, flagged: 0, failed: [] });
  await aiTranslate({ lang: "am", items: [{ key: "k", source: "s" }] });
  await aiTranslateEntities({ lang: "am", items: [] });
  expect(TRANSLATE_CALL_MS).toBe(150_000);
  expect(route.calls.map((call) => [call.path, call.init?.timeoutMs])).toEqual([
    ["/api/translate", 150_000],
    ["/api/translate", 150_000],
  ]);
});

it("TRS-13 a translate again press sends the choice on a person's texts under its own deadline, reads why each text was left, and an hour's limit is the instant to wait for", async () => {
  const again = () =>
    aiTranslateAgain({
      lang: "sw",
      person: true,
      work: { scope: "ui", items: [{ key: "k", source: "s" }] },
    });
  route.answer = answered(200, {
    done: 0,
    flagged: 0,
    failed: [],
    outcomes: [],
    left: [{ key: "k", why: "kept", codes: [], review: "ok" }, { key: "x", why: "madeUp" }, 1],
  });
  expect((await again()).left).toEqual([
    { key: "k", why: "kept" },
    { key: "x", why: "outside" },
  ]);
  expect(route.calls.at(-1)?.init).toMatchObject({
    json: { scope: "ui", target_lang: "sw", again: { person: true } },
    timeoutMs: TRANSLATE_AGAIN_CALL_MS,
  });
  expect(TRANSLATE_AGAIN_CALL_MS).toBeGreaterThanOrEqual(TRANSLATE_CALL_MS + 30_000);

  const resetsAt = "2026-12-29T07:00:00.000Z";
  route.answer = answered(429, { error: "rateLimited", resetsAt });
  await expect(again()).rejects.toMatchObject({ name: "AgainWaits", until: resetsAt });
  // An ordinary press keeps its own words for the same answer, and a limit with no instant is a failure.
  const plain = await aiTranslate({ lang: "sw", items: [{ key: "k", source: "s" }] }).catch(
    (error: unknown) => error,
  );
  expect(translationRefusalKey(plain)).toBe("admin.translations.ai.rateLimited");
  route.answer = answered(429, { error: "rateLimited" });
  const bare = await again().catch((error: unknown) => error);
  expect(translationRefusalKey(bare)).toBe("admin.translations.ai.rateLimited");
});

it("AIOFF-1 machine translation switched off reads its own words, never the general line (INC-1373) uf:A14.13", () => {
  expect(translationRefusalKey(new Error("featureOff"))).toBe(
    "admin.translations.error.featureOff",
  );
  expect(serverMessage(new Error("featureOff"))).toBeNull();
});

const LANGUAGE_ROW = {
  code: "am",
  name_en: "Amharic",
  name_native: "Amharic",
  rtl: false,
  is_base: false,
  enabled_admin: true,
  enabled_public: false,
  sort: 1,
  created_at: "2026-12-01T00:00:00Z",
  updated_at: "2026-12-01T00:00:00Z",
};

describe("LTR-3 the list's three AI fields", () => {
  it("LSV-1 the switch, its closing time and the newest test arrive with the list, counts by name", async () => {
    db.error = null;
    db.data = [
      {
        ...LANGUAGE_ROW,
        ai_approval: true,
        ai_approval_shut_at: "2026-12-05T10:00:00Z",
        ai_test: {
          run: "11111111-1111-4111-8111-111111111111",
          state: "passed",
          started_at: "2026-12-06T09:00:00Z",
          finished_at: "2026-12-06T09:30:00Z",
          done: 200,
          total: 200,
          counts: {
            total: 200,
            clean: 190,
            review_ok: 185,
            same_ok: 40,
            ai_better: 3,
            same_as_person: 30,
            person_better: 7,
            codes: { placeholders: 2 },
            reviews: { ok: 185 },
          },
          translator: {},
          reviewer: {},
        },
      },
      { ...LANGUAGE_ROW, code: "ti", ai_approval: false, ai_approval_shut_at: null, ai_test: null },
    ];
    const [first, second] = await listLanguages();
    expect(first?.aiApproval).toBe(true);
    expect(first?.aiApprovalShutAt).toBe("2026-12-05T10:00:00Z");
    expect(first?.aiTest).toEqual({
      run: "11111111-1111-4111-8111-111111111111",
      state: "passed",
      startedAt: "2026-12-06T09:00:00Z",
      finishedAt: "2026-12-06T09:30:00Z",
      done: 200,
      total: 200,
      counts: {
        total: 200,
        clean: 190,
        reviewOk: 185,
        sameOk: 40,
        aiBetter: 3,
        sameAsPerson: 30,
        personBetter: 7,
      },
      maps: {
        codes: [{ reason: "placeholders", count: 2 }],
        reviews: [{ reason: "ok", count: 185 }],
      },
    });
    expect(second).toMatchObject({ aiApproval: false, aiApprovalShutAt: null, aiTest: null });
  });

  it("LSV-2 a newest test of another shape is a typed failure, never a language with no test", async () => {
    db.error = null;
    db.data = [
      { ...LANGUAGE_ROW, ai_approval: false, ai_approval_shut_at: null, ai_test: { state: "odd" } },
    ];
    await expect(listLanguages()).rejects.toBeInstanceOf(ReaderError);
  });
});

describe("LTR-3 the finished test's two maps", () => {
  it("LSV-3 codes and review words are narrowed to the console's lists; those outside add up on the fixed line", async () => {
    db.error = null;
    db.data = [
      {
        ...LANGUAGE_ROW,
        ai_approval: false,
        ai_approval_shut_at: null,
        ai_test: {
          run: "11111111-1111-4111-8111-111111111111",
          state: "failed",
          started_at: "2026-12-06T09:00:00Z",
          finished_at: "2026-12-06T09:30:00Z",
          done: 10,
          total: 10,
          counts: {
            total: 10,
            codes: { markup: 3, madeUp: 1, otherMadeUp: 2 },
            reviews: { tone: 4, odd: 1 },
          },
        },
      },
    ];
    const [first] = await listLanguages();
    expect(first?.aiTest?.maps).toEqual({
      codes: [
        { reason: "markup", count: 3 },
        { reason: "outside", count: 3 },
      ],
      reviews: [
        { reason: "tone", count: 4 },
        { reason: "outside", count: 1 },
      ],
    });
  });
});

/** A fixture row with its note replaced (the note's column is named only in the fixture's data). */
function withNote<Row extends object>(row: Row, note: unknown): Row {
  return { ...row, [ROWS.noteKey]: note };
}

describe("LTR-2 the marks of both list readers", () => {
  beforeEach(() => {
    db.error = null;
    db.args = [];
  });

  it("TMS-1 the interface reader sends who approved and reads the mark and the narrowed reasons", async () => {
    db.data = [ROWS.interface];
    const page = await listTranslations({ lang: "am", mark: "ai" });
    expect(db.calls.at(-1)).toBe("admin_list_translations");
    expect(db.args.at(-1)).toMatchObject({ p_mark: "ai" });
    expect(page.rows[0]).toMatchObject({
      mark: "none",
      reasons: { passed: false, codes: ["markup", "outside"], review: "tone" },
    });
    await listTranslations({ lang: "am" });
    expect(db.args.at(-1)).toMatchObject({ p_mark: "all" });
    db.data = [{ ...ROWS.interface, approved_kind: "person" }, withNote(ROWS.interface, null)];
    const marks = await listTranslations({ lang: "am", mark: "person" });
    expect(db.args.at(-1)).toMatchObject({ p_mark: "person" });
    expect(marks.rows.map((row) => [row.mark, row.reasons])).toEqual([
      ["person", { passed: false, codes: ["markup", "outside"], review: "tone" }],
      ["none", null],
    ]);
    db.data = [{ ...ROWS.interface, approved_kind: "robot" }];
    expect((await listTranslations({ lang: "am" })).rows[0]?.mark).toBe("unknown");
  });

  it("TMS-2 the catalogue reader sends who approved and reads the mark and the reasons", async () => {
    db.data = [ROWS.entity];
    const page = await listEntityTranslations({ lang: "am", mark: "person" });
    expect(db.calls.at(-1)).toBe("admin_list_entity_translations");
    expect(db.args.at(-1)).toMatchObject({ p_mark: "person" });
    expect(page.rows[0]).toMatchObject({
      mark: "ai",
      reasons: { passed: true, codes: [], review: "ok" },
    });
    await listEntityTranslations({ lang: "am" });
    expect(db.args.at(-1)).toMatchObject({ p_mark: "all" });
  });

  it("TMS-3 a note of another shape is a typed failure on both readers, never a text with no note", async () => {
    for (const note of [
      "passed",
      [],
      { passed: "no", codes: [], review: null },
      { passed: false, codes: [1], review: null },
      { passed: false, codes: [], review: 3 },
    ]) {
      db.data = [withNote(ROWS.interface, note)];
      await expect(listTranslations({ lang: "am" }), JSON.stringify(note)).rejects.toBeInstanceOf(
        ReaderError,
      );
      db.data = [withNote(ROWS.entity, note)];
      await expect(
        listEntityTranslations({ lang: "am" }),
        JSON.stringify(note),
      ).rejects.toBeInstanceOf(ReaderError);
    }
  });
});

describe("what a press's answer says of each text (lane LTR-4)", () => {
  it("SVC-O1 the outcomes are read and narrowed; usedOn rides an interface item and never a catalogue item", async () => {
    route.calls = [];
    route.answer = answered(200, {
      done: 4,
      flagged: 0,
      failed: [],
      outcomes: [
        { key: "a", outcome: "approved", codes: [], review: null },
        { key: "b", outcome: "held", codes: ["markup", "madeUp"], review: "tone" },
        { key: "c", outcome: "approvedLater", codes: [], review: "invented" },
        { key: "d", outcome: "unrecorded", codes: [], review: null },
        { key: 5, outcome: "approved", codes: [], review: null },
        { key: "e", outcome: "passed", codes: "markup", review: null },
        "x",
      ],
    });
    const result = await aiTranslate({
      lang: "am",
      items: [{ key: "a", source: "s", usedOn: ["/admin"] }],
    });
    expect(result.outcomes).toEqual([
      { key: "a", outcome: "approved", codes: [], review: null },
      { key: "b", outcome: "held", codes: ["markup", "outside"], review: "tone" },
      { key: "c", outcome: "unrecorded", codes: [], review: "outside" },
      { key: "d", outcome: "unrecorded", codes: [], review: null },
    ]);
    expect(result.unshaped).toBe(3);
    expect(result.done).toBe(4);

    route.answer = answered(200, { done: 1, flagged: 0, failed: [] });
    const bare = await aiTranslateEntities({
      lang: "am",
      items: [NAME_ITEM],
    });
    expect(bare).toMatchObject({ done: 1, outcomes: [], unshaped: 0 });

    const bodies = route.calls.map((call) => call.init?.json as { items: object[] });
    expect(bodies[0]?.items[0]).toEqual({ key: "a", source: "s", usedOn: ["/admin"] });
    expect(bodies[1]?.items[0]).not.toHaveProperty("usedOn");
  });
});
