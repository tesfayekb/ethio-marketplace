import { describe, expect, it } from "vitest";
import { render } from "@/server/ai/template";
import { AI_TASKS, taskOf } from "@/server/ai/tasks";
import { parseClaim, parseJudge, type JudgePart, type PolicyLine } from "./claim-shape";
import { appealMaterial, doubtedLabels, judgeMaterial, ruleLine } from "./judge-material";
import {
  APPEAL_MAX,
  NAMES_MAX,
  PHOTOS_MAX,
  RULES_MAX_ITEMS,
  RULE_MAX,
  photoLabel,
} from "./judge-fields";

/**
 * Cursor stage 2, pull request B, part 2 — what a judge is given: the never-given test (SJC-8) and the
 * rendered text (SJT-2).
 */

const PHONE = "+251 91 123 4567";
const EMAIL = "seller.name@example.org";
const HOST = "shop.example.org";
const HANDLE = "@fake_handle";
const STREET = "14 Fakeville Road";
const DIRECTIONS = "behind the planted market";
const VIDEO = "https://video.example.net/watch?v=planted";
const PHOTO_ID = "5b0a1c7e-0000-4000-8000-00000000abcd";
const PHOTO_LABEL = "planted-label-zz";
/** Scratch words of the forcing list: Latin letters, and Ethiopic syllables built from code points. */
const PLANTED_WORD = "brindlemoss";
const PLANTED_ETHIOPIC = String.fromCodePoint(0x1228, 0x1230, 0x1238, 0x1240);
const APPEAL_SENTENCE = "Please read the ad again, it is fine.";

const POLICY: PolicyLine[] = [
  {
    code: "contact_in_text",
    refuses: "A way to reach the seller outside the site.",
    allows: "",
    names: "",
  },
  {
    code: "land_planted",
    refuses: "A sale of land without a title.",
    allows: "A sale of land with a title.",
    names: "",
  },
];

/** The claim's answer for one job, as the door builds it: the full material at the rules stage. */
const CLAIM = {
  ok: true,
  jobs: [
    {
      job: "00000000-0000-4000-8000-000000000001",
      kind: "listing",
      item: "00000000-0000-4000-8000-000000000002",
      claim: "00000000-0000-4000-8000-000000000003",
      stage: "first",
      fingerprint: "f".repeat(64),
      rules_version: "c1.f1.s1.abcd1234+0123456789ab",
      material: {
        judge: {
          category: ["Home", "Sofas"],
          answers: { colour: "red", note: `call ${PHONE} or write ${EMAIL}`, size: 3 },
          title: `Red sofa ${HANDLE}`,
          description: `Three seats. Visit https://${HOST}/x, phone ${PHONE}, mail ${EMAIL}.`,
          video: VIDEO,
          price: {
            mode: "fixed",
            amount: 120,
            currency: "USD",
            period: null,
            unit: "item",
            unit_text: `per piece, ask ${EMAIL}`,
          },
          place: { name: "Springfield", country: "XZ" },
          photos: [{ id: PHOTO_ID, order: 1, check: PHOTO_LABEL }],
        },
        rules_only: { street: STREET, directions: DIRECTIONS },
      },
    },
  ],
  policies: {},
  // the claim's forcing word list: scratch words held by no part of the ad (SJC-14)
  words: { "c1.f1.s1.abcd1234+0123456789ab": [PLANTED_WORD, PLANTED_ETHIOPIC] },
};

function materialOf(policy: readonly PolicyLine[] = POLICY) {
  const claim = parseClaim(CLAIM);
  const judge = claim?.jobs[0]?.judge ?? null;
  if (judge === null) throw new Error("the planted claim did not parse");
  return judgeMaterial(judge, policy);
}

