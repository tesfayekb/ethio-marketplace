import { test, expect } from "./fixtures";
import {
  claimOf,
  claimOne,
  dueFirst,
  expireLease,
  jobOf,
  jobRows,
  liveAd,
  objectOf,
  reapTargets,
  scratchTarget,
  sha256Hex,
  translationOf,
} from "./helpers/ad-translation";
import { doorAnswer } from "./helpers/door-answer";
import { asAnonymous, asPerson, type RestCaller } from "./helpers/door-callers";
import { openPipelineMarket } from "./helpers/screening-moves";
import {
  APPEAL_SENTENCE,
  asked,
  heldAd,
  listingRow,
  plantPolicyCode,
  reapScreening,
  scratchSeller,
  scratchStaffer,
  screeningReap,
} from "./helpers/screening-paths";
import { adminClient, leaseUser } from "./helpers/users";

/**
 * CURSOR STAGE 2 B8 (DEC-149, DEC-565; work pack Part 2, laws 6, 14 and 19) — THE AD TRANSLATION'S
 * QUEUE AND ITS TWO DOORS, ON SCRATCH ROWS (ATJ-1 to ATJ-6), AND THE EXCEPTIONS DOOR'S ROWS (ATJ-7).
 *
 * The feature `ad_translation` ships off and no test turns a real feature on (CF-E2E-AI-1), so the
 * worker is never run here (its gate and its run are ADT-1 to ADT-8, the unit tests of
 * src/server/jobs/ad-translation-run.ts): these tests call the trigger and the two service-only
 * doors as the service role does, and assert what each leaves in the tables. A scratch ad is moved
 * into `active` by the pipeline's own doors; a scratch language is public with the AI approval (the
 * enqueue's and the claim's reading) and is removed in the hook, after the ads (J3).
 *
 * ATJ-1 to ATJ-5 run in the serial lane (`@global-state`): a public scratch language joins the list
 * every page reads, and the claim door takes the oldest due job of the whole table, so a test makes
 * its job first in line and takes it with a claim of one (e2e/helpers/ad-translation.ts).
 */

const NIL = "00000000-0000-0000-0000-000000000000";
const PERMISSION = /permission denied|row-level security/i;
const SERIAL =
  "INC-1136: a public scratch language joins the list every page reads, and the claim door takes any due job of the table";

/** The claim's object, key by key (design 3.3). */
const CLAIM_KEYS = [
  "claim",
  "fingerprint",
  "job",
  "kit",
  "listing",
  "previous",
  "source_language",
  "target",
  "texts",
];
const KIT_KEYS = ["examples", "guide", "keep", "name_en", "name_native", "terms"];
const TEXT_KEYS = ["answers", "description", "title"];

/** What a job that waits holds: nothing of a claim, no failure. */
const WAITING = {
  state: "queued",
  tries: 0,
  last_failure: null,
  last_codes: null,
  claim_token: null,
  claimed_at: null,
  lease_until: null,
} as const;

/** What a job that is closed holds: no claim of any kind. */
const NO_CLAIM = { claim_token: null, claimed_at: null, lease_until: null } as const;

