import { z } from "zod";
import { cleanUntrusted } from "@/lib/untrusted-text";
import {
  ANSWER_MAX,
  ANSWERS_MAX_ITEMS,
  CATEGORY_MAX,
  CITY_MAX,
  DESCRIPTION_MAX,
  JUDGE_BOXES,
  PHOTO_LABEL_MAX,
  PHOTOS_MAX,
  PRICE_MAX,
  RULE_MAX,
  RULES_MAX_ITEMS,
  TITLE_MAX,
  type JudgeBox,
} from "./judge-fields";

/**
 * Cursor stage 2, pull request B, part 2 (Part E) — A JUDGE'S ANSWER: its fixed shape, the check made
 * before it is a verdict, and the stand-in that answers in the browser harness.
 *
 * THE SHAPE (strict; the registry builds the provider's response shape from it): `codes` (at most
 * eight, each a code, a box and evidence of 1 to 120 characters), `risk` (0 to 1), `language` (two to
 * eight lowercase letters) and `fit` (`{category, photos?}`: yes, no or unsure). `fit.photos` is the
 * word of a call that carried photos (Stage 2 B6, DEC-611) and of no other: the shape holds it as
 * optional and the check below requires it exactly when the call carried images. A word that is one of a
 * closed list is written as a pattern, not an enum: the provider's response shape is derived from the
 * schema and has no enum (INC-1002).
 *
 * THE CHECK BEFORE A VERDICT (`judgeAnswerOk`, the tasks' `validate`): every code is on the list the
 * judge was given, and every piece of evidence is found in the text of its box as the judge was given
 * it (both sides NFKC, lower case, runs of white space folded to one space). The box `photos` exists
 * only in a call that carried images, its text is the labels of those images, and a code naming it must
 * give exactly one of the labels — the record door compares the label as written, and a label found
 * inside another (`photo 1` in `photo 12`) names no photo. `fit.photos` is present exactly when the call
 * carried images: the first judge's answer can hold neither a photos word nor a photos code. An answer
 * that fails is the gateway's `unusableAnswer`: a failed call, never a verdict.
 */

/** The material a judge task is given (the registry's `AiMaterial`, written here so this file imports no registry). */
export type JudgeFieldsMaterial = Record<string, string | readonly string[]>;

export const CODES_MAX = 8;
export const EVIDENCE_MAX = 120;

/** The shape of a policy code, as a judge names one and as a hidden message stores one (the send route reads it back). */
export const CODE_PATTERN = /^[a-z][a-z0-9_]{1,40}$/;
const BOX_PATTERN = new RegExp(`^(?:${JUDGE_BOXES.join("|")})$`);
const FIT_WORD = /^(?:yes|no|unsure)$/;

export const judgeOutput = z
  .object({
    codes: z
      .array(
        z
          .object({
            code: z.string().regex(CODE_PATTERN),
            box: z.string().regex(BOX_PATTERN),
            evidence: z.string().min(1).max(EVIDENCE_MAX),
          })
          .strict(),
      )
      .max(CODES_MAX),
    risk: z.number().min(0).max(1),
    language: z.string().regex(/^[a-z]{2,8}$/),
    fit: z
      .object({
        category: z.string().regex(FIT_WORD),
        photos: z.string().regex(FIT_WORD).optional(),
      })
      .strict(),
  })
  .strict();

export type JudgeAnswer = z.infer<typeof judgeOutput>;

function textOf(material: JudgeFieldsMaterial, key: string): string {
  const value = Object.hasOwn(material, key) ? material[key] : undefined;
  return typeof value === "string" ? value : "";
}

function listOf(material: JudgeFieldsMaterial, key: string): readonly string[] {
  const value = Object.hasOwn(material, key) ? material[key] : undefined;
  return Array.isArray(value) ? value : typeof value === "string" && value !== "" ? [value] : [];
}

/** The codes the judge was given: the word before the first colon of each of the first RULES_MAX_ITEMS lines. */
export function codesGiven(material: JudgeFieldsMaterial): readonly string[] {
  return listOf(material, "rules")
    .slice(0, RULES_MAX_ITEMS)
    .map((item) => cleanUntrusted(item, RULE_MAX))
    .map((item) => item.slice(0, Math.max(0, item.indexOf(":"))))
    .filter((code) => code !== "");
}