describe("what a judge is given", () => {
  it("SJC-8 the text built for a judge from a fixture holding a phone-like string, an e-mail address, a link, a handle, a street line, a video link and a photo id contains none of them", () => {
    for (const id of ["screening_first", "screening_second"] as const) {
      const text = JSON.stringify(materialOf()) + render(taskOf(id), materialOf()).user;
      for (const given of [
        PHONE,
        PHONE.replace(/\s/g, ""),
        "4567",
        EMAIL,
        "seller.name",
        HOST,
        "https://",
        HANDLE,
        "fake_handle",
        STREET,
        "Fakeville",
        DIRECTIONS,
        "planted market",
        VIDEO,
        "video.example.net",
        PHOTO_ID,
        "abcd",
        PHOTO_LABEL,
      ]) {
        expect(text, `${id} was given ${given}`).not.toContain(given);
      }
      // the marks stand where each one was
      for (const mark of ["[phone]", "[email]", "[link]", "[handle]"]) expect(text).toContain(mark);
      // the keys of the material are the six fields and the rulebook, nothing else
      expect(Object.keys(materialOf()).sort()).toEqual(
        ["answers", "category", "city", "description", "price", "rules", "title"].sort(),
      );
    }
  });

  it("SJC-14 a word of the claim's list never reaches the judge's material or the appeal's, nor the text rendered from either, though the claim carries it", () => {
    const claim = parseClaim(CLAIM);
    const version = "c1.f1.s1.abcd1234+0123456789ab";
    // the claim does carry the list, by rules version, for the rules check alone
    expect(claim?.words.get(version)).toEqual([PLANTED_WORD, PLANTED_ETHIOPIC]);
    const judge = claim?.jobs[0]?.judge ?? null;
    if (judge === null) throw new Error("the planted claim did not parse");
    const built = [judgeMaterial(judge, POLICY), appealMaterial(judge, POLICY, APPEAL_SENTENCE)];
    for (const material of built) {
      for (const id of ["screening_first", "screening_second", "screening_appeal"] as const) {
        const text = JSON.stringify(material) + render(taskOf(id), material).user;
        for (const word of [PLANTED_WORD, PLANTED_ETHIOPIC]) {
          expect(text, `${id} was given a word of the list`).not.toContain(word);
        }
      }
    }
  });

  it("SJT-2 the rendered text holds the rulebook and the cleaned, masked ad under the labels the instructions name, and a longer list than the template's default limit is not cut", () => {
    const text = render(taskOf("screening_first"), materialOf()).user;
    const labels = ["RULES:", "Category:", "Title:", "Description:", "Answers:", "Price:", "City:"];
    let at = -1;
    for (const label of labels) {
      const found = text.indexOf(`${label}`);
      expect(found, `${label} is drawn`).toBeGreaterThan(at);
      at = found;
    }
    expect(text).toContain('- "contact_in_text: A way to reach the seller outside the site."');
    expect(text).toContain(
      '- "land_planted: A sale of land without a title. Allowed: A sale of land with a title."',
    );
    expect(text).toContain('Category: "Home > Sofas"');
    expect(text).toContain("Springfield (XZ)");
    expect(text).toContain("120 USD");
    // a list longer than the template's default limit of twenty items finds every code
    const long: PolicyLine[] = Array.from({ length: RULES_MAX_ITEMS }, (_, index) => ({
      code: `planted_code_${String(index).padStart(2, "0")}`,
      refuses: `Refuses thing number ${index}.`,
      allows: index % 2 === 0 ? `Allows thing number ${index}.` : "",
      names: "",
    }));
    const drawn = render(taskOf("screening_second"), materialOf(long)).user;
    for (const line of long) expect(drawn, line.code).toContain(`${line.code}: `);
    // every task that carries these fields draws the same fields
    const judges = AI_TASKS.filter((task) => task.id.startsWith("screening_"));
    expect(judges.map((task) => task.id)).toEqual([
      "screening_first",
      "screening_second",
      "screening_message_first",
      "screening_message_second",
      "screening_test_first",
      "screening_test_second",
      "screening_appeal",
      "screening_report",
    ]);
    // the two judges and their test twins (Stage 2 B7) carry the same fields
    const [first, second, messageFirst, messageSecond, testFirst, testSecond, appeal] = judges;
    expect(first?.fields).toEqual(second?.fields);
    expect(testFirst?.fields).toBe(first?.fields);
    // and the two judges of a message (cursor-stage3-b2), under their own instruction
    expect(messageFirst?.fields).toBe(first?.fields);
    expect(messageSecond?.fields).toBe(second?.fields);
    expect(testSecond?.fields).toBe(second?.fields);
    // the appeal's are the same fields and the seller's sentence last, under "Appeal" (SJA-6)
    expect(appeal?.fields).toEqual([
      ...(second?.fields ?? []),
      { key: "appeal", label: "Appeal", max: APPEAL_MAX },
    ]);
  });
});

/**
 * Stage 2 B6 (DEC-611) — what the claim says of a photo and what a call made with doubted photos is
 * given: the labels of the images, and nothing else of them.
 */
const CARD = { partition: "xz-media", key: "xz-media/u/l/p1/card.webp" };

/** A photo as the material builds it (supabase/migrations/20261209174100_…): a doubted one carries its card. */
function photoOf(order: number, over: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: `5b0a1c7e-0000-4000-8000-0000000000${String(order).padStart(2, "0")}`,
    order,
    check: "unsure",
    doubted: true,
    card: CARD,
    ...over,
  };
}

