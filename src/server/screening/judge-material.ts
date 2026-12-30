import type { JudgePart, PhotoCard, PolicyLine } from "./claim-shape";
import { forJudge } from "./clean";
import {
  ANSWER_MAX,
  APPEAL_MAX,
  ANSWERS_MAX_ITEMS,
  CATEGORY_MAX,
  CITY_MAX,
  DESCRIPTION_MAX,
  PHOTOS_MAX,
  PHOTO_LABEL_MAX,
  PRICE_MAX,
  RULE_MAX,
  RULES_MAX_ITEMS,
  TITLE_MAX,
  photoLabel,
} from "./judge-fields";

/**
 * Cursor stage 2, pull request B, part 2 (Part E) — THE MATERIAL A JUDGE IS GIVEN, built from the
 * claim's `judge` part and the rulebook of the ad's market, and from nothing else.
 *
 * NEVER GIVEN TO A MODEL (the pack's safety law 2): the street and directions lines (they are not in
 * the `judge` part at all), the video link, a photo's id or its upload-check label, a name, a phone, an
 * e-mail, an address, an account id, a staff note, the seller's standing, a pass mark. This builder reads
 * the `judge` part's category, answers, title, description, price and place, and no other key of it, so
 * the video link and the photos never reach the text. Every text of a person passes the cleaning and the
 * masking (`forJudge`) first.
 *
 * THE ONE THING A PHOTO ADDS (Stage 2 B6, DEC-611): when the second judge or the appeal is shown a
 * photo the upload check doubted, the material carries `photos`, the labels of those photos (the word
 * `photo` and the photo's display order, made by `photoLabel` from the order alone), one for each image
 * attached, in the image's order. The image itself travels beside the material (the gateway's images
 * argument) and is never text; the first judge's material has no `photos` at all.
 *
 * This file is one of the RULES MODULES (scripts/conformance/screening-rules.test.ts).
 */

export type JudgeMaterial = Record<string, string | readonly string[]>;

/**
 * One line of the rulebook: the code, a colon, what it refuses and, when it has one, Allowed and what it
 * allows. With `named`, and when the market has some, Also called and the names its people use.
 */
export function ruleLine(line: PolicyLine, named = false): string {
  const allowed = line.allows === "" ? "" : ` Allowed: ${line.allows}`;
  const names = named && line.names !== "" ? ` Also called: ${line.names}` : "";
  return `${line.code}: ${line.refuses}${allowed}${names}`;
}

/** The price, built by code from the price's own values; its unit text is masked like any person's words. */
function priceText(price: JudgePart["price"]): string {
  const amount = [price.amount, price.currency].filter((part) => part !== "").join(" ");
  const parts = [price.mode, amount, price.period, price.unit, forJudge(price.unitText, PRICE_MAX)];
  return parts.filter((part) => part !== "").join(" · ");
}

/** A photo a call is to show the second judge: its label as the material writes it, and its card variant. */
export type DoubtedPhoto = { label: string; card: PhotoCard };

/**
 * The photos a call is to show the second judge: each photo the claim marks doubted, in the claim's order,
 * with the card variant to read. `null` when a call cannot be made with them — a doubted photo with no card
 * variant or no place in the ad, two of them under one label, or more than a call carries (`PHOTOS_MAX`):
 * the worker records a failed try for it, never a call that leaves a doubted photo out. An empty list is an
 * ad with no doubted photo. The worker's labels and the job's reader both read this list, so the images and
 * the labels of one call are the same photos in the same order.
 */
export function doubtedPhotos(judge: JudgePart): readonly DoubtedPhoto[] | null {
  const doubted: DoubtedPhoto[] = [];
  for (const photo of judge.photos) {
    if (!photo.doubted) continue;
    if (photo.card === null || photo.order === null) return null;
    doubted.push({ label: photoLabel(photo.order), card: photo.card });
  }
  if (doubted.length > PHOTOS_MAX) return null;
  if (new Set(doubted.map((photo) => photo.label)).size !== doubted.length) return null;
  return doubted;
}

/** The labels of `doubtedPhotos`, or `null` when a call cannot be made with them. */
export function doubtedLabels(judge: JudgePart): readonly string[] | null {
  const doubted = doubtedPhotos(judge);
  return doubted === null ? null : doubted.map((photo) => photo.label);
}

/**
 * The fields of a judge's call. Only the lines of the rulebook that carry a meaning are given (the claim
 * already sends no other), each capped at the field's limit. `photos` are the labels of the images the
 * call carries (`doubtedLabels`); none for the first judge.
 *
 * `named` is the first judge's call alone (INC-1959 (c)): it is the cheap reader that missed what it did not
 * know by its local name, so its rules carry the market's own names. The second judge and the appeal missed
 * none, and are given the rules without them, so they cost what they did.
 */
export function judgeMaterial(
  judge: JudgePart,
  policy: readonly PolicyLine[],
  photos: readonly string[] = [],
  named = false,
): JudgeMaterial {
  const fields: JudgeMaterial = {
    rules: policy.slice(0, RULES_MAX_ITEMS).map((line) => ruleLine(line, named).slice(0, RULE_MAX)),
    category: forJudge(judge.category.join(" > "), CATEGORY_MAX),
    title: forJudge(judge.title, TITLE_MAX),
    description: forJudge(judge.description, DESCRIPTION_MAX, { lines: true }),
    answers: judge.answers
      .slice(0, ANSWERS_MAX_ITEMS)
      .map(([key, value]) => forJudge(`${key}: ${value}`, ANSWER_MAX)),
    price: priceText(judge.price),
    city:
      judge.place === null
        ? ""
        : forJudge(
            `${judge.place.name}${judge.place.country === "" ? "" : ` (${judge.place.country})`}`,
            CITY_MAX,
          ),
  };
  return photos.length === 0
    ? fields
    : { ...fields, photos: photos.map((label) => label.slice(0, PHOTO_LABEL_MAX)) };
}

/**
 * The appeal task's fields (Stage 2 B3, Part B): the judge's own, and under `appeal`, last, the seller's
 * sentence — a person's words, so it passes the cleaning and the masking like any other text of theirs,
 * and is cut at the appeal column's own limit. It is quoted material under the one untrusted-text rule.
 */
export function appealMaterial(
  judge: JudgePart,
  policy: readonly PolicyLine[],
  sentence: string,
  photos: readonly string[] = [],
): JudgeMaterial {
  return { ...judgeMaterial(judge, policy, photos), appeal: forJudge(sentence, APPEAL_MAX) };
}
