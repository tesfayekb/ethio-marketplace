import { expect, test } from "./fixtures";
import { asPerson } from "./helpers/door-callers";
import { reapRoles } from "./helpers/screening-moves";
import { scratchStaffer } from "./helpers/screening-paths";
import { adminClient, leaseUser } from "./helpers/users";

/**
 * cursor-stage2-scr (INC-1628) — A PROVIDER THAT REFUSES FOR PAYMENT, at the doors. A sibling of
 * admin-services.spec.ts, split by area (rule 20's size law).
 *
 * APV-1 a member is refused the providers' reader; staff with services:view read both real
 *       providers working (read only).
 * APV-2 a refused call row stops a scratch provider: the gate answers its scratch feature off with
 *       the reason `provider`, and one stopped notice stands.
 * APV-3 the review opens the stopped provider's probe; a good call row brings it back, and one back
 *       notice stands.
 * APV-4 staff with services:manage record a balance and a top-up; the estimate is their sum.
 * APV-5 staff resume a stopped provider; no notice is told.
 *
 * G27: no real provider and no real feature row is written. Every write is on a scratch provider
 * (`scratchProvider()`) and a scratch feature (`scratchFeature()`), removed in the afterEach (J3);
 * audit rows are append-only and stay.
 */

const REAL_PROVIDERS = ["google", "photoroom"];
const STOPPED = "staff.ai_provider_stopped";
const BACK = "staff.ai_provider_back";
const NOTICES = [STOPPED, BACK, "staff.ai_credit_low"];

