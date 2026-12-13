import { test, expect } from "./fixtures";
import { adPageFixtures } from "./helpers/ad-page";
import {
  adRowOf,
  jobRows,
  liveAd,
  objectOf,
  plantTranslation,
  reapTargets,
  scratchTarget,
} from "./helpers/ad-translation";
import { asAnonymous, asPerson, type DoorCall } from "./helpers/door-callers";
import { laneSeeded } from "./helpers/lane-seed";
import { drawScratchLanguageCode, malformedLanguageCodes } from "./helpers/language-reap-plan";
import { openPipelineMarket } from "./helpers/screening-moves";
import {
  heldAd,
  reapScreening,
  scratchMarket,
  scratchSeller,
  scratchStaffer,
  screeningReap,
  seedAd,
} from "./helpers/screening-paths";
import { adminClient, leaseUser } from "./helpers/users";

/**
 * CURSOR STAGE 2 B9 (DEC-149, DEC-565; work pack Part 2) — THE AD PAGE'S READ ANSWERS A CHECKED
 * TRANSLATION (PLT-1 to PLT-4) AND THE STAFF COUNT OF TRANSLATION JOBS (PLT-5, PLT-6), ON SCRATCH ROWS.
 *
 * The feature `ad_translation` ships off and no test turns a real feature on (CF-E2E-AI-1), so the
 * translated answer is proven where it is made: the service-only helper `public_listing_translation`
 * called as the service role with its switch argument on (PLT-2, PLT-3) — the reading `public_listing`
 * makes of the feature is the one thing the helper's answer cannot show, and the door's answer shows it
 * on each kind of backend: with the switch off (every backend but a lane that carries the seed,
 * DEC-627) PLT-1 shows `translation: null` whatever the language asked, and with the lane seed's switch
 * on PLT-7 shows the checked translation through the door, the other half.
 *
 * PLT-1 to PLT-3, PLT-5 and PLT-7 make scratch target languages (public, so they join the list every
 * page reads) and run in the serial lane (`@global-state`); PLT-4 and PLT-6 write no shared table.
 */

const PERMISSION = /permission denied|row-level security/i;
const SERIAL =
  "INC-1136: a public scratch language joins the list every page reads, and the job tables hold every ad's rows";

/** What a checked translation of a scratch ad answers: `plantTranslation`'s words (design 2.4). */
const TRANSLATED_KEYS = ["answers", "description", "language", "title"];

const JOB_STATES = ["queued", "claimed", "done", "same", "stale", "failed"] as const;

type JobState = (typeof JOB_STATES)[number];

/** An answer's value as an object; another shape is a failure naming it. */
function narrow(value: unknown, what: string): Record<string, unknown> {
  const object = objectOf(value);
  if (object === null) throw new Error(`[e2e:plt] ${what} did not answer an object`);
  return object;
}

/** The object a door answered; a refusal or another shape is a failure naming it. */
function objectAnswer(call: DoorCall, what: string): Record<string, unknown> {
  if (call.error !== null) throw new Error(`[e2e:plt] ${what} was refused: ${call.error}`);
  return narrow(call.data, what);
}

/** The count a key of an answer holds, narrowed. */
function countOf(object: Record<string, unknown>, key: string): number {
  const count = object[key];
  if (typeof count !== "number") throw new Error(`[e2e:plt] the count ${key} is not a number`);
  return count;
}

