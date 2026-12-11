import { describe, expect, it, vi } from "vitest";

vi.mock("@/server/supabase/user-client", () => ({ logRouteError: vi.fn() }));

import type { JobRun } from "@/server/jobs/job-core";
import {
  sha256Hex,
  translationWork,
  type ClaimedTranslation,
  type TranslationDoors,
} from "./ad-translation-run";

/**
 * Stage 2 B8 — THE AD TRANSLATION RUN's work, with its two doors, its model call and its gate
 * stood in. No test asserts an ad's text in a log line: the lines name the job and a code.
 */
const KIT = { name_en: "Oromo", name_native: "", guide: "", terms: [], keep: [], examples: [] };

function job(over: Partial<ClaimedTranslation> = {}): ClaimedTranslation {
  return {
    job: "00000000-0000-4000-8000-000000000001",
    claim: "00000000-0000-4000-8000-000000000002",
    listing: "00000000-0000-4000-8000-000000000003",
    target: "om",
    source_language: "en",
    fingerprint: "a".repeat(64),
    texts: {
      title: "Blue chair",
      description: "Two years old, 1200 birr",
      answers: { note: "Pickup only" },
    },
    previous: null,
    kit: KIT,
    ...over,
  };
}

function harness(jobs: ClaimedTranslation[], refuse?: string) {
  const records: Parameters<TranslationDoors["record"]>[0][] = [];
  const lines: string[] = [];
  const doors: TranslationDoors = {
    claim: vi.fn(async () => jobs),
    record: vi.fn(async (args) => {
      records.push(args);
      return refuse === undefined ? { ok: true as const } : { ok: false as const, code: refuse };
    }),
  };
  const run: JobRun = {
    admin: {} as JobRun["admin"],
    log: (line) => lines.push(line),
    now: () => 0,
    counts: { asked: 0, clean: 0, imitates: 0, unavailable: 0 },
  };
  return { doors, run, records, lines };
}

const open = vi.fn(async () => ({ on: true as const }));

/** A model that echoes each text with a mark, so the numbers stay; the source is the caller's word. */
function model(source = "en", edit: (text: string) => string = (text) => `T:${text}`) {
  return vi.fn(async (_task: "ad_translation", material: unknown) => {
    const texts = (material as { texts: string[] }).texts;
    return {
      ok: true as const,
      fake: false,
      latencyMs: 1,
      value: { source, items: texts.map((text, index) => ({ n: index + 1, text: edit(text) })) },
    };
  });
}

describe("the ad translation run (Stage 2 B8)", () => {
  it("ADT-1 a switched-off or spent feature claims nothing and says which", async () => {
    const h = harness([job()]);
    const off = vi.fn(async () => ({ on: false as const, reason: "staff" as const }));
    expect(await translationWork(h.run, h.doors, model(), off)).toEqual({
      outcome: "switch_off",
      reason: "ad_translation",
    });
    const spent = vi.fn(async () => ({ on: false as const, reason: "budget" as const }));
    expect(await translationWork(h.run, h.doors, model(), spent)).toEqual({
      outcome: "budget_spent",
      reason: "ad_translation",
    });
    expect(h.doors.claim).not.toHaveBeenCalled();
    expect(h.records).toEqual([]);
  });

  it("ADT-2 every field is asked in one call and stored with the fingerprint and each field's hash", async () => {
    const h = harness([job()]);
    const call = model();
    expect(await translationWork(h.run, h.doors, call, open)).toEqual({
      outcome: "ok",
      reason: null,
    });
    expect(call).toHaveBeenCalledTimes(1);
    expect(h.records).toHaveLength(1);
    const record = h.records[0];
    expect(record?.p_outcome).toBe("translated");
    expect(record?.p_fingerprint).toBe("a".repeat(64));
    expect(record?.p_title).toBe("T:Blue chair");
    expect(record?.p_answers).toEqual({ note: "T:Pickup only" });
    expect(record?.p_sources).toEqual({
      title: await sha256Hex("Blue chair"),
      description: await sha256Hex("Two years old, 1200 birr"),
      "answers.note": await sha256Hex("Pickup only"),
    });
    expect(h.run.counts).toEqual({ asked: 1, clean: 1, imitates: 0, unavailable: 0 });
  });

  it("ADT-3 a field unchanged since the earlier translation keeps it; only the changed field is asked (DEC-149)", async () => {
    const previous = {
      sources: { title: await sha256Hex("Blue chair"), description: await sha256Hex("Old words") },
      title: "Kept title",
      description: "Old translation",
      answers: {},
    };
    const h = harness([
      job({ previous, texts: { title: "Blue chair", description: "New words 7", answers: {} } }),
    ]);
    const call = model();
    await translationWork(h.run, h.doors, call, open);
    expect((call.mock.calls[0]?.[1] as { texts: string[] }).texts).toEqual(["New words 7"]);
    expect(h.records[0]?.p_title).toBe("Kept title");
    expect(h.records[0]?.p_description).toBe("T:New words 7");
  });

  it("ADT-4 a translation that adds a number or drops one stores nothing: a failed try with law 6's codes", async () => {
    const h = harness([job()]);
    await translationWork(
      h.run,
      h.doors,
      model("en", (text) => `${text} 0911223344`),
      open,
    );
    expect(h.records[0]).toMatchObject({
      p_outcome: "failed",
      p_failure: "checks",
      p_title: null,
      p_answers: null,
    });
    expect(h.records[0]?.p_codes).toContain("numbers");
    expect(h.run.counts).toEqual({ asked: 1, clean: 0, imitates: 0, unavailable: 1 });
  });

  it("ADT-5 an ad already written in the target language closes same, with no text stored", async () => {
    const h = harness([job({ source_language: null })]);
    await translationWork(h.run, h.doors, model("om"), open);
    expect(h.records[0]).toMatchObject({ p_outcome: "same", p_title: null, p_sources: null });
    expect(h.run.counts.clean).toBe(1);
  });

  it("ADT-6 a failed call is a failed try by its reason; a gate answer mid-run ends the run and records nothing for that job", async () => {
    const failing = vi.fn(async () => ({ ok: false as const, reason: "timeout" as const }));
    const h = harness([job()]);
    await translationWork(h.run, h.doors, failing, open);
    expect(h.records[0]).toMatchObject({
      p_outcome: "failed",
      p_failure: "timeout",
      p_codes: null,
    });

    const gated = vi.fn(async () => ({
      ok: false as const,
      reason: "budget" as const,
      gate: true as const,
    }));
    const g = harness([job(), job()]);
    expect(await translationWork(g.run, g.doors, gated, open)).toEqual({
      outcome: "budget_spent",
      reason: "mid_run",
    });
    expect(g.records).toEqual([]);
  });

  it("ADT-7 a refused record counts as unavailable and its line names the job and the code, never the ad's text", async () => {
    const h = harness([job()], "stale");
    await translationWork(h.run, h.doors, model(), open);
    expect(h.run.counts).toEqual({ asked: 1, clean: 0, imitates: 0, unavailable: 1 });
    expect(h.lines).toEqual(["ad_translation_record 00000000-0000-4000-8000-000000000001: stale"]);
    expect(h.lines.join(" ")).not.toContain("chair");
  });

  it("ADT-8 a kit out of shape fails the job's try without a model call", async () => {
    const h = harness([job({ kit: { terms: "x" } })]);
    const call = model();
    await translationWork(h.run, h.doors, call, open);
    expect(call).not.toHaveBeenCalled();
    expect(h.records[0]).toMatchObject({ p_outcome: "failed", p_failure: "unavailable" });
  });
});
