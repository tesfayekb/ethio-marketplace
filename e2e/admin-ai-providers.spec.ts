import { expect, test } from "./fixtures";
import { doorAnswer } from "./helpers/door-answer";
import { asPerson } from "./helpers/door-callers";
import { reapRoles } from "./helpers/screening-moves";
import { scratchStaffer } from "./helpers/screening-paths";
import { asList, latestAudit, recordOf } from "./helpers/screening-reads";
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
 * AMP-1 (cursor-judges-net, INC-1959 a) staff enter a dated price for a scratch model and read it
 *       back; a price below 0 and a missing date are refused.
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
const models: string[] = [];
const roles: string[] = [];

const PRICE_ACTION = "ai.model_price";
const PRICE_COLUMNS =
  "model, starts_on, input_microusd_per_mtok, cached_microusd_per_mtok, output_microusd_per_mtok, updated_by";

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

/** A scratch model's price rows, as the service role reads them. */
async function storedPrices(model: string) {
  const { data, error } = await adminClient()
    .from("ai_model_prices")
    .select(PRICE_COLUMNS)
    .eq("model", model);
  if (error) throw new Error(`[e2e:amp] reading the prices failed: ${error.message}`);
  return data ?? [];
}

async function priceAudits(actor: string): Promise<number> {
  const { count, error } = await adminClient()
    .from("audit_log")
    .select("id", { count: "exact", head: true })
    .eq("actor_id", actor)
    .eq("action", PRICE_ACTION);
  if (error || count === null)
    throw new Error(`[e2e:amp] counting the audit rows failed: ${error?.message}`);
  return count;
}

test.describe("ADMIN › SERVICES — a provider's payment state (INC-1628)", () => {
  test.afterEach(async () => {
    await reapRoles(roles);
    const service = adminClient();
    for (const model of models.splice(0))
      must(
        "removing the prices",
        await service.from("ai_model_prices").delete().eq("model", model),
      );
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

  test("AMP-1 the price door enters a dated price for a model and the reader answers it; a price below 0 and a missing date are refused", async () => {
    const model = `e2e-zorvindle-${scratchSuffix()}`;
    models.push(model);
    const manager = await scratchStaffer(roles, [
      ["services", "manage"],
      ["services", "view"],
    ]);
    const startsOn = "2026-03-01";
    const set = (over: Record<string, unknown> = {}) =>
      manager.staff.rpc("admin_set_ai_model_price", {
        p_model: model,
        p_starts_on: startsOn,
        p_input: 400_000,
        p_cached: 40_000,
        p_output: 2_000_000,
        ...over,
      });
    // Only this test's model is read from the list (J6).
    const listed = async () => {
      const answer = await manager.staff.rpc("admin_ai_model_prices");
      expect(answer.error, "AMP-1: the prices reader").toBeNull();
      const rows = recordOf(answer.data)["rows"];
      expect(Array.isArray(rows), "AMP-1: the reader answers rows").toBe(true);
      return asList(rows)
        .map(recordOf)
        .filter((row) => row["model"] === model);
    };
    expect(await listed(), "AMP-1: no price yet").toEqual([]);

    expect(doorAnswer(await set(), "admin_set_ai_model_price")).toEqual({
      ok: true,
      model,
      starts_on: startsOn,
    });
    const entered = {
      model,
      starts_on: startsOn,
      input_microusd_per_mtok: 400_000,
      cached_microusd_per_mtok: 40_000,
      output_microusd_per_mtok: 2_000_000,
      updated_by: manager.id,
    };
    expect(await listed()).toMatchObject([entered]);
    expect(await storedPrices(model)).toEqual([entered]);
    expect(await latestAudit(manager.id, PRICE_ACTION)).toEqual({
      model,
      starts_on: startsOn,
      new: { input: 400_000, cached: 40_000, output: 2_000_000 },
    });

    // A refusal neither changes the entered row nor enters another.
    for (const key of ["p_input", "p_cached", "p_output"]) {
      expect((await set({ [key]: -1 })).error, `AMP-1: ${key} below 0`).toBe("badValue:price");
      expect(
        (await set({ p_starts_on: "2026-04-01", [key]: -1 })).error,
        `AMP-1: ${key} below 0 on a new date`,
      ).toBe("badValue:price");
    }
    expect((await set({ p_starts_on: null })).error, "AMP-1: no date").toBe("badValue:startsOn");
    expect(await storedPrices(model), "AMP-1: a refusal wrote a price").toEqual([entered]);
    expect(await priceAudits(manager.id), "AMP-1: a refusal left an audit row").toBe(1);
  });
});
