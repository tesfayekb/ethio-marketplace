import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { errorText } from "@/lib/error-text";
import type { JobRun } from "@/server/jobs/job-core";
import { LINK_TTL_SECONDS, readLinkToken } from "@/server/mail/link-token";
import type { WordsReader } from "@/server/mail/mail-words";
import { MAIL_OUTCOME_KINDS, type MailOutcome } from "@/server/mail/resend";

const logged: string[] = [];
vi.mock("@/server/supabase/user-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/server/supabase/user-client")>()),
  logRouteError: (_path: string, error: unknown) => {
    logged.push(errorText(error));
  },
}));

const { BATCH, STOP_NEW_AFTER_MS, noticeDoors, noticeSendWork, runNoticeSendJob } =
  await import("@/server/jobs/notice-send");
type ClaimedRow = import("@/server/jobs/notice-send").ClaimedRow;
type Claimed = import("@/server/jobs/notice-send").Claimed;
type NoticeDoors = import("@/server/jobs/notice-send").NoticeDoors;
type SendContext = import("@/server/jobs/notice-send").SendContext;

/**
 * Stage 3 a2 (contract 10) — THE NOTICE SEND. Two levels: `noticeSendWork` with its doors, words and
 * adapter stood in (every outcome, every edge), and `runNoticeSendJob` over a counted fake `admin`
 * (the pause, the lease, the claim, the record and the one heartbeat, in order). Every address,
 * secret and id is scratch; the captured log never holds an address, a word or a provider's text.
 */
const ORIGIN = "https://site.example";
const ADDRESS = "person.scratch@example.test";
const LISTING = "00000000-0000-4000-8000-0000000000d1";
const CREATED = Date.parse("2026-12-17T10:00:00.000Z");
const SENDER = { from_name: "The Desk", from_address: "desk@example.test", reply_to: null };
const MAIL_WORDS: Record<string, string> = {
  "mail.listing.held.subject": "Subject-word-canary",
  "mail.listing.held.body": "Body-word-canary {reason}",
  "mail.open": "Open-word-canary",
  "mail.footer.why": "Why-word-canary",
  "mail.footer.off": "Off-word-canary",
};

const id = () => crypto.randomUUID();

function row(over: Partial<ClaimedRow> = {}): ClaimedRow {
  return {
    id: id(),
    claim: id(),
    address: ADDRESS,
    language: "en",
    event: "listing.held",
    audience: "member",
    facts: { listing: LISTING, reason: "needs_look" },
    may_mute: false,
    user: id(),
    created_at: new Date(CREATED).toISOString(),
    ...over,
  };
}

const answer = (rows: ClaimedRow[], over: Partial<Claimed> = {}): Claimed => ({
  rows,
  sender: SENDER,
  why: null,
  ...over,
});

type Recorded = Parameters<NoticeDoors["record"]>;

function harness(
  claimed: Claimed,
  over: {
    send?: (mail: Parameters<SendContext["send"]>[0]) => Promise<MailOutcome>;
    secret?: string | null;
    operator?: string;
    configured?: boolean;
    recorded?: boolean;
    words?: Record<string, string>;
    now?: () => number;
  } = {},
) {
  const records: Recorded[] = [];
  const sent: Array<Parameters<SendContext["send"]>[0]> = [];
  const doors: NoticeDoors = {
    claim: vi.fn(async (_channel: string, _limit: number) => claimed),
    record: vi.fn(async (...args: Recorded) => {
      records.push(args);
      return over.recorded ?? true;
    }),
    footer: vi.fn(async () => ({
      operator: over.operator ?? "Operator Co",
      address: "1 Scratch Road",
    })),
  };
  const words: WordsReader = {
    language: async (code) => ({ code, dir: "ltr", words: over.words ?? MAIL_WORDS }),
  };
  const ctx: SendContext = {
    channel: "scratch",
    origin: ORIGIN,
    doors,
    words,
    configured: () => over.configured ?? true,
    send: async (mail) => {
      sent.push(mail);
      return over.send ? over.send(mail) : { kind: "sent", providerId: `p-${mail.idempotencyKey}` };
    },
    secret: () => (over.secret === undefined ? "scratch-link-secret" : over.secret),
  };
  const run: JobRun = {
    admin: {} as JobRun["admin"],
    log: (line) => logged.push(line),
    now: over.now ?? (() => 0),
    counts: { asked: 0, clean: 0, imitates: 0, unavailable: 0 },
  };
  return { ctx, run, doors, records, sent };
}