function scratchSuffix(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function scratchProvider(): string {
  return `e2e-p-${scratchSuffix()}`;
}

function scratchFeature(): string {
  return `e2e-sv-${scratchSuffix()}`;
}

const scratch: { provider: string; feature: string }[] = [];
const roles: string[] = [];

function must(step: string, result: { error: { message: string } | null }) {
  if (result.error) throw new Error(`[e2e:apv] ${step} failed: ${result.error.message}`);
}

/** A scratch provider and its one scratch feature, named for the afterEach before they exist. */
async function seedProvider(opts: { probe?: boolean } = {}) {
  const made = { provider: scratchProvider(), feature: scratchFeature() };
  scratch.push(made);
  const service = adminClient();
  must(
    "seeding the provider",
    await service.from("ai_providers").insert({ provider: made.provider }),
  );
  must(
    "seeding the feature",
    await service.from("ai_features").insert({
      feature: made.feature,
      provider: made.provider,
      unit_cost_microusd: 100,
      probe: opts.probe ?? false,
    }),
  );
  return made;
}

/** One call in the log, as `ai_record_call` writes a real one. */
async function logCall(feature: string, outcome: "ok" | "providerError", status: number | null) {
  must(
    "logging a call",
    await adminClient()
      .from("ai_calls")
      .insert({
        feature,
        task: "e2e_apv",
        task_version: 1,
        model: "e2e",
        input_hash: "0".repeat(64),
        outcome,
        provider_status: status,
        latency_ms: 1,
      }),
  );
}

async function providerRow(provider: string) {
  const { data, error } = await adminClient()
    .from("ai_providers")
    .select("*")
    .eq("provider", provider)
    .single();
  if (error || !data) throw new Error(`[e2e:apv] reading ${provider} failed: ${error?.message}`);
  return data;
}

async function gateOf(feature: string) {
  const { data, error } = await adminClient().rpc("ai_feature_gate", { p_feature: feature });
  if (error) throw new Error(`[e2e:apv] the gate failed: ${error.message}`);
  return data;
}

/** The provider's history, oldest first. */
async function history(provider: string) {
  const { data, error } = await adminClient()
    .from("ai_provider_events")
    .select("kind, amount_cents, actor_id")
    .eq("provider", provider)
    .order("at", { ascending: true });
  if (error) throw new Error(`[e2e:apv] reading the history failed: ${error.message}`);
  return data ?? [];
}

/** The staff notices of one event about one provider: their causes. */
async function causes(event: string, provider: string): Promise<string[]> {
  const { data, error } = await adminClient()
    .from("notices")
    .select("cause")
    .eq("event", event)
    .like("cause", `${provider}:%`);
  if (error) throw new Error(`[e2e:apv] reading the notices failed: ${error.message}`);
  return (data ?? []).map((row) => String(row.cause));
}

test.describe("ADMIN › SERVICES — a provider's payment state (INC-1628)", () => {
  test.afterEach(async () => {
    await reapRoles(roles);
    const service = adminClient();
    for (const { provider, feature } of scratch.splice(0)) {
      must("removing the calls", await service.from("ai_calls").delete().eq("feature", feature));
      for (const event of NOTICES)
        must(
          "removing the notices",
          await service.from("notices").delete().eq("event", event).like("cause", `${provider}:%`),
        );
      must(
        "removing the feature",
        await service.from("ai_features").delete().eq("feature", feature),
      );
      must(
        "removing the provider",
        await service.from("ai_providers").delete().eq("provider", provider),
      );
    }
  });

  test("APV-1 a member is refused the providers' reader; staff with services:view read both real providers ok", async () => {
    const member = await asPerson(await leaseUser());
    const refused = await member.rpc("admin_ai_providers");
    expect(refused.error).toBe("permissionDenied");
    expect(refused.data).toBeNull();

    const viewer = await scratchStaffer(roles, [["services", "view"]]);
    const answer = await viewer.staff.rpc("admin_ai_providers");
    expect(answer.error).toBeNull();
    const rows = answer.data as { provider: string; state: string }[];
    for (const provider of REAL_PROVIDERS)
      expect(rows.find((row) => row.provider === provider)?.state, provider).toBe("ok");
    // no scratch provider is ever listed
    expect(rows.filter((row) => row.provider.startsWith("e2e-"))).toEqual([]);
  });

  test("APV-2 a refused call row stops its provider: the gate answers off with the reason provider and one notice stands", async () => {
    const { provider, feature } = await seedProvider();
    expect(await gateOf(feature)).toEqual({ feature, on: true, off_reason: null });

    await logCall(feature, "providerError", 402);
    await logCall(feature, "providerError", 402);

    const row = await providerRow(provider);
    expect(row.state).toBe("stopped");
    expect(await gateOf(feature)).toEqual({ feature, on: false, off_reason: "provider" });
    const stoppedAt = Math.floor(Date.parse(String(row.stopped_at)) / 1000);
    expect(await causes(STOPPED, provider)).toEqual([`${provider}:${stoppedAt}`]);
    expect((await history(provider)).map((event) => event.kind)).toEqual(["stopped"]);
  });

  test("APV-3 the review opens a stopped provider's probe, a good call row brings it back and one back notice stands", async () => {
    const { provider, feature } = await seedProvider({ probe: true });
    await logCall(feature, "providerError", 402);
    expect(await gateOf(feature)).toEqual({ feature, on: false, off_reason: "provider" });

    const review = await adminClient().rpc("ai_credit_review_one", { p_provider: provider });
    expect(review.error).toBeNull();
    expect(review.data).toEqual({ probes: 1, refills: 0, notices: 0 });
    expect((await providerRow(provider)).probe_open).toBe(true);
    expect(await gateOf(feature)).toEqual({ feature, on: true, off_reason: null });
    expect(await causes(BACK, provider)).toEqual([]);

    await logCall(feature, "ok", null);
    const row = await providerRow(provider);
    expect([row.state, row.probe_open]).toEqual(["ok", false]);
    expect(await gateOf(feature)).toEqual({ feature, on: true, off_reason: null });
    expect(await causes(BACK, provider)).toHaveLength(1);
    expect((await history(provider)).map((event) => event.kind)).toEqual(["stopped", "back"]);
  });

  test("APV-4 staff with services:manage record a balance and a top-up, and the estimate is their sum with nothing spent", async () => {
    const { provider } = await seedProvider();
    const manager = await scratchStaffer(roles, [
      ["services", "manage"],
      ["services", "view"],
    ]);
    const record = async (kind: "balance" | "topup", cents: number) => {
      const answer = await manager.staff.rpc("admin_record_ai_credit", {
        p_provider: provider,
        p_kind: kind,
        p_amount_cents: cents,
      });
      expect(answer.error, kind).toBeNull();
      expect(answer.data).toEqual({ ok: true, provider });
    };
    await record("balance", 1000);
    await record("topup", 500);

    const row = await providerRow(provider);
    expect([row.balance_cents, row.balance_day_spent_microusd]).toEqual([1000, 0]);
    const figures = await adminClient().rpc("ai_provider_figures", { p_provider: provider });
    expect(figures.error).toBeNull();
    // 1,500 cents at 10,000 millionths of a dollar a cent
    expect(figures.data).toMatchObject({ estimate_microusd: 15_000_000, month_spent_microusd: 0 });
    expect(await history(provider)).toEqual([
      { kind: "balance", amount_cents: 1000, actor_id: manager.id },
      { kind: "topup", amount_cents: 500, actor_id: manager.id },
    ]);
  });

  test("APV-5 staff resume a stopped provider, and no notice is told", async () => {
    const { provider, feature } = await seedProvider();
    await logCall(feature, "providerError", 402);
    expect((await providerRow(provider)).state).toBe("stopped");
    const told = await causes(STOPPED, provider);
    expect(told).toHaveLength(1);
    const manager = await scratchStaffer(roles, [["services", "manage"]]);

    const answer = await manager.staff.rpc("admin_ai_provider_resume", { p_provider: provider });
    expect(answer.error).toBeNull();
    expect(answer.data).toEqual({ ok: true, provider });
    expect((await providerRow(provider)).state).toBe("ok");
    expect(await gateOf(feature)).toEqual({ feature, on: true, off_reason: null });
    expect((await history(provider)).map((event) => event.kind)).toEqual(["stopped", "resumed"]);
    expect(await causes(BACK, provider), "APV-5: a resume told a notice").toEqual([]);
    expect(await causes(STOPPED, provider)).toEqual(told);
  });
});
