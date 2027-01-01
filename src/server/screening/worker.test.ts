import { describe, expect, it } from "vitest";
import type { AiImage } from "@/server/ai/tasks";
import { WORDING_KEY } from "@/server/ai/wording";
import {
  parseClaim,
  stageOf,
  type ClaimedJob,
  type JudgePart,
  type JudgePhoto,
  type PolicyLine,
  type StageName,
} from "./claim-shape";
import { PHOTOS_MAX } from "./judge-fields";
import { OTHER_READING } from "./judge-instructions";
import type {
  ClaimAim,
  DoorResult,
  Doors,
  FailureReason,
  Gate,
  JudgeName,
  JudgeOutcome,
  Judges,
  PhotosRead,
  RecordPass,
  ScreeningDeps,
} from "./worker-types";
import { BATCH, STOP_NEW_AFTER_MS, runScreening } from "./worker";

/**
 * Cursor stage 2, pull request B, part 2 (Part F) — the orchestrator on fake doors and fake judges
 * (SJW-1 to SJW-9; SJW-10 is rules-version.test.ts). The fake record door sends a job where the real
 * one does: a rules pass with a code to the apply stage, a clean one to the first judge, the first
 * judge to the second when the test asks, any failure to a retry.
 */

const VERSION = "c1.f1.s1.abcd1234+p1";
const POLICY: readonly PolicyLine[] = [
  { code: "contact_in_text", refuses: "contact details in the text", allows: "", names: "" },
  { code: "child_safety", refuses: "unsafe for children", allows: "", names: "" },
];

function judgePart(over: Partial<JudgePart> = {}): JudgePart {
  return {
    category: ["Home", "Sofas"],
    answers: [],
    title: "A red sofa",
    description: "Three seats, good condition.",
    price: { mode: "fixed", amount: "100", currency: "USD", period: "", unit: "", unitText: "" },
    place: { name: "Springfield", country: "XZ" },
    photos: [],
    ...over,
  };
}

function job(n: number, over: Partial<ClaimedJob> = {}): ClaimedJob {
  return {
    job: `job-${n}`,
    kind: "listing",
    claim: `claim-${n}`,
    stage: "rules",
    fingerprint: `fp-${n}`,
    rulesVersion: VERSION,
    judge: judgePart(),
    appeal: null,
    ...over,
  };
}

type Recorded = {
  job: string;
  claim: string;
  pass: RecordPass;
  answer: Record<string, unknown>;
};

type Harness = {
  deps: ScreeningDeps;
  claims: number[];
  recorded: Recorded[];
  applied: string[];
  /** The claim token each apply carried, in order. */
  appliedClaims: string[];
  judged: JudgeName[];
  /** The passes the message judges were called for, in order (cursor-stage3-b2). */
  messageJudged: JudgeName[];
  /** The material of each call of the first judge's other reading (INC-1959), in order. */
  otherReadings: Record<string, string | readonly string[]>[];
  /** The material each judge call was given, in order. */
  materials: Record<string, string | readonly string[]>[];
  /** The images each judge call was given, in order (undefined: the call carried none). */
  images: (readonly AiImage[] | undefined)[];
  /** The job each photo read was asked for, in order. */
  photoReads: string[];
  /** The aim each claim carried, in order. */
  aims: (ClaimAim | undefined)[];
  logs: string[];
  clock: { now: number };
};

type Setup = {
  /** Each claim's jobs, in order; an empty claim after the last. */
  batches?: ClaimedJob[][];
  gates?: { first: Gate; second: Gate };
  judge?: (name: JudgeName) => JudgeOutcome;
  /** The answer of the nth call of the first judge's other reading; the judge's own when not given. */
  otherReading?: (nth: number) => JudgeOutcome;
  /** Gives the run message judges that answer as this does; a run with none when not given. */
  messageJudge?: (name: JudgeName) => JudgeOutcome;
  firstOnly?: boolean;
  /** The photos reader's answer for a job; a failed read when not given. */
  photos?: (job: ClaimedJob) => PhotosRead;
  second?: boolean;
  /** The market's own names of what the first rule refuses; none when not given. */
  names?: string;
  recordRefusal?: (job: string) => string | null;
  applyAnswer?: (job: string) => DoorResult<{ closed: boolean }>;
  claimRefusal?: string;
  /** The claim's word lists by rules version; the one list for VERSION, empty, when not given. */
  words?: ReadonlyMap<string, readonly string[]>;
  tick?: number;
  aim?: ClaimAim;
};

const ANSWER: JudgeOutcome = {
  kind: "answer",
  value: { codes: [], risk: 0.1, language: "en", fit: { category: "yes" } },
};

const CODE = { code: "contact_in_text", box: "title", evidence: "red" };