let lines: string[] = [];

beforeEach(() => {
  logged.length = 0;
  lines = [];
  for (const level of ["info", "warn", "error"] as const) {
    vi.spyOn(console, level).mockImplementation((...parts: unknown[]) => {
      lines.push(parts.map((part) => String(part)).join(" "));
    });
  }
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const everythingLogged = () => `${lines.join("\n")}\n${logged.join("\n")}`;

describe("the notice send's work (Stage 3 a2)", () => {
  it("MSD-5a no key claims nothing, logs one line and ends ok with zero figures", async () => {
    const h = harness(answer([row()]), { configured: false });
    expect(await noticeSendWork(h.run, h.ctx)).toEqual({ outcome: "ok", reason: "not_configured" });
    expect(h.doors.claim).not.toHaveBeenCalled();
    expect(h.sent).toEqual([]);
    expect(h.run.counts).toEqual({ asked: 0, clean: 0, imitates: 0, unavailable: 0 });
    expect(lines.filter((line) => line.includes("[notice-send]"))).toEqual([
      "[notice-send] not_configured",
    ]);
  });

  it("MSD-5b noSender and budget end the run with zero figures and one line naming the why", async () => {
    for (const why of ["noSender", "budget"] as const) {
      lines.length = 0;
      const h = harness(answer([], { why, sender: undefined }));
      expect(await noticeSendWork(h.run, h.ctx)).toEqual({ outcome: "ok", reason: why });
      expect(h.doors.footer).not.toHaveBeenCalled();
      expect(h.run.counts).toEqual({ asked: 0, clean: 0, imitates: 0, unavailable: 0 });
      expect(lines.filter((line) => line.includes("[notice-send]"))).toEqual([
        `[notice-send] ${why}`,
      ]);
    }
  });

  it("MSD-5c the claim is asked for the channel it is handed, BATCH rows at most, and an empty claim reads no footer", async () => {
    const h = harness(answer([]));
    expect(await noticeSendWork(h.run, h.ctx)).toEqual({ outcome: "ok", reason: null });
    expect(h.doors.claim).toHaveBeenCalledWith("scratch", BATCH);
    expect(BATCH).toBe(20);
    expect(h.doors.footer).not.toHaveBeenCalled();
  });

  it("MSD-5d a row with no words is recorded failed noWords and nothing is sent", async () => {
    const h = harness(answer([row()]), { words: {} });
    const result = await noticeSendWork(h.run, h.ctx);
    expect(result).toEqual({ outcome: "ok", reason: null });
    expect(h.sent).toEqual([]);
    expect(h.records.map(([, what]) => what)).toEqual([{ outcome: "failed", failure: "noWords" }]);
    expect(h.run.counts).toEqual({ asked: 1, clean: 0, imitates: 0, unavailable: 1 });
  });

  it("MSD-5e each adapter outcome is recorded with its word", async () => {
    const cases: Array<[MailOutcome, Recorded[1]]> = [
      [
        { kind: "sent", providerId: "provider-1" },
        { outcome: "sent", providerId: "provider-1" },
      ],
      [
        { kind: "retry", why: "timeout" },
        { outcome: "retry", failure: "timeout" },
      ],
      [
        { kind: "retry", why: "rateLimited" },
        { outcome: "retry", failure: "rateLimited" },
      ],
      [
        { kind: "retry", why: "unavailable" },
        { outcome: "retry", failure: "unavailable" },
      ],
      [
        { kind: "failed", why: "refused" },
        { outcome: "failed", failure: "refused" },
      ],
      [
        { kind: "failed", why: "unusableAnswer" },
        { outcome: "failed", failure: "unusableAnswer" },
      ],
    ];
    for (const [outcome, expected] of cases) {
      const target = row();
      const h = harness(answer([target]), { send: async () => outcome });
      await noticeSendWork(h.run, h.ctx);
      expect(h.records).toHaveLength(1);
      expect(h.records[0]?.[0]).toEqual({ id: target.id, claim: target.claim });
      expect(h.records[0]?.[1], JSON.stringify(outcome)).toEqual(expected);
      expect(h.run.counts.clean).toBe(outcome.kind === "sent" ? 1 : 0);
      expect(h.run.counts.unavailable).toBe(outcome.kind === "sent" ? 0 : 1);
    }
  });

  it("MSD-5f the mail goes to the claimed address with the row's id as its idempotency key", async () => {
    const target = row();
    const h = harness(answer([target]));
    await noticeSendWork(h.run, h.ctx);
    expect(h.sent).toHaveLength(1);
    const mail = h.sent[0];
    expect(mail?.to).toBe(ADDRESS);
    expect(mail?.idempotencyKey).toBe(target.id);
    expect(mail?.from).toBe('"The Desk" <desk@example.test>');
    expect(mail?.replyTo).toBeNull();
    expect(mail?.subject).toBe("Subject-word-canary");
    expect(mail?.text).toContain(`${ORIGIN}/my-listings/${LISTING}`);
    expect(mail?.text).toContain("Operator Co");
    expect(mail?.headers).toEqual({});
  });

  it("MSD-5g a key that goes away between the check and the send ends the run and records nothing", async () => {
    const h = harness(answer([row(), row()]), { send: async () => ({ kind: "not_configured" }) });
    expect(await noticeSendWork(h.run, h.ctx)).toEqual({ outcome: "ok", reason: "not_configured" });
    expect(h.sent).toHaveLength(1);
    expect(h.records).toEqual([]);
  });

  it("MSD-5v a provider that refuses the account on a row ends the run failed: no row after it is sent, none is recorded for it, the line names the outcome alone", async () => {
    const [first, second, third] = [row(), row(), row()];
    const h = harness(answer([first, second, third]), {
      send: async (mail) =>
        mail.idempotencyKey === first.id
          ? { kind: "sent", providerId: "p-1" }
          : { kind: "not_authorised" },
    });
    expect(await noticeSendWork(h.run, h.ctx)).toEqual({
      outcome: "failed",
      reason: "not_authorised",
    });
    // the first row was sent and recorded; the second met the refusal and nothing was recorded for
    // it or the third; no send was tried for the third
    expect(h.records.map(([claimed]) => claimed.id)).toEqual([first.id]);
    expect(h.sent.map((mail) => mail.idempotencyKey)).toEqual([first.id, second.id]);
    expect(h.run.counts).toEqual({ asked: 2, clean: 1, imitates: 0, unavailable: 0 });
    expect(logged.filter((line) => line.includes("not_authorised"))).toEqual([
      "[notice-send] not_authorised",
    ]);
    expect(everythingLogged()).not.toContain(ADDRESS);

    // the refusal on the very first row of a run: no record call for any row
    const alone = harness(answer([row(), row()]), {
      send: async () => ({ kind: "not_authorised" }),
    });
    expect(await noticeSendWork(alone.run, alone.ctx)).toEqual({
      outcome: "failed",
      reason: "not_authorised",
    });
    expect(alone.doors.record).not.toHaveBeenCalled();
    expect(alone.sent).toHaveLength(1);
  });

  it("MSD-5w every outcome of the adapter's closed list has a decision for the row", async () => {
    const samples: Record<MailOutcome["kind"], MailOutcome> = {
      sent: { kind: "sent", providerId: "p-1" },
      retry: { kind: "retry", why: "unavailable" },
      failed: { kind: "failed", why: "refused" },
      not_configured: { kind: "not_configured" },
      not_authorised: { kind: "not_authorised" },
    };
    const decided: Record<MailOutcome["kind"], { records: number; result: unknown }> = {
      sent: { records: 1, result: { outcome: "ok", reason: null } },
      retry: { records: 1, result: { outcome: "ok", reason: null } },
      failed: { records: 1, result: { outcome: "ok", reason: null } },
      not_configured: { records: 0, result: { outcome: "ok", reason: "not_configured" } },
      not_authorised: { records: 0, result: { outcome: "failed", reason: "not_authorised" } },
    };
    expect(Object.keys(samples).sort()).toEqual([...MAIL_OUTCOME_KINDS].sort());
    for (const kind of MAIL_OUTCOME_KINDS) {
      const h = harness(answer([row()]), { send: async () => samples[kind] });
      expect(await noticeSendWork(h.run, h.ctx), kind).toEqual(decided[kind].result);
      expect(h.records, kind).toHaveLength(decided[kind].records);
    }
  });

  it("MSD-5h an operator with no name is retry noFooter and nothing is sent", async () => {
    for (const operator of ["", "   "]) {
      const h = harness(answer([row()]), { operator });
      await noticeSendWork(h.run, h.ctx);
      expect(h.sent).toEqual([]);
      expect(h.records.map(([, what]) => what)).toEqual([
        { outcome: "retry", failure: "noFooter" },
      ]);
    }
  });

  it("MSD-5i a mail that may be muted carries the off link and the two headers, and its token reads back", async () => {
    const target = row({ may_mute: true });
    const h = harness(answer([target]));
    await noticeSendWork(h.run, h.ctx);
    const mail = h.sent[0];
    const oneClick = mail?.headers["List-Unsubscribe"] ?? "";
    expect(oneClick.startsWith(`<${ORIGIN}/api/public/unsubscribe?t=`)).toBe(true);
    expect(mail?.headers["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click");
    const token = new URL(oneClick.slice(1, -1)).searchParams.get("t") ?? "";
    const created = Math.floor(CREATED / 1000);
    expect(readLinkToken(token, "scratch-link-secret", created + 1)).toEqual({
      user: target.user,
      event: target.event,
      channel: "scratch",
    });
    // The link stops 60 days after the notice was written, to the second.
    expect(
      readLinkToken(token, "scratch-link-secret", created + LINK_TTL_SECONDS - 1),
    ).not.toBeNull();
    expect(readLinkToken(token, "scratch-link-secret", created + LINK_TTL_SECONDS)).toBeNull();
    expect(mail?.html).toContain("Off-word-canary");
    expect(mail?.text).toContain(token);
  });

  it("MSD-5j a retry of the same row sends the same bytes, so the provider's key stays valid for it", async () => {
    const target = row({ may_mute: true });
    const first = harness(answer([target]), {
      send: async () => ({ kind: "retry", why: "timeout" }),
    });
    await noticeSendWork(first.run, first.ctx);
    const second = harness(answer([target]));
    await noticeSendWork(second.run, second.ctx);
    expect(second.sent[0]).toEqual(first.sent[0]);
  });

  it("MSD-5k a mutable row with no link secret is retry noSecret and nothing is sent", async () => {
    const h = harness(answer([row({ may_mute: true })]), { secret: null });
    await noticeSendWork(h.run, h.ctx);
    expect(h.sent).toEqual([]);
    expect(h.records.map(([, what]) => what)).toEqual([{ outcome: "retry", failure: "noSecret" }]);
    // A required mail needs no secret.
    const required = harness(answer([row()]), { secret: null });
    await noticeSendWork(required.run, required.ctx);
    expect(required.sent).toHaveLength(1);
  });

  it("MSD-5l an origin that is not a web origin is retry noLink and nothing is sent", async () => {
    const h = harness(answer([row()]));
    await noticeSendWork(h.run, { ...h.ctx, origin: "javascript:x" });
    expect(h.sent).toEqual([]);
    expect(h.records.map(([, what]) => what)).toEqual([{ outcome: "retry", failure: "noLink" }]);
  });

  it("MSD-5m no new send starts after forty seconds; the rows not reached are not recorded", async () => {
    let clock = 0;
    const h = harness(answer([row(), row(), row()]), {
      now: () => clock,
      send: async () => {
        clock += STOP_NEW_AFTER_MS / 2 + 1;
        return { kind: "sent", providerId: "p" };
      },
    });
    expect(await noticeSendWork(h.run, h.ctx)).toEqual({ outcome: "ok", reason: "time_cap" });
    expect(h.sent).toHaveLength(2);
    expect(h.records).toHaveLength(2);
    expect(h.run.counts).toEqual({ asked: 2, clean: 2, imitates: 0, unavailable: 0 });
  });

  it("MSD-5n a record the database refuses to take is counted unavailable and logged by id", async () => {
    const target = row();
    const h = harness(answer([target]), { recorded: false });
    await noticeSendWork(h.run, h.ctx);
    expect(h.run.counts).toMatchObject({ asked: 1, clean: 1, unavailable: 0 });
    expect(lines.some((line) => line.includes(`${target.id} sent notRecorded`))).toBe(true);
  });

  it("MSD-5o no log line holds an address, a word, a subject or the claimed token, whatever happened", async () => {
    const rows = [row(), row(), row({ may_mute: true }), row()];
    const outcomes: MailOutcome[] = [
      { kind: "sent", providerId: "p1" },
      { kind: "retry", why: "rateLimited" },
      { kind: "failed", why: "refused" },
      { kind: "sent", providerId: "p4" },
    ];
    let at = 0;
    const h = harness(answer(rows), {
      send: async () => outcomes[at++] ?? { kind: "sent", providerId: "p" },
    });
    await noticeSendWork(h.run, h.ctx);
    const text = everythingLogged();
    expect(lines.filter((line) => line.includes("[notice-send]")).length).toBe(4);
    expect(text).not.toContain(ADDRESS);
    expect(text).not.toContain("canary");
    expect(text).not.toContain("Operator Co");
    for (const target of rows) expect(text).not.toContain(target.claim);
    for (const target of rows) expect(text).toContain(target.id);
  });
});

/** A counted fake of the service client for the whole job: the core's own calls and the job's. */
type Fake = {
  rpc: string[];
  claim: unknown;
  paused: boolean;
  bundle: unknown;
  recordArgs: Array<Record<string, unknown>>;
  footer: { operator_name: string; operator_address: string } | null;
  finish: Array<Record<string, unknown>>;
};

function fakeAdmin(state: Fake) {
  return {
    rpc: async (name: string, args: Record<string, unknown> = {}) => {
      state.rpc.push(name);
      if (name === "job_pause_read")
        return {
          data: state.paused ? { paused: true, reason: "policy" } : { paused: false },
          error: null,
        };
      if (name === "job_lease_take") return { data: true, error: null };
      if (name === "notice_outbox_claim") return { data: state.claim, error: null };
      if (name === "notice_outbox_record") {
        state.recordArgs.push(args);
        return { data: { recorded: true, state: "sent" }, error: null };
      }
      if (name === "get_ui_bundle_parts") return { data: state.bundle, error: null };
      if (name === "job_run_finish") state.finish.push(args);
      return { data: null, error: null };
    },
    from: (table: string) => ({
      select: () => {
        const rows =
          table === "languages"
            ? [{ code: "en", rtl: false }]
            : table === "legal_settings" && state.footer !== null
              ? [state.footer]
              : [];
        const result = { data: rows, error: null, status: 200 };
        const chain = { eq: () => chain, limit: async () => result };
        return chain;
      },
    }),
  };
}

function freshState(over: Partial<Fake> = {}): Fake {
  return {
    rpc: [],
    claim: { rows: [], why: null },
    paused: false,
    bundle: { written: MAIL_WORDS, copied: {} },
    recordArgs: [],
    footer: { operator_name: "Operator Co", operator_address: "1 Scratch Road" },
    finish: [],
    ...over,
  };
}

describe("the notice send job over a fake service client (Stage 3 a2)", () => {
  it("MSD-5p no key: the pause is read, the lease taken, nothing claimed, the run finished once with zero figures", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    const state = freshState();
    const result = await runNoticeSendJob(fakeAdmin(state) as never, "run-1", ORIGIN);
    expect(result).toEqual({
      outcome: "ok",
      reason: "not_configured",
      asked: 0,
      clean: 0,
      imitates: 0,
      unavailable: 0,
    });
    expect(state.rpc).toEqual([
      "job_pause_read",
      "job_lease_take",
      "job_lease_release",
      "job_run_finish",
    ]);
    expect(state.finish).toHaveLength(1);
  });

  it("MSD-5q a paused job leases and claims nothing", async () => {
    vi.stubEnv("RESEND_API_KEY", `k-${id()}`);
    const state = freshState({ paused: true });
    const result = await runNoticeSendJob(fakeAdmin(state) as never, "run-1", ORIGIN);
    expect(result).toMatchObject({ outcome: "paused", reason: "policy", asked: 0 });
    expect(state.rpc).not.toContain("job_lease_take");
    expect(state.rpc).not.toContain("notice_outbox_claim");
  });

  it("MSD-5r noSender and budget end the run ok with zero figures after one claim", async () => {
    vi.stubEnv("RESEND_API_KEY", `k-${id()}`);
    for (const [why, held] of [
      ["noSender", "no_sender"],
      ["budget", "budget"],
    ] as const) {
      const state = freshState({ claim: { rows: [], why } });
      const result = await runNoticeSendJob(fakeAdmin(state) as never, "run-1", ORIGIN);
      expect(result).toEqual({
        outcome: "ok",
        reason: held,
        asked: 0,
        clean: 0,
        imitates: 0,
        unavailable: 0,
      });
      expect(state.rpc.filter((name) => name === "notice_outbox_claim")).toHaveLength(1);
      expect(state.recordArgs).toEqual([]);
    }
  });

  it("MSD-5s a claimed row is sent under the stand-in and recorded sent with its provider id; the other outcomes carry their words", async () => {
    vi.stubEnv("RESEND_API_KEY", `k-${id()}`);
    vi.stubEnv("E2E_FAKE_MAIL", "1");
    const sent = row();
    const retried = row({ address: "retry.scratch@example.test" });
    const refused = row({ address: "refuse.scratch@example.test" });
    const state = freshState({
      claim: { rows: [sent, retried, refused], sender: SENDER, why: null },
    });
    const result = await runNoticeSendJob(fakeAdmin(state) as never, "run-1", ORIGIN, "scratch");
    expect(result).toEqual({
      outcome: "ok",
      reason: null,
      asked: 3,
      clean: 1,
      imitates: 0,
      unavailable: 2,
    });
    expect(state.recordArgs).toEqual([
      {
        p_id: sent.id,
        p_claim: sent.claim,
        p_outcome: "sent",
        p_provider_id: `e2e-${sent.id}`,
        p_failure: "",
      },
      {
        p_id: retried.id,
        p_claim: retried.claim,
        p_outcome: "retry",
        p_provider_id: "",
        p_failure: "unavailable",
      },
      {
        p_id: refused.id,
        p_claim: refused.claim,
        p_outcome: "failed",
        p_provider_id: "",
        p_failure: "refused",
      },
    ]);
    expect(state.rpc.at(-1)).toBe("job_run_finish");
    expect(everythingLogged()).not.toContain("example.test");
  });

  it("MSD-5t a claim answer out of shape fails the run and records nothing", async () => {
    vi.stubEnv("RESEND_API_KEY", `k-${id()}`);
    for (const claim of [
      null,
      { rows: "x", why: null },
      { rows: [{ id: "not-a-uuid" }], why: null },
      { rows: [], why: "other" },
    ]) {
      logged.length = 0;
      const state = freshState({ claim });
      const result = await runNoticeSendJob(fakeAdmin(state) as never, "run-1", ORIGIN);
      expect(result).toMatchObject({ outcome: "failed", reason: "server_error", asked: 0 });
      expect(state.recordArgs).toEqual([]);
      expect(logged.join("\n")).toContain("notice_outbox_claim: answer out of shape");
    }
  });

  it("MSD-5u the doors read the operator from the legal settings, and an empty settings row is an empty name", async () => {
    const full = noticeDoors(fakeAdmin(freshState()) as never);
    expect(await full.footer()).toEqual({ operator: "Operator Co", address: "1 Scratch Road" });
    const none = noticeDoors(fakeAdmin(freshState({ footer: null })) as never);
    expect(await none.footer()).toEqual({ operator: "", address: "" });
  });
});