test.describe("AD TRANSLATION READ AND COUNTS (stage 2, b9)", () => {
  test.describe("the read and its helper", { tag: "@global-state" }, () => {
    const reap = screeningReap();
    const { markets } = reap;
    const languages: string[] = [];
    const fixtures = adPageFixtures();

    // INC-1588: the scratch languages go even when the screening rows' removal throws.
    test.afterEach(async () => {
      try {
        await reapScreening(reap);
      } finally {
        await reapTargets(languages);
      }
    });

    function serial() {
      test.info().annotations.push({ type: "global-state", description: SERIAL });
    }

    /** What the service role gets from the helper for the ad's own row (the door passes its row). */
    async function helperAnswer(ad: string, language: string, on: boolean) {
      const answer = await adminClient().rpc("public_listing_translation", {
        p_row: await adRowOf(ad),
        p_language: language,
        p_on: on,
      });
      if (answer.error) throw new Error(`[e2e:plt] the helper failed: ${answer.error.message}`);
      return answer.data;
    }

    /** The reader's call of the page's one read, anonymous: the document it answers. */
    async function pageRead(publicId: string, what: string, language?: string) {
      const visitor = await asAnonymous();
      return objectAnswer(
        await visitor.rpc("public_listing", {
          p_public_id: publicId,
          ...(language === undefined ? {} : { p_language: language }),
        }),
        what,
      );
    }

    test("PLT-1 with the switch off (a backend without the lane seed), the ad page's read answers `translation: null` for a language with a checked current translation, and its other keys are what the read answers without a language", async () => {
      serial();
      // The premise is the switch off: a lane that carries the seed turns it on (DEC-627), and PLT-7 judges the door there.
      test.skip(
        await laneSeeded(),
        "PLT-1 premises the switch off; this backend carries the lane seed, PLT-7 holds the on half",
      );
      const market = await openPipelineMarket();
      markets.push(market);
      const target = await scratchTarget(languages);
      const seller = await scratchSeller(reap);
      const ad = await liveAd(reap, seller, market);
      await plantTranslation(ad, target);
      const publicId = await fixtures.publicIdOf(ad);

      // The premise: the feature is off (a precondition read, never a write).
      const feature = await adminClient()
        .from("ai_features")
        .select("feature, enabled")
        .eq("feature", "ad_translation");
      expect(feature.error, "PLT-1: the feature switch is readable").toBeNull();
      expect(
        (feature.data ?? []).map((row) => [row.feature, row.enabled]),
        "PLT-1: ad_translation ships off (the premise of this test)",
      ).toEqual([["ad_translation", false]]);

      const plain = await pageRead(publicId, "the read without a language");
      const asked = await pageRead(publicId, "the read with a language", target);
      expect(Object.keys(plain), "PLT-1: the key `translation` is always there").toContain(
        "translation",
      );
      expect(plain["translation"], "PLT-1: no language asked").toBeNull();
      expect(asked["translation"], "PLT-1: the switch is off").toBeNull();
      expect(asked, "PLT-1: a language asked changes nothing else").toEqual(plain);
      expect(asked["title"], "PLT-1: the ad's own words travel").toBe((await adRowOf(ad)).title);

      // Control: the same ad and language are eligible; only the switch argument says no.
      const control = narrow(await helperAnswer(ad, target, true), "the helper, on");
      expect(Object.keys(control).sort(), "PLT-1: the control answers a translation").toEqual(
        TRANSLATED_KEYS,
      );
    });

    test("PLT-2 the helper answers the checked current translation as `{ language, title, description, answers }` and nothing else, and its switch argument alone makes it NULL", async () => {
      serial();
      const market = await openPipelineMarket();
      markets.push(market);
      const target = await scratchTarget(languages);
      const seller = await scratchSeller(reap);
      const ad = await liveAd(reap, seller, market);
      await plantTranslation(ad, target);

      const answer = narrow(await helperAnswer(ad, target, true), "the helper");
      expect(Object.keys(answer).sort(), "PLT-2: the keys").toEqual(TRANSLATED_KEYS);
      expect(answer, "PLT-2: the words are the stored ones").toEqual({
        language: target,
        title: "scratch translated title",
        description: "scratch translated description",
        answers: {},
      });
      expect(await helperAnswer(ad, target, false), "PLT-2: the switch is off").toBeNull();
    });

    test("PLT-3 the helper answers NULL for a held ad, a sold ad, a translation of other words, an unchecked one, a language without the AI approval or not public, and a malformed code; the control answers", async () => {
      serial();
      // Several ads, each moved by the pipeline's own doors on a remote database.
      test.setTimeout(120_000);
      const market = await openPipelineMarket();
      markets.push(market);
      const target = await scratchTarget(languages);
      const bare = await scratchTarget(languages, "unapproved");
      const hidden = await scratchTarget(languages, "unpublished");
      const seller = await scratchSeller(reap);
      const ad = await liveAd(reap, seller, market);
      await plantTranslation(ad, target);

      expect(
        narrow(await helperAnswer(ad, target, true), "the control")["language"],
        "PLT-3: the control answers (every case below changes one condition of it)",
      ).toBe(target);

      // A held ad: the same translation, its ad out of public view.
      const held = await heldAd(reap, seller, market);
      await plantTranslation(held, target);
      expect(await helperAnswer(held, target, true), "PLT-3: a held ad").toBeNull();

      // A sold ad: not live for a buyer any more (the helper reads the ad's own status).
      const when = new Date(Date.now() - 86_400_000).toISOString();
      const sold = await seedAd(reap, seller, "sold", {
        sold_at: new Date().toISOString(),
        published_at: when,
        published_first_at: when,
        expires_at: new Date(Date.now() + 10 * 86_400_000).toISOString(),
      });
      await plantTranslation(sold, target);
      expect(await helperAnswer(sold, target, true), "PLT-3: a sold ad").toBeNull();

      // A translation of other words: the ad's title changed after it was made.
      const edited = await adminClient()
        .from("listings")
        .update({ title: "E2E edited after the translation" })
        .eq("id", ad)
        .select("id");
      expect(edited.error, "PLT-3: the title edit").toBeNull();
      expect(edited.data?.length, "PLT-3: the title edit changed the ad").toBe(1);
      expect(await helperAnswer(ad, target, true), "PLT-3: a stale fingerprint").toBeNull();

      // An unchecked translation, and one of a language without the AI approval, and one not public.
      const unchecked = await liveAd(reap, seller, market);
      await plantTranslation(unchecked, target, { checked: false });
      expect(await helperAnswer(unchecked, target, true), "PLT-3: unchecked").toBeNull();

      const other = await liveAd(reap, seller, market);
      await plantTranslation(other, bare);
      await plantTranslation(other, hidden);
      expect(await helperAnswer(other, bare, true), "PLT-3: no AI approval").toBeNull();
      expect(await helperAnswer(other, hidden, true), "PLT-3: a language not public").toBeNull();

      // A malformed code reads as none, never an error (the same shape as the reader's own check).
      await plantTranslation(other, target);
      expect(
        narrow(await helperAnswer(other, target, true), "the control")["language"],
        "PLT-3: the control of the malformed codes",
      ).toBe(target);
      for (const code of malformedLanguageCodes()) {
        expect(await helperAnswer(other, code, true), `PLT-3: the code "${code}"`).toBeNull();
      }
    });

    test("PLT-5 a holder of screening:view in a market reads the counts of that market's jobs by state and the failed ones by language, key by key, and a holder of another market reads none", async () => {
      serial();
      const market = await openPipelineMarket();
      markets.push(market);
      const elsewhere = await scratchMarket();
      markets.push(elsewhere);
      const one = await scratchTarget(languages);
      const two = await scratchTarget(languages);
      const three = await scratchTarget(languages);
      const seller = await scratchSeller(reap);
      const first = await liveAd(reap, seller, market);
      const second = await liveAd(reap, seller, market);

      // Jobs in every state, set as the doors leave them (a closed job holds no claim).
      const stamp = new Date().toISOString();
      const later = new Date(Date.now() + 300_000).toISOString();
      const set = async (ad: string, language: string, fields: Record<string, unknown>) => {
        const updated = await adminClient()
          .from("ad_translation_jobs")
          .update(fields)
          .eq("listing_id", ad)
          .eq("language", language)
          .select("id");
        expect(updated.error, `PLT-5: setting the job of ${language}`).toBeNull();
        expect(updated.data?.length, `PLT-5: the job of ${language} exists`).toBe(1);
      };
      await set(first, one, { state: "done" });
      await set(first, two, { state: "failed", tries: 3, last_failure: "timeout" });
      await set(first, three, { state: "same" });
      await set(second, one, { state: "failed", tries: 3, last_failure: "lease" });
      await set(second, two, { state: "stale" });
      await set(second, three, {
        state: "claimed",
        claim_token: crypto.randomUUID(),
        claimed_at: stamp,
        lease_until: later,
      });

      // What the tables hold for the market's two ads, read as the service role (every language).
      const rows = [...(await jobRows(first)), ...(await jobRows(second))];
      const states: Record<JobState, number> = {
        queued: 0,
        claimed: 0,
        done: 0,
        same: 0,
        stale: 0,
        failed: 0,
      };
      const failedBy = new Map<string, number>();
      for (const row of rows) {
        const state = JOB_STATES.find((known) => known === row.state);
        if (state === undefined) throw new Error(`[e2e:plt] a job in the state ${row.state}`);
        states[state] += 1;
        if (state === "failed") failedBy.set(row.language, (failedBy.get(row.language) ?? 0) + 1);
      }
      expect(states.claimed, "PLT-5: the set claimed job is counted in the data").toBe(1);
      expect(states.failed, "PLT-5: two failed jobs").toBe(2);

      // The holder, scoped to the market.
      const viewer = await scratchStaffer(reap.roles, [["screening", "view"]]);
      const scoped = await adminClient()
        .from("user_roles")
        .update({ scope_type: "country", scope_country: market.code })
        .eq("user_id", viewer.id)
        .in("role_id", reap.roles)
        .select("user_id");
      expect(scoped.error, "PLT-5: scoping the holder").toBeNull();
      expect(scoped.data?.length, "PLT-5: the holder's scratch role is scoped, no other").toBe(1);

      const answer = objectAnswer(
        await viewer.staff.rpc("admin_ad_translation_jobs"),
        "the staff count",
      );
      expect(Object.keys(answer).sort(), "PLT-5: the keys").toEqual([
        "by_state",
        "failed_by_language",
      ]);
      const byState = narrow(answer["by_state"], "by_state");
      expect(Object.keys(byState).sort(), "PLT-5: every state has its count").toEqual(
        [...JOB_STATES].sort(),
      );
      for (const state of JOB_STATES) {
        expect(countOf(byState, state), `PLT-5: the count of ${state}`).toBe(states[state]);
      }
      expect(answer["failed_by_language"], "PLT-5: the failed ones by language").toEqual(
        Object.fromEntries(failedBy),
      );
      const text = JSON.stringify(answer);
      for (const secret of [first, second, seller.id]) {
        expect(text, "PLT-5: no ad or person is named").not.toContain(secret);
      }

      // A holder of another market sees none of these jobs (its own market has none): zeros.
      const outsider = await scratchStaffer(reap.roles, [["screening", "view"]]);
      const moved = await adminClient()
        .from("user_roles")
        .update({ scope_type: "country", scope_country: elsewhere.code })
        .eq("user_id", outsider.id)
        .in("role_id", reap.roles)
        .select("user_id");
      expect(moved.error, "PLT-5: scoping the outsider").toBeNull();
      expect(moved.data?.length, "PLT-5: the outsider's scratch role is scoped, no other").toBe(1);
      const none = objectAnswer(
        await outsider.staff.rpc("admin_ad_translation_jobs"),
        "the other market's count",
      );
      const zeros = narrow(none["by_state"], "by_state of the other market");
      for (const state of JOB_STATES) {
        expect(countOf(zeros, state), `PLT-5: the other market's ${state}`).toBe(0);
      }
      expect(none["failed_by_language"], "PLT-5: the other market's failed ones").toEqual({});
    });

    test("PLT-7 with the lane seed's switch on, the ad page's read answers the checked current translation through its door, and a language with none still answers null", async () => {
      serial();
      test.skip(
        !(await laneSeeded()),
        "PLT-7 needs the lane seed (DEC-627): it runs on CI's temporary backends, never on ethio-staging",
      );
      const market = await openPipelineMarket();
      markets.push(market);
      const target = await scratchTarget(languages);
      const without = await scratchTarget(languages);
      const seller = await scratchSeller(reap);
      const ad = await liveAd(reap, seller, market);
      await plantTranslation(ad, target);
      const publicId = await fixtures.publicIdOf(ad);

      // The premise: the feature is on (a precondition read, never a write).
      const feature = await adminClient()
        .from("ai_features")
        .select("feature, enabled")
        .eq("feature", "ad_translation");
      expect(feature.error, "PLT-7: the feature switch is readable").toBeNull();
      expect(
        (feature.data ?? []).map((row) => [row.feature, row.enabled]),
        "PLT-7: ad_translation is on (the lane seed's, the premise of this test)",
      ).toEqual([["ad_translation", true]]);

      const plain = await pageRead(publicId, "the read without a language");
      const asked = await pageRead(publicId, "the read with a language", target);
      const lacking = await pageRead(publicId, "the read with a language that has none", without);
      expect(plain["translation"], "PLT-7: no language asked").toBeNull();
      expect(
        asked["translation"],
        "PLT-7: the checked translation, as the helper answers it",
      ).toEqual({
        language: target,
        title: "scratch translated title",
        description: "scratch translated description",
        answers: {},
      });
      expect(lacking["translation"], "PLT-7: a language with no translation").toBeNull();
      expect(
        { ...asked, translation: null },
        "PLT-7: a language asked changes nothing but the translation",
      ).toEqual(plain);
      expect(asked["title"], "PLT-7: the ad's own words travel").toBe((await adRowOf(ad)).title);
    });
  });

  test.describe("the helper's grants and the staff door's gate", () => {
    const reap = screeningReap();

    test.afterEach(async () => {
      await reapScreening(reap);
    });

    test("PLT-4 a visitor and a signed-in member cannot execute the translation helper; the service role can", async () => {
      const seller = await scratchSeller(reap);
      const ad = await seedAd(reap, seller, "active");
      // The switch argument is off, so the language is never read: any code of the right shape serves.
      const args = {
        p_row: await adRowOf(ad),
        p_language: drawScratchLanguageCode(),
        p_on: false,
      };

      // Control: the service role's call is answered (its switch argument is off, so the answer is NULL).
      const control = await adminClient().rpc("public_listing_translation", args);
      expect(control.error, "PLT-4: the service role's call").toBeNull();
      expect(control.data, "PLT-4: the service role's answer").toBeNull();

      const visitor = await (await asAnonymous()).rpc("public_listing_translation", args);
      expect(visitor.error ?? "", "PLT-4: a visitor").toMatch(PERMISSION);

      const member = await asPerson(await leaseUser());
      const refused = await member.rpc("public_listing_translation", args);
      expect(refused.error ?? "", "PLT-4: a member").toMatch(PERMISSION);
    });

    test("PLT-6 a signed-in member without a screening permission is refused `permissionDenied` by the staff count and a visitor cannot execute it", async () => {
      // The control is the holder's read in the other test of this file, which answers the counts.
      const member = await asPerson(await leaseUser());
      const refused = await member.rpc("admin_ad_translation_jobs");
      expect(refused.error, "PLT-6: a member without the permission").toBe("permissionDenied");
      expect(refused.data, "PLT-6: nothing is answered with the refusal").toBeNull();

      const visitor = await (await asAnonymous()).rpc("admin_ad_translation_jobs");
      expect(visitor.error ?? "", "PLT-6: a visitor").toMatch(PERMISSION);
    });
  });
});