function harness(setup: Setup = {}): Harness {
  const batches = [...(setup.batches ?? [[job(1)]])];
  const claims: number[] = [];
  const recorded: Recorded[] = [];
  const applied: string[] = [];
  const appliedClaims: string[] = [];
  const judged: JudgeName[] = [];
  const messageJudged: JudgeName[] = [];
  const materials: Record<string, string | readonly string[]>[] = [];
  const otherReadings: Record<string, string | readonly string[]>[] = [];
  const images: (readonly AiImage[] | undefined)[] = [];
  const photoReads: string[] = [];
  const aims: (ClaimAim | undefined)[] = [];
  const logs: string[] = [];
  const clock = { now: 1_000 };
  const doors: Doors = {
    claim: async (limit, _version, aim) => {
      claims.push(limit);
      aims.push(aim);
      if (setup.claimRefusal !== undefined) return { ok: false, code: setup.claimRefusal };
      return {
        ok: true,
        value: {
          jobs: batches.shift() ?? [],
          policies: new Map([
            [
              VERSION,
              POLICY.map((line, at) => (at === 0 ? { ...line, names: setup.names ?? "" } : line)),
            ],
          ]),
          words: setup.words ?? new Map([[VERSION, []]]),
        },
      };
    },
    record: async (jobId, claim, _fingerprint, pass, answer) => {
      recorded.push({ job: jobId, claim, pass, answer });
      const refusal = setup.recordRefusal?.(jobId) ?? null;
      if (refusal !== null) return { ok: false, code: refusal };
      let next: StageName | "retry";
      if ("failed" in answer) next = "retry";
      else if ("blocked" in answer) next = "apply";
      else if (pass === "rules")
        next = Array.isArray(answer["codes"]) && answer["codes"].length > 0 ? "apply" : "first";
      else if (pass === "first") next = setup.second === true ? "second" : "apply";
      else next = "apply";
      return { ok: true, value: { next } };
    },
    apply: async (jobId, claim) => {
      applied.push(jobId);
      appliedClaims.push(claim);
      return setup.applyAnswer?.(jobId) ?? { ok: true, value: { closed: true } };
    },
  };
  const judges: Judges = {
    call: async (name, material, given) => {
      // INC-1959: the first judge's other reading of the same ad is kept apart, so a pass counts once here
      if (material[WORDING_KEY] === OTHER_READING) {
        otherReadings.push(material);
        return setup.otherReading?.(otherReadings.length) ?? setup.judge?.(name) ?? ANSWER;
      }
      judged.push(name);
      materials.push(material);
      images.push(given);
      clock.now += setup.tick ?? 0;
      return setup.judge?.(name) ?? ANSWER;
    },
    stamp: (name) => ({ model: `model-${name}`, modelVersion: `screening_${name}:1` }),
  };
  const messageJudge = setup.messageJudge;
  const messageJudges: Judges | undefined =
    messageJudge === undefined
      ? undefined
      : {
          call: async (name) => {
            messageJudged.push(name);
            return messageJudge(name);
          },
          stamp: (name) => ({
            model: `model-${name}`,
            modelVersion: `screening_message_${name}:1`,
          }),
        };
  const open: Gate = { on: true };
  const deps: ScreeningDeps = {
    doors,
    judges,
    ...(messageJudges === undefined ? {} : { messageJudges }),
    ...(setup.firstOnly === true ? { firstOnly: true } : {}),
    photos: async (claimed) => {
      photoReads.push(claimed.job);
      return setup.photos?.(claimed) ?? { ok: false };
    },
    gates: async () => setup.gates ?? { first: open, second: open },
    codeVersion: () => "c1.f1.s1.abcd1234",
    now: () => clock.now,
    log: (line) => logs.push(line),
    ...(setup.aim === undefined ? {} : { aim: setup.aim }),
  };
  return {
    deps,
    claims,
    recorded,
    applied,
    appliedClaims,
    judged,
    messageJudged,
    materials,
    otherReadings,
    images,
    photoReads,
    aims,
    logs,
    clock,
  };
}

