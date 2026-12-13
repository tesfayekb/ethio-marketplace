import { expect, test } from "./fixtures";
import { doorAnswer } from "./helpers/door-answer";
import {
  jobsOf,
  listingRow,
  plantPolicyCode,
  reapScreening,
  scratchMarket,
  scratchSeller,
  screeningReap,
  seedAd,
  verdictsOf,
  type ScreeningSeller,
} from "./helpers/screening-paths";
import { SCRATCH_PREFIXES } from "./helpers/scratch";
import {
  claimOne,
  homeIn,
  jobFirst,
  openPipelineMarket,
  pipelineMove,
  type PipelineMarket,
  type PlantedRead,
} from "./helpers/screening-moves";
import { photosOf, photosShownOf, plantPhoto } from "./helpers/screening-photos";
import { adminClient } from "./helpers/users";
import { asList, recordOf, claimBody } from "./helpers/screening-reads";

/**
 * STAGE 2 B6 (DEC-611) — THE PHOTOS THE UPLOAD CHECK DOUBTED, AND THE SECOND AI THAT LOOKS AT THEM
 * (SDP-9..SDP-12), split out of e2e/screening-pipeline.spec.ts (INC-1564): the claim names each one and its
 * card; the record door takes a `photos` code only at the second judge's pass and only for a doubted photo;
 * a live second-judge pass whose fit holds the photos word shows the doubted photos it did not name; the
 * shadow branch shows none. The doors are driven directly, as the harness does elsewhere, and no model is called.
 */