/** A claim's `judge` part with the photos given, narrowed as the worker narrows it. */
function judgeWith(photos: unknown): JudgePart | null {
  return parseJudge({
    category: ["Home"],
    title: "Sofa",
    description: "Three seats.",
    answers: {},
    price: {},
    place: null,
    photos,
  });
}

function judgeOrThrow(photos: unknown): JudgePart {
  const judge = judgeWith(photos);
  if (judge === null) throw new Error("the planted judge part did not parse");
  return judge;
}

describe("a doubted photo in the claim (DEC-611)", () => {
  it("SDM-6 a rule's line carries its market's names only where they are asked for, whole at their limits; a claim without the key reads as none (INC-1959 c)", () => {
    const line: PolicyLine = { code: "scratch", refuses: "R.", allows: "A.", names: "n1, n2" };
    expect(ruleLine(line)).toBe("scratch: R. Allowed: A.");
    expect(ruleLine(line, true)).toBe("scratch: R. Allowed: A. Also called: n1, n2");
    expect(ruleLine({ ...line, allows: "", names: "" }, true)).toBe("scratch: R.");
    // the longest line the doors accept is never cut
    const longest = ruleLine(
      {
        code: "c".repeat(41),
        refuses: "r".repeat(600),
        allows: "a".repeat(600),
        names: ["n", "m"].map((letter) => letter.repeat(NAMES_MAX)).join(", "),
      },
      true,
    );
    expect(longest.length).toBeLessThanOrEqual(RULE_MAX);
    const claim = (entry: Record<string, unknown>) =>
      parseClaim({ ok: true, jobs: [], policies: { v: [entry] }, words: { v: [] } })?.policies.get(
        "v",
      );
    expect(claim({ code: "scratch", refuses: "R.", allows: "" })?.[0]?.names).toBe("");
    expect(claim({ code: "scratch", refuses: "R.", allows: "", names: "n1" })?.[0]?.names).toBe(
      "n1",
    );
  });

  it("SDM-1 the claim's photos keep each photo's order, its doubted word and its card; a photo that is not doubted has none", () => {
    const judge = judgeOrThrow([
      photoOf(1),
      photoOf(2, { check: "held", doubted: false, card: undefined }),
      photoOf(3, { check: null, doubted: false, card: undefined }),
      // a claim from before the doubted word: not doubted, no card
      { id: "x", order: 4, check: "unsure" },
    ]);
    expect(judge.photos).toEqual([
      { check: "unsure", order: 1, doubted: true, card: CARD },
      { check: "held", order: 2, doubted: false, card: null },
      { check: null, order: 3, doubted: false, card: null },
      { check: "unsure", order: 4, doubted: false, card: null },
    ]);
    // a card the claim names badly is no card, and an order that is no place in the ad is none
    const badly = judgeOrThrow([
      photoOf(1, { card: null }),
      photoOf(2, { card: { partition: "xz-media" } }),
      photoOf(3, { card: { partition: "xz-media", key: 7 } }),
      photoOf(4, { card: { partition: "", key: "k" } }),
      photoOf(5, { order: "5" }),
      photoOf(6, { order: -1 }),
      photoOf(7, { order: 1.5 }),
    ]);
    expect(badly.photos.map((photo) => photo.card)).toEqual([
      null,
      null,
      null,
      null,
      CARD,
      CARD,
      CARD,
    ]);
    expect(badly.photos.map((photo) => photo.order)).toEqual([1, 2, 3, 4, null, null, null]);
  });

  it("SDM-2 a photo entry out of shape, or photos that are no list, make the judge part unreadable — never a shorter list", () => {
    for (const photos of [
      "photos",
      null,
      { 0: photoOf(1) },
      [null],
      [photoOf(1), 7],
      [photoOf(1), "photo 2"],
      [photoOf(1, { doubted: "true" })],
      [photoOf(1, { doubted: 1 })],
    ]) {
      expect(judgeWith(photos), JSON.stringify(photos)).toBeNull();
    }
    // an unreadable judge part is a job with none: a failed try for the worker, never a call
    const claim = parseClaim({
      ...CLAIM,
      jobs: [
        {
          ...CLAIM.jobs[0],
          material: { judge: { title: "t", photos: [null] } },
        },
      ],
    });
    expect(claim?.jobs[0]?.judge).toBeNull();
    // no key at all is no photo; an empty list is no photo
    expect(parseJudge({ title: "t" })?.photos).toEqual([]);
    expect(judgeOrThrow([]).photos).toEqual([]);
  });

  it("SDM-3 the labels of a call are the doubted photos', in the claim's order; a photo that cannot be named or read, a label twice and one photo over the cap are each no call", () => {
    expect(
      doubtedLabels(
        judgeOrThrow([
          photoOf(1),
          photoOf(2, { check: "held", doubted: false, card: undefined }),
          photoOf(4),
        ]),
      ),
    ).toEqual(["photo 1", "photo 4"]);
    expect(doubtedLabels(judgeOrThrow([]))).toEqual([]);
    expect(doubtedLabels(judgeOrThrow([photoOf(1, { doubted: false, card: undefined })]))).toEqual(
      [],
    );
    // a doubted photo with no card, or with no place in the ad, is a call that cannot be made
    expect(doubtedLabels(judgeOrThrow([photoOf(1), photoOf(2, { card: null })]))).toBeNull();
    expect(doubtedLabels(judgeOrThrow([photoOf(1, { order: null })]))).toBeNull();
    // two doubted photos under one label are ambiguous to the judge
    expect(doubtedLabels(judgeOrThrow([photoOf(2), photoOf(2)]))).toBeNull();
    // the cap: PHOTOS_MAX photos are a call, one more is none
    const many = (count: number) => Array.from({ length: count }, (_, at) => photoOf(at + 1));
    expect(doubtedLabels(judgeOrThrow(many(PHOTOS_MAX)))).toHaveLength(PHOTOS_MAX);
    expect(doubtedLabels(judgeOrThrow(many(PHOTOS_MAX + 1)))).toBeNull();
    expect(photoLabel(7)).toBe("photo 7");
  });

  it("SDM-4 a call with doubted photos is given their labels beside the text and nothing else of them; the first judge's material has no photos key", () => {
    const judge = judgeOrThrow([photoOf(1), photoOf(3)]);
    const labels = doubtedLabels(judge) ?? [];
    expect(labels).toEqual(["photo 1", "photo 3"]);
    const first = judgeMaterial(judge, POLICY);
    expect(Object.keys(first)).not.toContain("photos");
    const second = judgeMaterial(judge, POLICY, labels);
    expect(second["photos"]).toEqual(["photo 1", "photo 3"]);
    expect(Object.keys(second).sort()).toEqual(
      ["answers", "category", "city", "description", "photos", "price", "rules", "title"].sort(),
    );
    const appeal = appealMaterial(judge, POLICY, APPEAL_SENTENCE, labels);
    expect(appeal["photos"]).toEqual(["photo 1", "photo 3"]);
    expect(Object.keys(appeal).sort()).toEqual(
      [
        "answers",
        "appeal",
        "category",
        "city",
        "description",
        "photos",
        "price",
        "rules",
        "title",
      ].sort(),
    );
    // neither the photo's id, the upload check's label nor the card's place reaches the material
    const text = JSON.stringify([second, appeal]);
    for (const given of [
      String(photoOf(1)["id"]),
      String(photoOf(3)["id"]),
      "unsure",
      CARD.partition,
      CARD.key,
      "card.webp",
    ]) {
      expect(text, `the material was given ${given}`).not.toContain(given);
    }
  });

  it("SDM-5 the rendered text draws PHOTOS after the ad's fields, each label quoted, for the second judge and the appeal; a call without photos draws no PHOTOS", () => {
    const judge = judgeOrThrow([photoOf(1), photoOf(3)]);
    const labels = doubtedLabels(judge) ?? [];
    for (const id of ["screening_second", "screening_appeal"] as const) {
      const material =
        id === "screening_appeal"
          ? appealMaterial(judge, POLICY, APPEAL_SENTENCE, labels)
          : judgeMaterial(judge, POLICY, labels);
      const text = render(taskOf(id), material).user;
      expect(text, id).toContain('PHOTOS:\n- "photo 1"\n- "photo 3"');
      expect(text.indexOf("PHOTOS:"), id).toBeGreaterThan(text.indexOf("City:"));
      // the seller's sentence stays last, under Appeal
      if (id === "screening_appeal")
        expect(text.indexOf("Appeal")).toBeGreaterThan(text.indexOf("PHOTOS:"));
    }
    // no photos in the material: nothing of the field is drawn, the first judge's text included
    for (const id of ["screening_first", "screening_second", "screening_appeal"] as const) {
      expect(render(taskOf(id), judgeMaterial(judge, POLICY)).user, id).not.toContain("PHOTOS");
    }
  });
});