describe("the screening worker on fake doors (SJW-1 to SJW-9)", () => {
  it("SJW-1 a clean ad walks rules, first, second and apply, each answer recorded under the claim's version and the judge's stamp", async () => {
    const h = harness({ second: true });
    const result = await runScreening(h.deps);
    expect(h.recorded.map((entry) => entry.pass)).toEqual(["rules", "first", "second"]);
    expect(h.judged).toEqual(["first", "second"]);
    expect(h.applied).toEqual(["job-1"]);
    const first = h.recorded[1]?.answer;
    expect(first).toEqual({
      codes: [],
      risk: 0.1,
      language: "en",
      fit: { category: "yes" },
      model: "model-first",
      model_version: "screening_first:1",
      rules_version: VERSION,
    });
    expect(h.recorded[0]?.answer).toEqual({
      codes: [],
      forced_second: false,
      rules_version: VERSION,
    });
    expect(result).toEqual({
      outcome: "ok",
      reason: null,
      asked: 1,
      clean: 1,
      imitates: 0,
      unavailable: 0,
    });
  });

  it("SJW-2 a rules code goes to the record door and no judge is called", async () => {
    const h = harness({
      batches: [[job(1, { judge: judgePart({ description: "mail me at a.b@example.org" }) })]],
    });
    const result = await runScreening(h.deps);
    expect(h.judged).toEqual([]);
    expect(h.recorded).toHaveLength(1);
    expect(h.recorded[0]?.answer["codes"]).toEqual([
      { code: "contact_in_text", box: "description", evidence: "[email]" },
    ]);
    expect(h.applied).toEqual(["job-1"]);
    expect(result.clean).toBe(1);
  });

  it("SJW-14 the market's own names of what a rule refuses reach the first judge's rules and never the second's (INC-1959 c)", async () => {
    const h = harness({ second: true, names: "scratch name, another name" });
    await runScreening(h.deps);
    expect(h.judged).toEqual(["first", "second"]);
    expect(h.materials[0]?.["rules"]).toEqual([
      "contact_in_text: contact details in the text Also called: scratch name, another name",
      "child_safety: unsafe for children",
    ]);
    expect(h.materials[1]?.["rules"]).toEqual([
      "contact_in_text: contact details in the text",
      "child_safety: unsafe for children",
    ]);
  });

  it("SJW-15 an ad is read twice at the first pass, under the task's two wordings, and only an ad both readings clear is recorded clear", async () => {
    const h = harness();
    await runScreening(h.deps);
    expect(h.judged).toEqual(["first"]);
    expect(h.materials[0]).not.toHaveProperty(WORDING_KEY);
    // the same ad and the same rules, and nothing but the wording's name beside them
    expect(h.otherReadings).toEqual([{ ...h.materials[0], [WORDING_KEY]: OTHER_READING }]);
    expect(h.recorded.map((entry) => entry.pass)).toEqual(["rules", "first"]);
    // what the other reading finds is what is recorded, though the first cleared the ad
    const caught = harness({
      otherReading: () => ({
        kind: "answer",
        value: { codes: [CODE], risk: 0.9, language: "en", fit: { category: "unsure" } },
      }),
    });
    await runScreening(caught.deps);
    expect(caught.recorded.at(-1)?.answer).toMatchObject({
      codes: [CODE],
      risk: 0.9,
      fit: { category: "unsure" },
    });
    // a reading that failed is the pass's failure: an ad is never cleared by one reading alone
    const half = harness({
      otherReading: () => ({ kind: "failed", reason: "timeout", gate: false }),
    });
    expect(await runScreening(half.deps)).toMatchObject({ clean: 0, unavailable: 1 });
    expect(half.recorded.at(-1)?.answer).toEqual({ failed: "timeout" });
    expect(half.applied).toEqual([]);
  });

  it("SJW-16 an unusable answer of the first judge is asked for once more at once, and a second one is the failed try (INC-1973)", async () => {
    const unusable: JudgeOutcome = { kind: "failed", reason: "unusableAnswer", gate: false };
    const h = harness({ otherReading: (nth) => (nth === 1 ? unusable : ANSWER) });
    expect(await runScreening(h.deps)).toMatchObject({ clean: 1, unavailable: 0 });
    expect(h.otherReadings).toHaveLength(2);
    expect(h.otherReadings[1]).toEqual(h.otherReadings[0]);
    expect(h.judged).toEqual(["first"]);
    const again = harness({ otherReading: () => unusable });
    expect(await runScreening(again.deps)).toMatchObject({ clean: 0, unavailable: 1 });
    expect(again.otherReadings).toHaveLength(2);
    expect(again.recorded.at(-1)?.answer).toEqual({ failed: "unusableAnswer" });
    // any other failure is asked for once
    const slow = harness({
      otherReading: () => ({ kind: "failed", reason: "timeout", gate: false }),
    });
    await runScreening(slow.deps);
    expect(slow.otherReadings).toHaveLength(1);
  });

  it("SJW-3 each failure reason of the gateway is recorded as itself, and the job counts as unavailable", async () => {
    const reasons: FailureReason[] = [
      "reserved",
      "featureOff",
      "budget",
      "unavailable",
      "timeout",
      "providerError",
      "unusableAnswer",
    ];
    for (const reason of reasons) {
      // a gate-built answer ends the run, a failed try does not: both record the reason
      const gate = reason === "featureOff" || reason === "budget";
      const h = harness({ judge: () => ({ kind: "failed", reason, gate }) });
      const result = await runScreening(h.deps);
      expect(h.recorded.at(-1)?.answer).toEqual({ failed: reason });
      expect(h.applied).toEqual([]);
      expect(result.unavailable).toBe(1);
      expect(result.clean).toBe(0);
    }
  });

  it("SJW-4 a provider's block is recorded as a block, with the stamp and the version, never as a failure", async () => {
    const h = harness({ judge: () => ({ kind: "blocked" }) });
    const result = await runScreening(h.deps);
    expect(h.recorded.at(-1)?.answer).toEqual({
      blocked: true,
      model: "model-first",
      model_version: "screening_first:1",
      rules_version: VERSION,
    });
    expect(h.applied).toEqual(["job-1"]);
    expect(result.clean).toBe(1);
  });

  it("SJW-5 a closed gate claims nothing and uses no try", async () => {
    const off = (reason: "staff" | "budget" | "unavailable"): Gate => ({ on: false, reason });
    const open: Gate = { on: true };
    const cases: [{ first: Gate; second: Gate }, string, string][] = [
      [{ first: off("staff"), second: open }, "switch_off", "screening_first"],
      [{ first: open, second: off("staff") }, "switch_off", "screening_second"],
      [{ first: off("budget"), second: open }, "budget_spent", "screening_first"],
      [{ first: open, second: off("budget") }, "budget_spent", "screening_second"],
      [{ first: off("unavailable"), second: open }, "failed", "screening_first_unreadable"],
    ];
    for (const [gates, outcome, reason] of cases) {
      const h = harness({ gates });
      const result = await runScreening(h.deps);
      expect(result).toEqual({ outcome, reason, asked: 0, clean: 0, imitates: 0, unavailable: 0 });
      expect(h.claims).toEqual([]);
      expect(h.recorded).toEqual([]);
      expect(h.judged).toEqual([]);
    }
  });

  it("SJW-6 a gate-built answer in the middle of a run stops the claiming; the job keeps its failed try", async () => {
    const full = Array.from({ length: BATCH }, (_, n) => job(n));
    const more = [job(90)];
    const h = harness({
      batches: [full, more],
      judge: () => ({ kind: "failed", reason: "budget", gate: true }),
    });
    const result = await runScreening(h.deps);
    expect(h.claims).toEqual([BATCH]);
    expect(result.outcome).toBe("budget_spent");
    expect(result.asked).toBe(BATCH);
    expect(h.recorded.filter((entry) => "failed" in entry.answer)).toHaveLength(BATCH);
  });

  it("SJW-7 a stale job is skipped, counted in no figure, and the rest of the batch goes on", async () => {
    const h = harness({
      batches: [[job(1), job(2)]],
      recordRefusal: (id) => (id === "job-1" ? "staleJob" : null),
    });
    const result = await runScreening(h.deps);
    expect(h.applied).toEqual(["job-2"]);
    expect(result).toEqual({
      outcome: "ok",
      reason: null,
      asked: 2,
      clean: 1,
      imitates: 0,
      unavailable: 0,
    });
    expect(h.logs).toContain("screening job job-1 rules refused staleJob");
    // an apply that answers stale (the content changed) is skipped the same way
    const again = harness({ applyAnswer: () => ({ ok: true, value: { closed: false } }) });
    expect(await runScreening(again.deps)).toMatchObject({ asked: 1, clean: 0, unavailable: 0 });
    // any other refusal is left to retry and counted as unavailable
    const other = harness({ recordRefusal: () => "badShape" });
    expect(await runScreening(other.deps)).toMatchObject({ asked: 1, clean: 0, unavailable: 1 });
  });

  it("SCT-1 every record and every apply carries the claim token of the job it names, each job its own", async () => {
    const h = harness({ batches: [[job(1), job(2)]], second: true });
    await runScreening(h.deps);
    expect(h.recorded.length).toBeGreaterThan(2);
    for (const entry of h.recorded) expect(entry.claim).toBe(`claim-${entry.job.slice(4)}`);
    expect(h.applied).toEqual(["job-1", "job-2"]);
    expect(h.appliedClaims).toEqual(["claim-1", "claim-2"]);
    // a failed try is recorded under the token too
    const failed = harness({ judge: () => ({ kind: "failed", reason: "timeout", gate: false }) });
    await runScreening(failed.deps);
    expect(failed.recorded.at(-1)).toMatchObject({
      claim: "claim-1",
      answer: { failed: "timeout" },
    });
  });

  it("SCT-2 a claim answer whose job carries no token, or an empty or non-text one, fails its parse", () => {
    const entry = {
      job: "j",
      kind: "listing",
      stage: "rules",
      fingerprint: "f",
      rules_version: "v",
      material: null,
    };
    const answer = (job: Record<string, unknown>) => ({
      ok: true,
      jobs: [job],
      policies: {},
      words: {},
    });
    expect(parseClaim(answer({ ...entry, claim: "token-1" }))?.jobs[0]?.claim).toBe("token-1");
    expect(parseClaim(answer(entry))).toBeNull();
    expect(parseClaim(answer({ ...entry, claim: "" }))).toBeNull();
    expect(parseClaim(answer({ ...entry, claim: 7 }))).toBeNull();
    expect(parseClaim(answer({ ...entry, claim: null }))).toBeNull();
  });

  it("SCT-3 a record the door refuses as stale leaves the job hidden: no later stage, no apply, never counted as closed", async () => {
    const h = harness({ recordRefusal: () => "staleJob" });
    const result = await runScreening(h.deps);
    // one record, refused; the walk stops there (no judge, no second record, no apply)
    expect(h.recorded).toHaveLength(1);
    expect(h.judged).toEqual([]);
    expect(h.applied).toEqual([]);
    expect(result).toMatchObject({ asked: 1, clean: 0, unavailable: 0 });
    // an apply refused as stale is not a close either
    const late = harness({ applyAnswer: () => ({ ok: false, code: "staleJob" }) });
    expect(await runScreening(late.deps)).toMatchObject({ asked: 1, clean: 0, unavailable: 0 });
  });

  it("SCT-4 no log line of a run carries a claim token, refused or not", async () => {
    const refused = harness({
      batches: [[job(1), job(2)]],
      recordRefusal: (id) => (id === "job-1" ? "staleJob" : "badShape"),
    });
    await runScreening(refused.deps);
    const late = harness({ applyAnswer: () => ({ ok: false, code: "staleJob" }) });
    await runScreening(late.deps);
    const lines = [...refused.logs, ...late.logs];
    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) expect(line).not.toContain("claim-");
  });

  it("SJW-8 no claim starts after the window, and a refused claim fails the run", async () => {
    const full = Array.from({ length: BATCH }, (_, n) => job(n));
    const h = harness({ batches: [full, full, full], tick: STOP_NEW_AFTER_MS });
    const result = await runScreening(h.deps);
    expect(h.claims).toEqual([BATCH]);
    expect(result.asked).toBe(BATCH);
    const refused = harness({ claimRefusal: "badValue" });
    expect(await runScreening(refused.deps)).toMatchObject({
      outcome: "failed",
      reason: "claim_refused",
      asked: 0,
    });
    expect(refused.logs).toEqual(["screening claim refused badValue"]);
  });

  it("SJW-9 the heartbeat's figures: asked, clean, unavailable; imitates is always zero; a claim short of a batch ends the run", async () => {
    let calls = 0;
    const h = harness({
      batches: [[job(1), job(2), job(3)]],
      judge: () => (++calls === 1 ? { kind: "failed", reason: "timeout", gate: false } : ANSWER),
      recordRefusal: (id) => (id === "job-3" ? "badShape" : null),
    });
    const result = await runScreening(h.deps);
    expect(result).toEqual({
      outcome: "ok",
      reason: null,
      asked: 3,
      clean: 1,
      imitates: 0,
      unavailable: 2,
    });
    expect(h.claims).toHaveLength(1);
  });

  it("SJW-12 the job's rules version names its word list: a listed word held whole sets forced_second, no judge is given a word of the list, and a version with no list is a failed try", async () => {
    const word = "quillfrost";
    const listOnly = "brindlemoss";
    const other = "c9.f1.s1.a1.ffff0000+p1";
    const h = harness({
      batches: [
        [
          job(1, { judge: judgePart({ title: `Sofa ${word}` }) }),
          job(2, { judge: judgePart({ title: `Sofa ${word}` }), rulesVersion: other }),
          job(3),
        ],
      ],
      words: new Map([
        [VERSION, [word, listOnly]],
        // a list under another version never reaches a job of this one
        ["not-a-job-version", ["zzzz"]],
      ]),
    });
    await runScreening(h.deps);
    const byJob = (id: string) => h.recorded.filter((entry) => entry.job === id);
    // job 1: the word is held whole; the record door gets only the flag, never the word
    expect(byJob("job-1")[0]?.answer).toEqual({
      codes: [],
      forced_second: true,
      rules_version: VERSION,
    });
    // job 2's version has no policy and no list: a failed try, never a pass
    expect(byJob("job-2").map((entry) => entry.answer)).toEqual([{ failed: "unavailable" }]);
    // job 3 holds no listed word
    expect(byJob("job-3")[0]?.answer).toMatchObject({ forced_second: false });
    // nothing recorded or logged holds a word of the list, and no judge was given one that the ads lack
    expect(JSON.stringify([h.recorded, h.logs])).not.toContain(word);
    expect(JSON.stringify([h.recorded, h.materials, h.logs])).not.toContain(listOnly);
  });

  it("SJW-13 a rules stage whose rulebook is claimed but whose word list is not is a failed try, and no judge is called for it", async () => {
    const h = harness({ words: new Map() });
    const result = await runScreening(h.deps);
    expect(h.recorded.map((entry) => entry.answer)).toEqual([{ failed: "unavailable" }]);
    expect(h.judged).toEqual([]);
    expect(result.unavailable).toBe(1);
  });

  it("a claim that names no material or no rulebook is a failed try, never a guess", async () => {
    const h = harness({
      batches: [[job(1, { judge: null }), job(2, { rulesVersion: "unknown+p9" })]],
    });
    const result = await runScreening(h.deps);
    expect(h.recorded.map((entry) => entry.answer)).toEqual([
      { failed: "unavailable" },
      { failed: "unavailable" },
    ]);
    expect(h.judged).toEqual([]);
    expect(result.unavailable).toBe(2);
  });
});