/** The labels of the photos a call carries, as the template draws them: cleaned, cut, at most PHOTOS_MAX. */
export function photoLabelsOf(material: JudgeFieldsMaterial): readonly string[] {
  return listOf(material, "photos")
    .slice(0, PHOTOS_MAX)
    .map((item) => cleanUntrusted(item, PHOTO_LABEL_MAX))
    .filter((label) => label !== "");
}

/** The text of a box exactly as the template draws it for the judge: each field cleaned and cut to its own limit. */
export function boxText(material: JudgeFieldsMaterial, box: JudgeBox): string {
  switch (box) {
    case "title":
      return cleanUntrusted(textOf(material, "title"), TITLE_MAX);
    case "description":
      return cleanUntrusted(textOf(material, "description"), DESCRIPTION_MAX, { lines: true });
    case "answers":
      return listOf(material, "answers")
        .slice(0, ANSWERS_MAX_ITEMS)
        .map((item) => cleanUntrusted(item, ANSWER_MAX))
        .join("\n");
    case "price":
      return cleanUntrusted(textOf(material, "price"), PRICE_MAX);
    case "place":
      return cleanUntrusted(textOf(material, "city"), CITY_MAX);
    case "category":
      return cleanUntrusted(textOf(material, "category"), CATEGORY_MAX);
    case "photos":
      return photoLabelsOf(material).join("\n");
  }
}

/** Both sides of an evidence comparison: NFKC, lower case, white space folded to one space. */
export function foldForEvidence(text: string): string {
  return text.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
}

function isBox(word: string): word is JudgeBox {
  return JUDGE_BOXES.some((box) => box === word);
}

/**
 * True when every code is on the judge's list and every piece of evidence is in its box, and `fit.photos`
 * stands exactly when the call carried photos. A code of the box `photos` names one of the labels exactly.
 * Never throws.
 */
export function judgeAnswerOk(answer: JudgeAnswer, material: JudgeFieldsMaterial): boolean {
  const labels = photoLabelsOf(material);
  // The photos word is the record that the images were read: with images it is required, without it refused.
  if (labels.length > 0 !== (answer.fit.photos !== undefined)) return false;
  const given = codesGiven(material);
  return answer.codes.every((entry) => {
    if (!given.includes(entry.code) || !isBox(entry.box)) return false;
    if (entry.box === "photos") return labels.includes(entry.evidence);
    const evidence = foldForEvidence(entry.evidence);
    return evidence !== "" && foldForEvidence(boxText(material, entry.box)).includes(evidence);
  });
}

/**
 * THE STAND-IN (only under `standInMode("E2E_FAKE_SCREENING")`, in the E2E build): an answer derived from
 * the material alone. A MARKER in the title, each beginning with the harness's scratch prefix `e2e-`,
 * is the one instruction a test writes (documented in e2e/helpers/screening-judge.ts):
 *
 *  - `e2e-judge-code-<code>` — the answer reports that code in the title, with the marker as its
 *    evidence, and risk 1;
 *  - `e2e-judge-photo-code-<code>` — in a call that carries photos, the answer also reports that code in
 *    the box photos, with the first attached photo's label as its evidence (a label of the material
 *    alone), and risk 1; a call with no photo reports none (the box does not exist there);
 *  - no marker — no code, risk 0.
 *
 * The language is `en` and the category fit `yes` in both; in a call that carries photos the photos fit is
 * `yes` too, and a call without photos answers none. A code that is not on the list fails the check, like
 * any other answer.
 */
export const JUDGE_MARKER = /e2e-judge-code-([a-z][a-z0-9_]{1,40})/;
const PHOTO_MARKER = /e2e-judge-photo-code-([a-z][a-z0-9_]{1,40})/;

export function judgeStandIn(material: JudgeFieldsMaterial): JudgeAnswer {
  const title = boxText(material, "title");
  const found = JUDGE_MARKER.exec(title);
  const code = found?.[1];
  const marker = found?.[0];
  const labels = photoLabelsOf(material);
  const photoCode = PHOTO_MARKER.exec(title)?.[1];
  const firstLabel = labels[0];
  const codes = [
    ...(code === undefined || marker === undefined
      ? []
      : [{ code, box: "title", evidence: marker.slice(0, EVIDENCE_MAX) }]),
    ...(photoCode === undefined || firstLabel === undefined
      ? []
      : [{ code: photoCode, box: "photos", evidence: firstLabel }]),
  ];
  return {
    codes,
    risk: codes.length > 0 ? 1 : 0,
    language: "en",
    fit: labels.length > 0 ? { category: "yes", photos: "yes" } : { category: "yes" },
  };
}
