import { describe, expect, it } from "vitest";
import { render } from "@/server/ai/template";
import { AI_TASKS, taskOf } from "@/server/ai/tasks";
import { parseClaim, type PolicyLine } from "./claim-shape";
import { appealMaterial, judgeMaterial } from "./judge-material";
import { APPEAL_MAX, RULES_MAX_ITEMS } from "./judge-fields";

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
  { code: "contact_in_text", refuses: "A way to reach the seller outside the site.", allows: "" },
  {
    code: "land_planted",
    refuses: "A sale of land without a title.",
    allows: "A sale of land with a title.",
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
    }));
    const drawn = render(taskOf("screening_second"), materialOf(long)).user;
    for (const line of long) expect(drawn, line.code).toContain(`${line.code}: `);
    // every task that carries these fields draws the same fields
    const judges = AI_TASKS.filter((task) => task.id.startsWith("screening_"));
    expect(judges.map((task) => task.id)).toEqual([
      "screening_first",
      "screening_second",
      "screening_appeal",
    ]);
    expect(judges[0]?.fields).toEqual(judges[1]?.fields);
    // the appeal's are the same fields and the seller's sentence last, under "Appeal" (SJA-6)
    expect(judges[2]?.fields).toEqual([
      ...(judges[1]?.fields ?? []),
      { key: "appeal", label: "Appeal", max: APPEAL_MAX },
    ]);
  });
});