describe("the appeal's stage and the aimed claim (SJA-1 to SJA-4, SST-6)", () => {
  const SENTENCE = "The sofa is mine; the phone number is a typo.";

  it("SJA-1 a job at stage appeal calls the judge appeal with the judge's fields and the sentence under appeal, then applies", async () => {
    const h = harness({ batches: [[job(1, { stage: "appeal", appeal: SENTENCE })]] });
    const result = await runScreening(h.deps);
    expect(h.judged).toEqual(["appeal"]);
    expect(h.materials[0]?.["appeal"]).toBe(SENTENCE);
    expect(h.materials[0]?.["title"]).toBe("A red sofa");
    expect(Object.keys(h.materials[0] ?? {}).at(-1)).toBe("appeal");
    expect(h.recorded.map((entry) => entry.pass)).toEqual(["appeal"]);
    expect(h.applied).toEqual(["job-1"]);
    expect(result).toMatchObject({ asked: 1, clean: 1, unavailable: 0 });
  });

  it("SJA-2 a claim at stage appeal with no sentence is a failed try: no judge call, nothing applied", async () => {
    const h = harness({ batches: [[job(1, { stage: "appeal", appeal: null })]] });
    const result = await runScreening(h.deps);
    expect(h.judged).toEqual([]);
    expect(h.recorded).toEqual([
      { job: "job-1", claim: "claim-1", pass: "appeal", answer: { failed: "unavailable" } },
    ]);
    expect(h.applied).toEqual([]);
    expect(result).toMatchObject({ clean: 0, unavailable: 1 });
  });

  it("SJA-3 the record of pass appeal carries the appeal task's stamp and the claim's rules version", async () => {
    const h = harness({ batches: [[job(1, { stage: "appeal", appeal: SENTENCE })]] });
    await runScreening(h.deps);
    expect(h.recorded[0]?.answer).toEqual({
      codes: [],
      risk: 0.1,
      language: "en",
      fit: { category: "yes" },
      model: "model-appeal",
      model_version: "screening_appeal:1",
      rules_version: VERSION,
    });
  });

  it("SJA-4 the stage words and the judge names accept appeal and nothing else new", () => {
    const names: JudgeName[] = ["first", "second", "appeal"];
    const passes: RecordPass[] = ["rules", "first", "second", "appeal"];
    expect(names).toHaveLength(3);
    expect(passes).toHaveLength(4);
    expect(stageOf("appeal")).toBe("appeal");
    for (const word of ["rules", "first", "second", "apply"]) expect(stageOf(word)).toBe(word);
    for (const word of ["third", "Appeal", "", "judge"]) expect(stageOf(word)).toBe("rules");
  });

  it("SST-6 an aimed run makes one claim of one job and no second claim, even when the claim is full", async () => {
    const h = harness({
      batches: [[job(1)], [job(2)]],
      aim: { item: "11111111-1111-4111-8111-111111111111" },
    });
    const result = await runScreening(h.deps);
    expect(h.claims).toEqual([1]);
    expect(h.aims).toEqual([{ item: "11111111-1111-4111-8111-111111111111" }]);
    expect(result.asked).toBe(1);
    // the minute job's run carries no aim and asks for a batch
    const run = harness();
    await runScreening(run.deps);
    expect(run.claims).toEqual([BATCH]);
    expect(run.aims).toEqual([undefined]);
  });
});