test.describe("SCREENING PIPELINE — the doubted photos (stage 2, B6)", () => {
  // One collector for the file's scratch rows (the shared screening helpers' own): the sellers whose
  // ads go, the markets with their switches, the roles, the places and the category branches.
  const reap = screeningReap();
  const { roles, markets } = reap;

  test.afterEach(async () => {
    await reapScreening(reap);
  });

  type Seller = ScreeningSeller;

  /** Each photo of the ad as `[order, still hidden, review]`, in display order. */
  async function photoStateOf(ad: string): Promise<Array<[number, boolean, string]>> {
    return (await photosOf(ad)).map((photo) => [photo.order, photo.unscreened, photo.review]);
  }

  /** An ad in `market` with five photos: two doubted (1, 2), one held (3), one with no review (4), one decided (5). */
  async function adWithPhotos(seller: Seller, market: PipelineMarket): Promise<string> {
    const ad = await seedAd(reap, seller, "screening");
    await homeIn(ad, market);
    await plantPhoto(ad, 1, "doubted");
    await plantPhoto(ad, 2, "doubted");
    await plantPhoto(ad, 3, "held");
    await plantPhoto(ad, 4, "bare");
    await plantPhoto(ad, 5, "decided");
    return ad;
  }

  /** Every photo as the upload check left it: hidden, the held and the doubted reviews open. */
  const UNTOUCHED: Array<[number, boolean, string]> = [
    [1, true, "open"],
    [2, true, "open"],
    [3, true, "open"],
    [4, true, "none"],
    [5, true, "allowed"],
  ];

  test("SDP-9 the claim's material says, for each photo, its order and whether the upload check doubts it, and gives a doubted photo's card (null when it has none) and no other photo's", async () => {
    const market = await scratchMarket();
    markets.push(market);
    const seller = await scratchSeller(reap);
    const ad = await seedAd(reap, seller, "screening");
    await homeIn(ad, market);
    const doubted = await plantPhoto(ad, 1, "doubted");
    await plantPhoto(ad, 2, "held");
    await plantPhoto(ad, 3, "bare");
    await plantPhoto(ad, 4, "decided");
    const noCard = await plantPhoto(ad, 5, "doubted", false);

    const claimed = await claimBody(await jobFirst(ad));
    const entry = recordOf(asList(claimed["jobs"])[0]);
    const photos = asList(recordOf(recordOf(entry["material"])["judge"])["photos"]).map(recordOf);
    expect(
      photos.map((photo) => [photo["order"], photo["doubted"]]),
      "SDP-9: each photo's order and doubted word",
    ).toEqual([
      [1, true],
      [2, false],
      [3, false],
      [4, false],
      [5, true],
    ]);
    expect(
      photos.map((photo) => photo["check"]),
      "SDP-9: the upload check's own word is kept",
    ).toEqual(["unsure", "held", null, "unsure", "unsure"]);
    expect(photos[0]?.["id"], "SDP-9: the photo's own id").toBe(doubted);
    expect(photos[4]?.["id"], "SDP-9: the photo's own id").toBe(noCard);
    expect(photos[0]?.["card"], "SDP-9: a doubted photo's card is its partition and key").toEqual({
      partition: "default",
      key: expect.stringContaining(SCRATCH_PREFIXES.dash),
    });
    expect(photos[4], "SDP-9: a doubted photo with no card says so").toHaveProperty("card", null);
    for (const photo of photos.slice(1, 4)) {
      expect(Object.keys(photo), "SDP-9: a photo not doubted carries no card").not.toContain(
        "card",
      );
    }
  });

  test("SDP-10 the record door takes a photos code only at the second judge's pass, and only one naming a doubted photo as `photo <order>`; every refusal writes nothing", async () => {
    const market = await scratchMarket();
    markets.push(market);
    const code = await plantPolicyCode(market, "fixable");
    const seller = await scratchSeller(reap);
    const ad = await adWithPhotos(seller, market);
    const jobId = await jobFirst(ad);
    const claimed = await claimOne(jobId);
    expect(claimed.stage, "SDP-10: a new job starts at the rules check").toBe("rules");

    const send = (pass: string, answer: Record<string, unknown>) =>
      adminClient().rpc("screening_record", {
        p_job: jobId,
        p_claim: claimed.claim,
        p_fingerprint: claimed.fingerprint,
        p_pass: pass,
        p_answer: { ...answer, rules_version: claimed.rulesVersion },
      });
    const names = (evidence: string) => ({ code, box: "photos", evidence });
    const standing = async () => ({
      jobs: await jobsOf(ad),
      verdicts: await verdictsOf(ad),
      photos: await photosOf(ad),
    });

    // the rules check and the first judge read no photo: a photos code is refused there, whichever photo it names
    let before = await standing();
    expect(
      (await send("rules", { codes: [names("photo 1")] })).error?.message,
      "SDP-10: a photos code at the rules check",
    ).toBe("badValue:evidence");
    expect(await standing(), "SDP-10: the rules check's refusal wrote something").toEqual(before);
    doorAnswer(await send("rules", { codes: [] }), "screening_record rules");

    before = await standing();
    expect(
      (await send("first", { codes: [names("photo 1")], risk: 1 })).error?.message,
      "SDP-10: a photos code at the first judge's pass",
    ).toBe("badValue:evidence");
    expect(await standing(), "SDP-10: the first judge's refusal wrote something").toEqual(before);
    doorAnswer(await send("first", { codes: [], risk: 1 }), "screening_record first");

    // the second judge's pass: a photo not doubted (held, no review, decided), one the ad has not, and a name that is not the label
    const fit = { category: "yes", photos: "yes" };
    before = await standing();
    for (const evidence of [
      "photo 3",
      "photo 4",
      "photo 5",
      "photo 9",
      "Photo 1",
      "photo  1",
      "1",
    ]) {
      expect(
        (await send("second", { codes: [names(evidence)], risk: 1, fit })).error?.message,
        `SDP-10: the second pass named "${evidence}"`,
      ).toBe("badValue:evidence");
    }
    // one photo doubted and one not in the same answer: the whole answer is refused
    expect(
      (await send("second", { codes: [names("photo 1"), names("photo 3")], risk: 1, fit })).error
        ?.message,
      "SDP-10: an answer naming a doubted photo and one that is not",
    ).toBe("badValue:evidence");
    expect(await standing(), "SDP-10: a refusal at the second pass wrote something").toEqual(
      before,
    );

    // a doubted photo, named by its label: taken, and the verdict holds the code and the photos word
    doorAnswer(
      await send("second", { codes: [names("photo 2")], risk: 1, fit }),
      "screening_record second",
    );
    const verdicts = await verdictsOf(ad);
    const second = verdicts.at(-1);
    expect(second?.pass).toBe("second");
    expect(second?.codes, "SDP-10: the verdict holds the photos code").toEqual([names("photo 2")]);
    const stored = await adminClient()
      .from("screening_verdicts")
      .select("fit")
      .eq("id", String(second?.id))
      .single();
    expect(stored.error).toBeNull();
    expect(stored.data?.fit, "SDP-10: the verdict holds the photos word").toEqual(fit);
    // recording a verdict shows no photo
    expect(await photoStateOf(ad)).toEqual(UNTOUCHED);
  });

  test("SDP-11 a live second-judge pass that holds the photos word shows each doubted photo it did not name, by the second AI, with one audit row; a refusal, a fit with no photos word and a verdict with none show nothing", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const code = await plantPolicyCode(market, "fixable");
    const seller = await scratchSeller(reap);
    const named = await adWithPhotos(seller, market);
    const unworded = await adWithPhotos(seller, market);
    const noFit = await adWithPhotos(seller, market);
    const refused = await adWithPhotos(seller, market);

    // the judge was given the photos (the word is in its fit) and named photo 1: photo 2 is shown, photo 1 stays hidden
    const moved = await pipelineMove(named, "pass", [], {
      fit: { category: "yes", photos: "yes" },
      codes: [{ code, box: "photos", evidence: "photo 1" }],
    });
    expect(moved.error).toBeNull();
    expect(moved.applied, "SDP-11: the live verdict applied").toBe(true);
    expect((await listingRow(named)).status).toBe("active");
    expect(await photoStateOf(named), "SDP-11: the passed doubted photo is shown").toEqual([
      [1, true, "open"],
      [2, false, "second_ai"],
      [3, true, "open"],
      [4, true, "none"],
      [5, true, "allowed"],
    ]);
    const shownPhoto = (await photosOf(named)).find((photo) => photo.order === 2);
    expect(shownPhoto?.decidedBy, "SDP-11: the second AI decided it, no person").toBeNull();
    const shown = await photosShownOf(named);
    expect(shown, "SDP-11: one audit row").toHaveLength(1);
    expect(shown[0]?.["photos"]).toEqual([shownPhoto?.id]);
    expect(shown[0]?.["verdict"]).toBe((await verdictsOf(named)).at(-1)?.id);

    // a fit that is the category alone (its judge was not given the photos), and a verdict with no fit at all, move the ad and show none
    const move = async (ad: string, read: PlantedRead) => {
      const answer = await pipelineMove(ad, "pass", [], read);
      expect(answer.error).toBeNull();
      expect(answer.applied, "SDP-11: the verdict applied").toBe(true);
      expect((await listingRow(ad)).status).toBe("active");
    };
    await move(unworded, { fit: { category: "yes" } });
    await move(noFit, {});
    for (const ad of [unworded, noFit]) {
      expect(
        await photoStateOf(ad),
        "SDP-11: a verdict with no photos word showed a photo",
      ).toEqual(UNTOUCHED);
      expect(await photosShownOf(ad)).toEqual([]);
    }

    // a refusal moves the ad to its edits and shows nothing
    const refusal = await pipelineMove(refused, "refuse");
    expect(refusal.error).toBeNull();
    expect(refusal.applied, "SDP-11: the refusal applied").toBe(true);
    expect((await listingRow(refused)).status).toBe("rejected");
    expect(await photoStateOf(refused), "SDP-11: a refusal showed a photo").toEqual(UNTOUCHED);
    expect(await photosShownOf(refused)).toEqual([]);
  });

  test("SDP-12 the shadow branch changes no photo: a market whose switch is off records the verdict and shows nothing", async () => {
    const market = await scratchMarket();
    markets.push(market);
    const seller = await scratchSeller(reap);
    const ad = await adWithPhotos(seller, market);

    const moved = await pipelineMove(ad, "pass", [], { fit: { category: "yes", photos: "yes" } });
    expect(moved.error).toBeNull();
    expect(moved.applied, "SDP-12: the apply moved an ad in shadow").toBe(false);
    expect(moved.reason).toBe("shadow");
    expect((await listingRow(ad)).status, "SDP-12: the ad left review").toBe("screening");
    expect(await photoStateOf(ad), "SDP-12: a photo was shown in shadow").toEqual(UNTOUCHED);
    expect(await photosShownOf(ad)).toEqual([]);
    expect((await verdictsOf(ad)).map((verdict) => verdict.decision)).toEqual(["pass"]);
  });
});