test.describe("AD TRANSLATION JOBS — the queue and its two doors (stage 2, b8)", () => {
  test.describe("the trigger, the claim and the record", { tag: "@global-state" }, () => {
    const reap = screeningReap();
    const { markets } = reap;
    const languages: string[] = [];

    test.afterEach(async () => {
      await reapScreening(reap);
      await reapTargets(languages);
    });

    function serial() {
      test.info().annotations.push({ type: "global-state", description: SERIAL });
    }

    /** The door's refusal as a service caller reads it: the text of the error, null when it said yes. */
    async function record(args: {
      job: string;
      claim: string;
      fingerprint: string;
      outcome: string;
      title?: string;
      description?: string;
      answers?: Record<string, string>;
      sources?: Record<string, string>;
      failure?: string;
      codes?: string[];
    }) {
      return adminClient().rpc("ad_translation_record", {
        p_job: args.job,
        p_claim: args.claim,
        p_fingerprint: args.fingerprint,
        p_outcome: args.outcome,
        ...(args.title === undefined ? {} : { p_title: args.title }),
        ...(args.description === undefined ? {} : { p_description: args.description }),
        ...(args.answers === undefined ? {} : { p_answers: args.answers }),
        ...(args.sources === undefined ? {} : { p_sources: args.sources }),
        ...(args.failure === undefined ? {} : { p_failure: args.failure }),
        ...(args.codes === undefined ? {} : { p_codes: args.codes }),
      });
    }

    async function fingerprintOf(ad: string): Promise<string> {
      const read = await adminClient().rpc("ad_translation_fingerprint", { p_listing: ad });
      if (read.error || typeof read.data !== "string")
        throw new Error(`[e2e:atj] ad_translation_fingerprint failed: ${read.error?.message}`);
      return read.data;
    }

    async function adRow(ad: string) {
      const { data, error } = await adminClient()
        .from("listings")
        .select("title, description")
        .eq("id", ad)
        .single();
      if (error) throw new Error(`[e2e:atj] reading the ad failed: ${error.message}`);
      return data;
    }

    test("ATJ-1 an ad moved into `active` gets one queued job for each scratch target with AI approval, none for a language without it or one that is not public, and none for the language a verdict named", async () => {
      serial();
      const market = await openPipelineMarket();
      markets.push(market);
      const own = await scratchTarget(languages);
      const one = await scratchTarget(languages);
      const two = await scratchTarget(languages);
      const bare = await scratchTarget(languages, "unapproved");
      const hidden = await scratchTarget(languages, "unpublished");
      const seller = await scratchSeller(reap);
      const scratch = [own, one, two, bare, hidden];
      const jobsOn = async (ad: string) =>
        (await jobRows(ad)).filter((job) => scratch.includes(job.language));

      // The verdict names the ad's language: its job is left out; the other two targets are queued.
      const named = await liveAd(reap, seller, market, { language: own });
      expect((await listingRow(named)).status, "ATJ-1: the ad is live").toBe("active");
      const jobs = await jobsOn(named);
      expect(jobs.map((job) => job.language).sort(), "ATJ-1: one job each").toEqual(
        [one, two].sort(),
      );
      for (const job of jobs)
        expect(job, `ATJ-1: the job of ${job.language}`).toMatchObject(WAITING);

      // The control: an ad no verdict gave a language is written in no language the queue knows, so the
      // first language is a target too; a language without approval and one not public never are.
      const unnamed = await liveAd(reap, seller, market);
      expect(
        (await jobsOn(unnamed)).map((job) => job.language).sort(),
        "ATJ-1: an ad with no named language",
      ).toEqual([own, one, two].sort());
    });

    test("ATJ-2 the claim answers the design's shape key by key and a second claim inside the lease takes nothing; the record `translated` writes the row with `checked`, the fingerprint and `sources`; an ad with an empty description is recorded with an empty description", async () => {
      serial();
      const market = await openPipelineMarket();
      markets.push(market);
      const target = await scratchTarget(languages);
      const seller = await scratchSeller(reap);
      const ad = await liveAd(reap, seller, market);
      const queued = await jobOf(ad, target);

      const claimed = await claimOne(queued.id);
      expect(Object.keys(claimed).sort(), "ATJ-2: the claimed object's keys").toEqual(CLAIM_KEYS);
      const fingerprint = await fingerprintOf(ad);
      const source = await adminClient().rpc("ad_translation_source", { p_listing: ad });
      expect(source.error, "ATJ-2: the source").toBeNull();
      const own = await adRow(ad);
      expect(claimed["listing"]).toBe(ad);
      expect(claimed["target"]).toBe(target);
      expect(claimed["fingerprint"]).toBe(fingerprint);
      expect(claimed["texts"], "ATJ-2: the texts are the source").toEqual(source.data);
      expect(objectOf(claimed["texts"])).toEqual({
        title: own.title,
        description: own.description,
        answers: {},
      });
      expect(Object.keys(objectOf(claimed["texts"]) ?? {}).sort()).toEqual(TEXT_KEYS);
      expect(claimed["previous"], "ATJ-2: no earlier translation").toBeNull();
      expect(claimed["source_language"], "ATJ-2: no verdict named a language").toBeNull();
      expect(Object.keys(objectOf(claimed["kit"]) ?? {}).sort(), "ATJ-2: the kit").toEqual(
        KIT_KEYS,
      );
      expect(
        objectOf(claimed["kit"])?.["terms"],
        "ATJ-2: the base language's terms stay out",
      ).toEqual([]);

      // The job holds the token and a lease of five minutes.
      const held = await jobOf(ad, target);
      expect(held).toMatchObject({ state: "claimed", tries: 0, claim_token: claimOf(claimed) });
      expect(
        Date.parse(String(held.lease_until)) - Date.parse(String(held.claimed_at)),
        "ATJ-2: the lease is five minutes",
      ).toBe(300_000);

      // A second claim inside the lease does not take the job again (it is first in line, so a claim
      // of one would be its own), and leaves its token and lease as they were.
      const again = await adminClient().rpc("ad_translation_claim", { p_limit: 1 });
      expect(again.error, "ATJ-2: a second claim").toBeNull();
      const objects = Array.isArray(again.data) ? again.data : [];
      expect(
        objects.some((object) => objectOf(object)?.["job"] === queued.id),
        "ATJ-2: a second claim took the job inside its lease",
      ).toBe(false);
      expect(await jobOf(ad, target)).toMatchObject({
        claim_token: claimOf(claimed),
        lease_until: held.lease_until,
      });

      // `translated` writes the row with the checked mark, the fingerprint and the hash of each field.
      const sources = {
        title: sha256Hex(String(own.title)),
        description: sha256Hex(String(own.description)),
      };
      const args = {
        job: queued.id,
        claim: claimOf(claimed),
        fingerprint,
        outcome: "translated",
        title: "scratch translated title",
        description: "scratch translated description",
        answers: {},
        sources,
      };
      expect(doorAnswer(await record(args), "ad_translation_record translated")).toEqual({
        ok: true,
      });
      expect(await translationOf(ad, target), "ATJ-2: the stored translation").toEqual({
        fingerprint,
        title: "scratch translated title",
        description: "scratch translated description",
        answers: {},
        sources,
        checked: true,
      });
      expect(await jobOf(ad, target), "ATJ-2: the job is done").toMatchObject({
        state: "done",
        last_failure: null,
        last_codes: null,
        ...NO_CLAIM,
      });
      expect((await record(args)).error?.message, "ATJ-2: a job is recorded once").toBe("staleJob");

      // An ad with an empty description: the claim hands it as it is, a record with no title is
      // refused and writes nothing, and a record with an empty description stores it empty.
      const bare = await liveAd(reap, seller, market, { description: "" });
      const bareJob = await jobOf(bare, target);
      const bareClaim = await claimOne(bareJob.id);
      expect(objectOf(bareClaim["texts"])?.["description"], "ATJ-2: an empty description").toBe("");
      const bareArgs = {
        job: bareJob.id,
        claim: claimOf(bareClaim),
        fingerprint: await fingerprintOf(bare),
        outcome: "translated",
        description: "",
        answers: {},
        sources: {},
      };
      const noTitle = await record(bareArgs);
      expect(noTitle.error?.message, "ATJ-2: a record with no title").toBe("badValue:texts");
      expect(await translationOf(bare, target), "ATJ-2: a refusal wrote a row").toBeNull();
      expect(await jobOf(bare, target), "ATJ-2: a refusal changed the job").toMatchObject({
        state: "claimed",
        claim_token: claimOf(bareClaim),
      });
      expect(
        doorAnswer(
          await record({ ...bareArgs, title: "scratch translated title" }),
          "ad_translation_record empty description",
        ),
      ).toEqual({ ok: true });
      expect(
        await translationOf(bare, target),
        "ATJ-2: the empty description is stored",
      ).toMatchObject({ title: "scratch translated title", description: "", checked: true });
      expect((await jobOf(bare, target)).state, "ATJ-2: the bare ad's job is done").toBe("done");
    });

    test("ATJ-3 a record after the ad's title changed refuses `stale`, closes the job and writes nothing; a wrong token refuses `staleJob` and leaves the job", async () => {
      serial();
      const market = await openPipelineMarket();
      markets.push(market);
      const target = await scratchTarget(languages);
      const seller = await scratchSeller(reap);
      const ad = await liveAd(reap, seller, market);
      const job = await jobOf(ad, target);
      const claimed = await claimOne(job.id);
      const fingerprint = await fingerprintOf(ad);
      const texts = {
        outcome: "translated",
        title: "scratch translated title",
        description: "scratch translated description",
        answers: {},
        sources: {},
      };

      // A wrong token: refused, the job and the table as they were.
      const standing = await jobOf(ad, target);
      expect(
        (await record({ job: job.id, claim: NIL, fingerprint, ...texts })).error?.message,
        "ATJ-3: a wrong token",
      ).toBe("staleJob");
      expect(await jobOf(ad, target), "ATJ-3: a wrong token changed the job").toEqual(standing);
      expect(await translationOf(ad, target)).toBeNull();

      // The title changes while the job is out: the old fingerprint is refused, the job closes `stale`.
      const edited = await adminClient()
        .from("listings")
        .update({ title: "scratch edited title" })
        .eq("id", ad);
      expect(edited.error, "ATJ-3: the edit").toBeNull();
      expect((await listingRow(ad)).status, "ATJ-3: the edited ad is still live").toBe("active");
      expect(await fingerprintOf(ad), "ATJ-3: the title moved the fingerprint").not.toBe(
        fingerprint,
      );
      expect(
        (await record({ job: job.id, claim: claimOf(claimed), fingerprint, ...texts })).error
          ?.message,
        "ATJ-3: a record of the old words",
      ).toBe("stale");
      expect(await jobOf(ad, target), "ATJ-3: the job closes stale").toMatchObject({
        state: "stale",
        ...NO_CLAIM,
      });
      expect(await translationOf(ad, target), "ATJ-3: the refusal wrote a row").toBeNull();
    });

    test("ATJ-4 three failed tries close the job `failed` with its last failure; `same` deletes the earlier translation", async () => {
      serial();
      const market = await openPipelineMarket();
      markets.push(market);
      const target = await scratchTarget(languages);
      const kept = await scratchTarget(languages);
      const seller = await scratchSeller(reap);
      const ad = await liveAd(reap, seller, market);
      const job = await jobOf(ad, target);
      const fingerprint = await fingerprintOf(ad);

      const tries = [
        { failure: "checks", codes: ["numbers", "added"] },
        { failure: "unusableAnswer", codes: undefined },
        { failure: "timeout", codes: undefined },
      ];
      for (const [index, attempt] of tries.entries()) {
        const claimed = await claimOne(job.id);
        const out = await jobOf(ad, target);
        const done = await record({
          job: job.id,
          claim: claimOf(claimed),
          fingerprint,
          outcome: "failed",
          failure: attempt.failure,
          ...(attempt.codes === undefined ? {} : { codes: attempt.codes }),
        });
        expect(doorAnswer(done, `ad_translation_record failed ${index + 1}`)).toEqual({ ok: true });
        const after = await jobOf(ad, target);
        const last = index === tries.length - 1;
        expect(after, `ATJ-4: after try ${index + 1}`).toMatchObject({
          state: last ? "failed" : "queued",
          tries: index + 1,
          last_failure: attempt.failure,
          last_codes: attempt.codes ?? null,
          ...NO_CLAIM,
        });
        if (!last) {
          // Queued again after two minutes a try, counted from the record (the claim's own clock).
          const wait = Date.parse(after.run_after) - Date.parse(String(out.claimed_at));
          expect(wait, `ATJ-4: the wait after try ${index + 1}`).toBeGreaterThanOrEqual(
            (index + 1) * 120_000,
          );
          expect(wait, `ATJ-4: the wait after try ${index + 1}`).toBeLessThan(
            (index + 1) * 120_000 + 60_000,
          );
        }
      }
      expect(await translationOf(ad, target), "ATJ-4: failed tries wrote a row").toBeNull();

      // `same`: the ad's earlier translation into the language (made from other words) is deleted.
      const earlier = {
        title: "scratch earlier title",
        description: "scratch earlier description",
        answers: {},
        sources: { title: sha256Hex("scratch earlier title") },
      };
      const planted = await adminClient()
        .from("listing_translations")
        .insert({
          listing_id: ad,
          language: kept,
          fingerprint: "e".repeat(64),
          checked: true,
          ...earlier,
        });
      expect(planted.error, "ATJ-4: the earlier translation").toBeNull();
      const keptJob = await jobOf(ad, kept);
      const claimed = await claimOne(keptJob.id);
      expect(claimed["previous"], "ATJ-4: the claim answers the earlier translation").toEqual(
        earlier,
      );
      expect(
        doorAnswer(
          await record({
            job: keptJob.id,
            claim: claimOf(claimed),
            fingerprint,
            outcome: "same",
          }),
          "ad_translation_record same",
        ),
      ).toEqual({ ok: true });
      expect(await translationOf(ad, kept), "ATJ-4: `same` deletes the row").toBeNull();
      expect(await jobOf(ad, kept), "ATJ-4: the job is closed same").toMatchObject({
        state: "same",
        ...NO_CLAIM,
      });
    });

    test("ATJ-5 the claim closes the job of an ad that left live `stale` and claims nothing", async () => {
      serial();
      const market = await openPipelineMarket();
      markets.push(market);
      const target = await scratchTarget(languages);
      const seller = await scratchSeller(reap);
      const ad = await liveAd(reap, seller, market);
      const job = await jobOf(ad, target);
      expect(job, "ATJ-5: the job waits").toMatchObject(WAITING);

      const removed = await adminClient()
        .from("listings")
        .update({ deleted_at: new Date().toISOString() })
        .eq("id", ad);
      expect(removed.error, "ATJ-5: the ad is removed").toBeNull();
      await dueFirst(job.id);
      const answer = await adminClient().rpc("ad_translation_claim", { p_limit: 1 });
      expect(answer.error, "ATJ-5: the claim").toBeNull();
      const objects = Array.isArray(answer.data) ? answer.data : [];
      expect(
        objects.some((object) => objectOf(object)?.["job"] === job.id),
        "ATJ-5: the claim took the job of an ad that left live",
      ).toBe(false);
      expect(await jobOf(ad, target), "ATJ-5: the job closes stale").toMatchObject({
        state: "stale",
        tries: 0,
        ...NO_CLAIM,
      });
      expect(await translationOf(ad, target), "ATJ-5: a row was written").toBeNull();
    });

    test("ATJ-8 a claim whose lease runs out is one try each time it is taken over, under a new token; the third takeover closes the job `failed` with the failure `lease`, hands it out no more and clears its claim", async () => {
      serial();
      const market = await openPipelineMarket();
      markets.push(market);
      const target = await scratchTarget(languages);
      const seller = await scratchSeller(reap);
      const ad = await liveAd(reap, seller, market);
      const job = await jobOf(ad, target);
      const fingerprint = await fingerprintOf(ad);

      /** What one claim of one handed out: the job's object (or none) and every job it named. */
      const claimOnce = async (what: string) => {
        const answer = await adminClient().rpc("ad_translation_claim", { p_limit: 1 });
        expect(answer.error, `ATJ-8: ${what}`).toBeNull();
        const objects = (Array.isArray(answer.data) ? answer.data : []).map(objectOf);
        return objects.find((object) => object?.["job"] === job.id) ?? null;
      };

      // A first claim of a queued job counts no try (ATJ-2's reading).
      const first = await claimOne(job.id);
      expect(await jobOf(ad, target), "ATJ-8: the first claim").toMatchObject({
        state: "claimed",
        tries: 0,
        claim_token: claimOf(first),
      });

      // Twice the lease runs out and the job is taken over: each is one try and a new token, and the
      // holder of the token before it is refused.
      let held = claimOf(first);
      for (const tries of [1, 2]) {
        await expireLease(job.id);
        const taken = await claimOnce(`takeover ${tries}`);
        if (taken === null)
          throw new Error(`[e2e:atj] takeover ${tries} handed the job out no more`);
        const token = claimOf(taken);
        expect(token, `ATJ-8: takeover ${tries} gives a new token`).not.toBe(held);
        expect(await jobOf(ad, target), `ATJ-8: after takeover ${tries}`).toMatchObject({
          state: "claimed",
          tries,
          claim_token: token,
        });
        const refused = await record({ job: job.id, claim: held, fingerprint, outcome: "same" });
        expect(refused.error?.message, `ATJ-8: the holder before takeover ${tries}`).toBe(
          "staleJob",
        );
        held = token;
      }

      // The third takeover closes the job and hands nothing out: tries 3, the failure `lease`, no claim.
      await expireLease(job.id);
      expect(
        await claimOnce("takeover 3"),
        "ATJ-8: the third takeover handed the job out",
      ).toBeNull();
      const closed = await jobOf(ad, target);
      expect(closed, "ATJ-8: the job is closed failed").toMatchObject({
        state: "failed",
        tries: 3,
        last_failure: "lease",
        last_codes: null,
        ...NO_CLAIM,
      });
      expect(await translationOf(ad, target), "ATJ-8: a closing wrote a row").toBeNull();
      const stale = await record({ job: job.id, claim: held, fingerprint, outcome: "same" });
      expect(stale.error?.message, "ATJ-8: the last holder after the closing").toBe("staleJob");

      // A closed job is not claimed again and is left as it was.
      expect(
        await claimOnce("a claim after the closing"),
        "ATJ-8: a closed job was handed out",
      ).toBeNull();
      expect(await jobOf(ad, target), "ATJ-8: a claim changed a closed job").toEqual(closed);
    });
  });

  test.describe("the doors are closed, and the exceptions door's rows", () => {
    const reap = screeningReap();
    const { markets, roles } = reap;

    test.afterEach(async () => {
      await reapScreening(reap);
    });

    /** The queue's two tables, closed to a caller that is not the service role. */
    const TABLES = ["ad_translation_jobs", "listing_translations"] as const;

    /** The two doors and the four helpers beneath them, each with arguments of its own shape. */
    const FUNCTIONS: ReadonlyArray<readonly [string, Record<string, unknown>]> = [
      ["ad_translation_claim", { p_limit: 1 }],
      [
        "ad_translation_record",
        { p_job: NIL, p_claim: NIL, p_fingerprint: "0".repeat(64), p_outcome: "same" },
      ],
      ["ad_translation_enqueue", { p_listing: NIL }],
      ["ad_translation_source", { p_listing: NIL }],
      ["ad_translation_fingerprint", { p_listing: NIL }],
      ["ad_translation_language", { p_listing: NIL }],
    ];

    async function refusedOn(caller: RestCaller, who: string) {
      for (const table of TABLES) {
        const read = await caller.rest(`${table}?select=*&limit=1`);
        expect(read.error, `ATJ-6: ${who} read ${table}`).toMatch(PERMISSION);
        const write = await caller.rest(table, {
          method: "POST",
          body: {},
          headers: { Prefer: "return=minimal" },
        });
        expect(write.error, `ATJ-6: ${who} wrote ${table}`).toMatch(PERMISSION);
        const change = await caller.rest(`${table}?created_at=lt.1900-01-01`, {
          method: "PATCH",
          body: { created_at: "1900-01-01T00:00:00Z" },
          headers: { Prefer: "return=minimal" },
        });
        expect(change.error, `ATJ-6: ${who} changed ${table}`).toMatch(PERMISSION);
        const removal = await caller.rest(`${table}?created_at=lt.1900-01-01`, {
          method: "DELETE",
          headers: { Prefer: "return=minimal" },
        });
        expect(removal.error, `ATJ-6: ${who} removed from ${table}`).toMatch(PERMISSION);
      }
      for (const [door, args] of FUNCTIONS) {
        const answer = await caller.rpc(door, args);
        expect(answer.error, `ATJ-6: ${who} called ${door}`).toMatch(PERMISSION);
        expect(answer.data, `ATJ-6: ${who} was answered by ${door}`).toBeNull();
      }
    }

    test("ATJ-6 anon and a signed-in member execute neither door nor their helpers and read, write, change and remove from neither table", async () => {
      const service = adminClient();
      // The service role's controls: both tables answer it, and the two doors answer their own typed
      // refusals, so the names and the shapes above are right and the refusals below are the grants'.
      for (const table of TABLES) {
        const control = await service.from(table).select("*").limit(1);
        expect(control.error, `ATJ-6: the service role reads ${table}`).toBeNull();
      }
      const limit = await service.rpc("ad_translation_claim", { p_limit: 0 });
      expect(limit.error?.message, "ATJ-6: the service role's claim").toBe("badValue:limit");
      const gone = await service.rpc("ad_translation_record", {
        p_job: NIL,
        p_claim: NIL,
        p_fingerprint: "0".repeat(64),
        p_outcome: "same",
      });
      expect(gone.error?.message, "ATJ-6: the service role's record").toBe("staleJob");

      await refusedOn(await asAnonymous(), "a visitor");
      await refusedOn(await asPerson(await leaseUser()), "a member");
    });

    /** The pages of a staff reader, read until the row of `id` is found: the person's list is global. */
    async function rowOf(
      staff: RestCaller,
      kind: "held" | "appeal",
      key: "listing_id" | "appeal_id",
      id: string,
    ): Promise<Record<string, unknown>> {
      const size = 50;
      for (let offset = 0; ; offset += size) {
        const page = await staff.rpc("admin_screening_exceptions", {
          p_kind: kind,
          p_limit: size,
          p_offset: offset,
        });
        if (page.error !== null)
          throw new Error(`[e2e:atj] admin_screening_exceptions ${kind} failed: ${page.error}`);
        const body = objectOf(page.data);
        const rows = Array.isArray(body?.["rows"]) ? body["rows"] : [];
        const hit = rows.map(objectOf).find((row) => row?.[key] === id);
        if (hit !== undefined && hit !== null) return hit;
        const total = body?.["total"];
        if (typeof total !== "number" || offset + size >= total)
          throw new Error(`[e2e:atj] the ${kind} row ${id} is not listed`);
      }
    }

    test("ATJ-7 the exceptions door answers every key of a held row and of an appeal row, the appeal row's `title` the ad's own", async () => {
      const market = await openPipelineMarket();
      markets.push(market);
      const fixable = await plantPolicyCode(market, "fixable");
      const seller = await scratchSeller(reap);
      const viewer = await scratchStaffer(roles, [["screening", "view"]]);

      const held = await heldAd(reap, seller, market);
      const heldTitle = (await titleOf(held)) ?? "";
      const heldRow = await rowOf(viewer.staff, "held", "listing_id", held);
      expect(Object.keys(heldRow).sort(), "ATJ-7: the held row's keys").toEqual([
        "codes",
        "country",
        "held_at",
        "listing_id",
        "severe",
        "title",
      ]);
      expect(heldRow).toMatchObject({
        listing_id: held,
        title: heldTitle,
        country: market.code,
      });
      expect(typeof heldRow["held_at"], "ATJ-7: held_at").toBe("string");
      expect(typeof heldRow["severe"], "ATJ-7: severe").toBe("boolean");
      expect(Array.isArray(heldRow["codes"]), "ATJ-7: the held row's codes").toBe(true);

      const waiting = await asked(reap, seller, market, [{ code: fixable, box: "title" }]);
      const appealTitle = (await titleOf(waiting.ad)) ?? "";
      const appealRow = await rowOf(viewer.staff, "appeal", "appeal_id", waiting.level2);
      expect(Object.keys(appealRow).sort(), "ATJ-7: the appeal row's keys").toEqual([
        "appeal_id",
        "asked_at",
        "codes",
        "country",
        "level",
        "listing_id",
        "sentence",
        "title",
      ]);
      expect(appealRow).toMatchObject({
        appeal_id: waiting.level2,
        listing_id: waiting.ad,
        title: appealTitle,
        level: 2,
        country: market.code,
        sentence: APPEAL_SENTENCE,
      });
      expect(typeof appealRow["asked_at"], "ATJ-7: asked_at").toBe("string");
      expect(Array.isArray(appealRow["codes"]), "ATJ-7: the appeal row's codes").toBe(true);
    });

    async function titleOf(listingId: string): Promise<string | null> {
      const { data, error } = await adminClient()
        .from("listings")
        .select("title")
        .eq("id", listingId)
        .single();
      if (error) throw new Error(`[e2e:atj] reading the ad's title failed: ${error.message}`);
      return typeof data.title === "string" ? data.title : null;
    }
  });
});