/**
 * Stage 2 B6 (DEC-611) — a doubted photo is read by the second judge and the appeal, only as an image of
 * the call. The fake reader answers the images the test scripts; the worker never makes a call without a
 * doubted photo it was to show (SDP-1 to SDP-5, SDP-8; SDP-6 and SDP-7 are in judge-tasks.test.ts).
 */
const SEEN: JudgeOutcome = {
  kind: "answer",
  value: { codes: [], risk: 0.1, language: "en", fit: { category: "yes", photos: "yes" } },
};
/** The first judge reads no photo and gives no photos word; the second judge and the appeal give one. */
const seeing = (name: JudgeName): JudgeOutcome => (name === "first" ? ANSWER : SEEN);
const doubted = (order: number): JudgePhoto => ({
  check: "unclear",
  order,
  doubted: true,
  card: { partition: "listings", key: `scratch/${order}/card.webp` },
});
const clear = (order: number): JudgePhoto => ({
  check: "held",
  order,
  doubted: false,
  card: null,
});
const imageOf = (n: number): AiImage => ({ bytes: Uint8Array.of(n), mime: "image/webp" });
const imagesFor = (count: number) => (): PhotosRead => ({
  ok: true,
  images: Array.from({ length: count }, (_, index) => imageOf(index + 1)),
});

