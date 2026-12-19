import { describe, expect, it } from "vitest";

import { PROVIDER_ERRORS } from "@/test/provider-errors";
import { readDoor, screeningDoors, type DoorClient, type DoorReply } from "./doors";

/**
 * Cursor stage 2, pull request B, part 2 (Part F) — SJW-11: a door's answer read whole. A transport
 * error, an envelope refusal and an answer out of shape are each a refusal code and never a text;
 * an apply that closes a job as a shadow is closed; a stale one is not.
 */

const reply = (data: unknown, error: DoorReply["error"] = null): PromiseLike<DoorReply> =>
  Promise.resolve({ data, error });

function client(over: Partial<DoorClient>): DoorClient {
  return {
    claim: () => reply({ ok: true, jobs: [], policies: {}, words: {} }),
    record: () => reply({ ok: true, next: "first" }),
    apply: () => reply({ ok: true, applied: true }),
    ...over,
  };
}

describe("the worker reads its three doors whole (SJW-11)", () => {
  it("SJW-11 a transport error, an envelope refusal and a shape out of line are each a code, never the door's text", async () => {
    expect(
      readDoor({ data: null, error: { message: PROVIDER_ERRORS.TypeError.message } }, () => 1),
    ).toEqual({
      ok: false,
      code: "transport",
    });
    expect(
      readDoor(
        { data: { ok: false, refusals: [{ reason: "staleJob", detail: "x" }] }, error: null },
        () => 1,
      ),
    ).toEqual({ ok: false, code: "staleJob" });
    expect(readDoor({ data: { ok: false }, error: null }, () => 1)).toEqual({
      ok: false,
      code: "refused",
    });
    expect(readDoor({ data: { ok: true }, error: null }, () => null)).toEqual({
      ok: false,
      code: "badAnswer",
    });
    const doors = screeningDoors(
      client({
        record: () => reply({ ok: true, next: "nowhere" }),
        apply: () => reply({ ok: true, applied: "yes" }),
        claim: () => reply({ ok: true }),
      }),
    );
    expect(await doors.record("j", "c", "f", "rules", {})).toEqual({
      ok: false,
      code: "badAnswer",
    });
    expect(await doors.apply("j", "c")).toEqual({ ok: false, code: "badAnswer" });
    expect(await doors.claim(4, "v")).toEqual({ ok: false, code: "badAnswer" });
  });

  it("SST-7 an aimed claim sends the item as p_item and an unaimed one sends none", async () => {
    const sent: Record<string, unknown>[] = [];
    const doors = screeningDoors(
      client({
        claim: (args) => {
          sent.push(args);
          return reply({ ok: true, jobs: [], policies: {}, words: {} });
        },
      }),
    );
    await doors.claim(1, "v", { item: "item-1" });
    await doors.claim(25, "v");
    expect(sent).toEqual([
      { p_limit: 1, p_rules_version: "v", p_item: "item-1" },
      { p_limit: 25, p_rules_version: "v" },
    ]);
  });

  it("MJW-1 a claim aimed at a job sends the job as p_job and never p_item (cursor-stage3-b2, contract 3)", async () => {
    const sent: Record<string, unknown>[] = [];
    const doors = screeningDoors(
      client({
        claim: (args) => {
          sent.push(args);
          return reply({ ok: true, jobs: [], policies: {}, words: {} });
        },
      }),
    );
    await doors.claim(1, "v", { job: "job-1" });
    expect(sent).toEqual([{ p_limit: 1, p_rules_version: "v", p_job: "job-1" }]);
  });

  it("SCT-5 the record and the apply door are sent the claim token as p_claim", async () => {
    const sent: Record<string, unknown>[] = [];
    const doors = screeningDoors(
      client({
        record: (args) => {
          sent.push(args);
          return reply({ ok: true, next: "first" });
        },
        apply: (args) => {
          sent.push(args);
          return reply({ ok: true, applied: true });
        },
      }),
    );
    await doors.record("job-1", "token-1", "fp-1", "rules", { codes: [] });
    await doors.apply("job-1", "token-1");
    expect(sent).toEqual([
      {
        p_job: "job-1",
        p_claim: "token-1",
        p_fingerprint: "fp-1",
        p_pass: "rules",
        p_answer: { codes: [] },
      },
      { p_job: "job-1", p_claim: "token-1" },
    ]);
  });

  it("an apply closes a job when it applied or closed it as a shadow, and not when it answered stale; a record answers its next stage", async () => {
    const closed = (data: unknown) =>
      screeningDoors(client({ apply: () => reply(data) })).apply("j", "c");
    expect(await closed({ ok: true, applied: true })).toEqual({
      ok: true,
      value: { closed: true },
    });
    expect(await closed({ ok: true, applied: false, reason: "shadow" })).toEqual({
      ok: true,
      value: { closed: true },
    });
    expect(await closed({ ok: true, applied: false, reason: "stale" })).toEqual({
      ok: true,
      value: { closed: false },
    });
    expect(await screeningDoors(client({})).record("j", "c", "f", "rules", { codes: [] })).toEqual({
      ok: true,
      value: { next: "first" },
    });
    const sent: unknown[] = [];
    await screeningDoors(
      client({
        claim: (args) => {
          sent.push(args);
          return reply({ ok: true, jobs: [], policies: {}, words: {} });
        },
      }),
    ).claim(4, "v1");
    expect(sent).toEqual([{ p_limit: 4, p_rules_version: "v1" }]);
  });
});