describe("a doubted photo and the second judge (SDP-1 to SDP-5, SDP-8)", () => {
  it("SDP-1 a job with doubted photos calls the second judge with their images and labels, and the first judge with none", async () => {
    const h = harness({
      second: true,
      batches: [[job(1, { judge: judgePart({ photos: [clear(1), doubted(2), doubted(4)] }) })]],
      photos: imagesFor(2),
      judge: seeing,
    });
    const result = await runScreening(h.deps);
    expect(h.judged).toEqual(["first", "second"]);
    // the first judge: no image, no photos in its material
    expect(h.images[0]).toBeUndefined();
    expect(h.materials[0]).not.toHaveProperty("photos");
    // the second judge: the two images in the claim's order, and their labels as the material's photos
    expect(h.images[1]).toEqual([imageOf(1), imageOf(2)]);
    expect(h.materials[1]?.["photos"]).toEqual(["photo 2", "photo 4"]);
    // the reader is asked once, for the job, at the second pass only
    expect(h.photoReads).toEqual(["job-1"]);
    // the verdict records the photos word beside the category, and the job closes
    expect(h.recorded.at(-1)).toMatchObject({
      pass: "second",
      answer: { fit: { category: "yes", photos: "yes" } },
    });
    expect(h.applied).toEqual(["job-1"]);
    expect(result).toMatchObject({ clean: 1, unavailable: 0 });
  });

  it("SDP-2 a doubted photo with no card variant, or with no place in the ad, is a failed try at the second judge and at the appeal: no read, no call", async () => {
    const noCard: JudgePhoto = { ...doubted(3), card: null };
    const noPlace: JudgePhoto = { ...doubted(5), order: null };
    for (const photo of [noCard, noPlace]) {
      const second = harness({
        second: true,
        batches: [[job(1, { judge: judgePart({ photos: [doubted(2), photo] }) })]],
        photos: imagesFor(2),
        judge: seeing,
      });
      const result = await runScreening(second.deps);
      // the first judge reads no photo, so it is called; the second is not
      expect(second.judged).toEqual(["first"]);
      expect(second.photoReads).toEqual([]);
      expect(second.recorded.at(-1)).toMatchObject({
        pass: "second",
        answer: { failed: "unavailable" },
      });
      expect(second.applied).toEqual([]);
      expect(result).toMatchObject({ clean: 0, unavailable: 1 });

      const appeal = harness({
        batches: [
          [job(1, { stage: "appeal", appeal: "Mine.", judge: judgePart({ photos: [photo] }) })],
        ],
        photos: imagesFor(1),
        judge: seeing,
      });
      await runScreening(appeal.deps);
      expect(appeal.judged).toEqual([]);
      expect(appeal.photoReads).toEqual([]);
      expect(appeal.recorded).toEqual([
        { job: "job-1", claim: "claim-1", pass: "appeal", answer: { failed: "unavailable" } },
      ]);
      expect(appeal.applied).toEqual([]);
    }
  });

  it("SDP-3 a read that fails, or that answers fewer images than doubted photos, is a failed try: no call without the photo", async () => {
    const judge = judgePart({ photos: [doubted(1), doubted(2)] });
    const cases: [string, (job: ClaimedJob) => PhotosRead][] = [
      ["a failed read", () => ({ ok: false })],
      ["one image of two", imagesFor(1)],
      ["no image of two", imagesFor(0)],
    ];
    for (const [name, photos] of cases) {
      const h = harness({ second: true, batches: [[job(1, { judge })]], photos, judge: seeing });
      const result = await runScreening(h.deps);
      expect(h.photoReads, name).toEqual(["job-1"]);
      expect(h.judged, name).toEqual(["first"]);
      expect(h.recorded.at(-1), name).toMatchObject({
        pass: "second",
        answer: { failed: "unavailable" },
      });
      expect(h.applied, name).toEqual([]);
      expect(h.logs.join("\n"), name).toContain("doubted photos not read");
      expect(result, name).toMatchObject({ clean: 0, unavailable: 1 });
    }
    // no log line carries a photo's place or bytes
    const h = harness({ second: true, batches: [[job(1, { judge })]], judge: seeing });
    await runScreening(h.deps);
    expect(h.logs.join("\n")).not.toContain("scratch/");
  });

  it("SDP-4 more doubted photos than a call carries is a failed try with no read; the call's own number of photos is a call", async () => {
    const many = (count: number) =>
      judgePart({ photos: Array.from({ length: count }, (_, index) => doubted(index + 1)) });
    const over = harness({
      second: true,
      batches: [[job(1, { judge: many(PHOTOS_MAX + 1) })]],
      photos: imagesFor(PHOTOS_MAX + 1),
      judge: seeing,
    });
    const result = await runScreening(over.deps);
    expect(over.photoReads).toEqual([]);
    expect(over.judged).toEqual(["first"]);
    expect(over.recorded.at(-1)).toMatchObject({
      pass: "second",
      answer: { failed: "unavailable" },
    });
    expect(result).toMatchObject({ clean: 0, unavailable: 1 });

    const exact = harness({
      second: true,
      batches: [[job(1, { judge: many(PHOTOS_MAX) })]],
      photos: imagesFor(PHOTOS_MAX),
      judge: seeing,
    });
    await runScreening(exact.deps);
    expect(exact.judged).toEqual(["first", "second"]);
    expect(exact.images[1]).toHaveLength(PHOTOS_MAX);
    expect(exact.materials[1]?.["photos"]).toHaveLength(PHOTOS_MAX);
  });

  it("SDP-5 the appeal is given the same images as the second judge; an answer to images with no photos word, or a photos word with no images, is a failed try, never a pass", async () => {
    const SENTENCE = "The sofa is mine.";
    const judge = judgePart({ photos: [doubted(2)] });
    const appeal = harness({
      batches: [[job(1, { stage: "appeal", appeal: SENTENCE, judge })]],
      photos: imagesFor(1),
      judge: seeing,
    });
    await runScreening(appeal.deps);
    expect(appeal.judged).toEqual(["appeal"]);
    expect(appeal.images[0]).toEqual([imageOf(1)]);
    expect(appeal.materials[0]?.["photos"]).toEqual(["photo 2"]);
    expect(Object.keys(appeal.materials[0] ?? {}).at(-1)).toBe("appeal");
    expect(appeal.recorded.at(-1)).toMatchObject({
      pass: "appeal",
      answer: { fit: { category: "yes", photos: "yes" } },
    });
    expect(appeal.applied).toEqual(["job-1"]);

    // images were sent and the answer holds no photos word: a failed try at each of the two judges
    for (const stage of ["second", "appeal"] as const) {
      const h = harness({
        batches: [[job(1, { stage, appeal: SENTENCE, judge })]],
        photos: imagesFor(1),
        judge: () => ANSWER,
      });
      const result = await runScreening(h.deps);
      expect(h.judged, stage).toEqual([stage]);
      expect(h.recorded, stage).toEqual([
        { job: "job-1", claim: "claim-1", pass: stage, answer: { failed: "unusableAnswer" } },
      ]);
      expect(h.applied, stage).toEqual([]);
      expect(result, stage).toMatchObject({ clean: 0, unavailable: 1 });
    }

    // no image was sent and the answer holds a photos word: the same
    const none = harness({
      batches: [[job(1, { stage: "second", judge: judgePart({ photos: [clear(1)] }) })]],
      judge: () => SEEN,
    });
    await runScreening(none.deps);
    expect(none.recorded).toEqual([
      { job: "job-1", claim: "claim-1", pass: "second", answer: { failed: "unusableAnswer" } },
    ]);
    expect(none.applied).toEqual([]);
  });

  it("SDP-8 a job with no doubted photo calls the second judge and the appeal with no image, reads nothing, and records no photos word", async () => {
    const judge = judgePart({ photos: [clear(1), clear(2)] });
    const second = harness({ second: true, batches: [[job(1, { judge })]] });
    await runScreening(second.deps);
    expect(second.judged).toEqual(["first", "second"]);
    expect(second.images).toEqual([undefined, undefined]);
    expect(second.photoReads).toEqual([]);
    expect(second.materials[1]).not.toHaveProperty("photos");
    expect(second.recorded.at(-1)?.answer["fit"]).toEqual({ category: "yes" });
    expect(second.applied).toEqual(["job-1"]);

    const appeal = harness({
      batches: [[job(1, { stage: "appeal", appeal: "Mine.", judge: judgePart() })]],
    });
    await runScreening(appeal.deps);
    expect(appeal.images).toEqual([undefined]);
    expect(appeal.photoReads).toEqual([]);
    expect(appeal.materials[0]).not.toHaveProperty("photos");
    expect(appeal.applied).toEqual(["job-1"]);
  });
});

/**
 * Cursor stage 3 b2 (contract 3) — what the worker does with a message's job: the claim names its kind, a
 * message is read by the message judges and never by the ad's, and the judge at once stops at the first
 * pass.
 */
describe("the screening worker walks a message (MJW-2 to MJW-6)", () => {
  const message = (n: number, over: Partial<ClaimedJob> = {}) =>
    job(n, {
      kind: "message",
      judge: judgePart({ category: [], title: "A red sofa", description: "Is it still there?" }),
      ...over,
    });

  it("MJW-2 a claim's kind is a listing, a message, a question or a test item; a missing or any other kind makes the claim unreadable", () => {
    const entry = {
      job: "j",
      claim: "token-1",
      stage: "rules",
      fingerprint: "f",
      rules_version: "v",
      material: null,
    };
    const answer = (job: Record<string, unknown>) => ({
      ok: true,
      jobs: [job],
      policies: {},
      words: {},
    });
    for (const kind of ["listing", "message", "question", "test"])
      expect(parseClaim(answer({ ...entry, kind }))?.jobs[0]?.kind).toBe(kind);
    expect(parseClaim(answer(entry))).toBeNull();
    for (const kind of ["", "Message", "Question", "ad", 1, null, ["message"]])
      expect(parseClaim(answer({ ...entry, kind }))).toBeNull();
  });

  it("QKW-1 a question's job is read by the message judges and never by the ad's, and it does not make the claim of an ad or a message unreadable", async () => {
    const question = message(1, { kind: "question", stage: "first" });
    const h = harness({
      batches: [[question, message(2, { stage: "first" }), job(3, { stage: "first" })]],
      messageJudge: () => ANSWER,
    });
    const result = await runScreening(h.deps);
    // two jobs went to the message judges (the question, the message), one to the ad's
    expect(h.messageJudged).toEqual(["first", "first"]);
    expect(h.judged).toEqual(["first"]);
    expect(h.applied).toEqual(["job-1", "job-2", "job-3"]);
    expect(result).toMatchObject({ asked: 3, clean: 3, unavailable: 0 });
    // a run given no message judges fails a question's try, as it does a message's, and calls no ad judge
    const none = harness({
      batches: [[question]],
      judge: () => {
        throw new Error("the ad's judges read a question");
      },
    });
    expect(await runScreening(none.deps)).toMatchObject({ asked: 1, clean: 0, unavailable: 1 });
    expect(none.recorded).toEqual([
      { job: "job-1", claim: "claim-1", pass: "first", answer: { failed: "unavailable" } },
    ]);
  });

  it("MJW-3 a message at the first judge is read by the message judges, stamped with their own version, and the ad's judges are not called", async () => {
    const h = harness({
      batches: [[message(1, { stage: "first" })]],
      messageJudge: () => ANSWER,
      judge: () => {
        throw new Error("the ad's judges read a message");
      },
    });
    const result = await runScreening(h.deps);
    expect(h.messageJudged).toEqual(["first"]);
    expect(h.judged).toEqual([]);
    expect(h.recorded.map((entry) => entry.pass)).toEqual(["first"]);
    expect(h.recorded[0]?.answer).toMatchObject({
      model: "model-first",
      model_version: "screening_message_first:1",
    });
    expect(h.applied).toEqual(["job-1"]);
    expect(result).toMatchObject({ asked: 1, clean: 1, unavailable: 0 });
    // an ad's job in the same run is still the ad's judges'
    const mixed = harness({
      batches: [[message(1, { stage: "first" }), job(2, { stage: "first" })]],
      messageJudge: () => ANSWER,
    });
    await runScreening(mixed.deps);
    expect(mixed.messageJudged).toEqual(["first"]);
    expect(mixed.judged).toEqual(["first"]);
  });

  it("SJW-17 a message is read once; its unusable answer is asked for again by the minute run and not by the judge at once, whose send waits", async () => {
    const unusable = (): JudgeOutcome => ({
      kind: "failed",
      reason: "unusableAnswer",
      gate: false,
    });
    const minute = harness({ batches: [[message(1)]], messageJudge: unusable });
    await runScreening(minute.deps);
    expect(minute.messageJudged).toEqual(["first", "first"]);
    const atOnce = harness({
      batches: [[message(1)]],
      messageJudge: unusable,
      firstOnly: true,
    });
    await runScreening(atOnce.deps);
    expect(atOnce.messageJudged).toEqual(["first"]);
    const clear = harness({ batches: [[message(1)]], messageJudge: () => ANSWER });
    await runScreening(clear.deps);
    expect(clear.messageJudged).toEqual(["first"]);
  });

  it("MJW-4 a run given no message judges records a failed try for a message and calls no judge", async () => {
    const h = harness({
      batches: [[message(1, { stage: "first" })]],
      judge: () => {
        throw new Error("the ad's judges read a message");
      },
    });
    const result = await runScreening(h.deps);
    expect(h.judged).toEqual([]);
    expect(h.recorded).toEqual([
      { job: "job-1", claim: "claim-1", pass: "first", answer: { failed: "unavailable" } },
    ]);
    expect(h.applied).toEqual([]);
    expect(result).toMatchObject({ asked: 1, clean: 0, unavailable: 1 });
    expect(h.logs.join("\n")).toContain("has no judges for its kind");
  });

  it("MJW-5 the judge at once stops at the first pass: a job sent on to the second judge is left, with no call, no failed try and no apply; a job the first pass closes is applied", async () => {
    const sent = harness({
      firstOnly: true,
      second: true,
      aim: { job: "job-1" },
      batches: [[message(1)]],
      messageJudge: () => ANSWER,
    });
    const left = await runScreening(sent.deps);
    expect(sent.messageJudged).toEqual(["first"]);
    expect(sent.recorded.map((entry) => entry.pass)).toEqual(["rules", "first"]);
    expect(sent.applied).toEqual([]);
    expect(left).toMatchObject({ outcome: "ok", asked: 1, clean: 0, unavailable: 1 });
    expect(sent.aims).toEqual([{ job: "job-1" }]);
    expect(sent.claims).toEqual([1]);
    expect(sent.logs.join("\n")).not.toContain("left for the minute run");
    const closed = harness({
      firstOnly: true,
      aim: { job: "job-1" },
      batches: [[message(1)]],
      messageJudge: () => ANSWER,
    });
    expect(await runScreening(closed.deps)).toMatchObject({ asked: 1, clean: 1, unavailable: 0 });
    expect(closed.applied).toEqual(["job-1"]);
    // without the flag the same job walks on to the second judge
    const whole = harness({ second: true, batches: [[message(1)]], messageJudge: () => ANSWER });
    await runScreening(whole.deps);
    expect(whole.messageJudged).toEqual(["first", "second"]);
    expect(whole.applied).toEqual(["job-1"]);
  });

  it("MJW-6 a message's first call that times out is a failed try recorded as the timeout, and the job is neither applied nor counted closed", async () => {
    const h = harness({
      firstOnly: true,
      aim: { job: "job-1" },
      batches: [[message(1, { stage: "first" })]],
      messageJudge: () => ({ kind: "failed", reason: "timeout", gate: false }),
    });
    const result = await runScreening(h.deps);
    expect(h.recorded).toEqual([
      { job: "job-1", claim: "claim-1", pass: "first", answer: { failed: "timeout" } },
    ]);
    expect(h.applied).toEqual([]);
    expect(result).toMatchObject({ outcome: "ok", asked: 1, clean: 0, unavailable: 1 });
  });

  it("S2F1-U1 a reported ad at the second stage is read by the report's judge with the reasons beside the ad, and the pass is recorded as second", async () => {
    const h = harness({
      batches: [[job(1, { stage: "second", reports: ["scam", "spam"] })]],
    });
    await runScreening(h.deps);
    expect(h.judged).toEqual(["report"]);
    expect(h.materials[0]?.["reports"]).toBe("scam, spam");
    expect(h.recorded.map((entry) => entry.pass)).toEqual(["second"]);
    expect(h.recorded[0]?.answer["model_version"]).toBe("screening_report:1");
    expect(h.applied).toEqual(["job-1"]);
  });

  it("S2F1-U2 an edited ad with reports is read by the rules check, then by the report's judge; an ad with none is read by the second judge with no reasons", async () => {
    const edited = harness({
      batches: [[job(1, { reports: ["other"] })]],
      judge: () => ANSWER,
    });
    const deps: ScreeningDeps = {
      ...edited.deps,
      doors: {
        ...edited.deps.doors,
        record: async (jobId, claim, fingerprint, pass, answer) => {
          const recorded = await edited.deps.doors.record(jobId, claim, fingerprint, pass, answer);
          // the record door sends a reported ad from the rules check straight to the second judge
          return pass === "rules" ? { ok: true, value: { next: "second" } } : recorded;
        },
      },
    };
    await runScreening(deps);
    expect(edited.judged).toEqual(["report"]);
    expect(edited.recorded.map((entry) => entry.pass)).toEqual(["rules", "second"]);
    const plain = harness({ batches: [[job(2, { stage: "second" })]] });
    await runScreening(plain.deps);
    expect(plain.judged).toEqual(["second"]);
    expect(plain.materials[0]?.["reports"]).toBeUndefined();
  });

  it("S2F1-U3 the claim's reasons are read as codes of the closed list; another word or shape fails the claim", () => {
    const entry = {
      job: "j",
      kind: "listing",
      claim: "c",
      stage: "second",
      fingerprint: "f",
      rules_version: "v",
      material: {},
    };
    const claim = (reports?: unknown) =>
      parseClaim({ ok: true, jobs: [{ ...entry, ...(reports === undefined ? {} : { reports }) }] });
    expect(claim(["scam", "wrongCategory"])?.jobs[0]?.reports).toEqual(["scam", "wrongCategory"]);
    expect(claim()?.jobs[0]).not.toHaveProperty("reports");
    for (const bad of [["under18"], ["a note a person wrote"], "scam", [1]]) {
      expect(claim(bad), JSON.stringify(bad)).toBeNull();
    }
  });
});
