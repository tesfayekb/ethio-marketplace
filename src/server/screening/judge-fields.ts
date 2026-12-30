/**
 * Cursor stage 2, pull request B, part 2 (Part E) — THE FIELDS A JUDGE IS GIVEN, in the order it reads
 * them: RULES first (the site's own rulebook for the ad's market), then the ad under the labels the
 * instructions name: Category, Title, Description, Answers, Price and City, and PHOTOS (the labels of
 * the photos attached as images, in a call that carries any).
 *
 * Limits are sized to the posting doors' own: a title is at most 120 characters and a description at
 * most 5000 (supabase/migrations/20261003005802_7423f49a-…sql step 4). A rule's item is the code, a
 * colon, what it refuses (at most 600), the word Allowed and what it allows (at most 600): 1300
 * characters hold the longest line the policy table accepts, and 80 items hold a list well beyond the
 * table's present few dozen codes, so no code of a full list is cut (SJT-2 renders a longer list and
 * finds every code).
 *
 * The record of these shapes is the task version record's: a change of a limit or a label is a new
 * task version (GWC-16).
 */

/** The shape of a declared field, as the task registry reads it (structural: no import of the registry). */
export type JudgeField = {
  key: string;
  label: string;
  kind?: "text" | "lines" | "list";
  max: number;
  maxItems?: number;
  none?: boolean;
};

export const TITLE_MAX = 120;
export const DESCRIPTION_MAX = 5000;
export const ANSWER_MAX = 300;
export const ANSWERS_MAX_ITEMS = 40;
export const PRICE_MAX = 300;
export const CITY_MAX = 200;
export const CATEGORY_MAX = 400;
/** The names one market, or every market, has for one rule: the table's own limit (screening_policy_names.names). */
export const NAMES_MAX = 400;
/** A rule's line: its code, 600 characters refused, 600 allowed, the two lists of names, and the words between. */
export const RULE_MAX = 2100;
export const RULES_MAX_ITEMS = 80;
/** The seller's appeal sentence: the appeal column's own limit (screening_appeals.sentence, 1 to 500). */
export const APPEAL_MAX = 500;

/**
 * THE PHOTOS A JUDGE MAY BE SHOWN (Stage 2 B6, DEC-611): the second judge and the appeal read the photos the
 * upload check doubted, as images beside the text, never as text. The registry's image rules for those two
 * tasks are these three values (judge-tasks.test.ts holds them equal); the worker refuses a list longer
 * than the cap before any call, and the reader refuses an object over the byte ceiling, so the gateway
 * never drops a photo the judge was meant to see.
 */
export const PHOTOS_MAX = 12;
export const PHOTO_BYTES_MAX = 4_000_000;
/** A photo's label is the word `photo`, a space and its display order: at most 16 characters. */
export const PHOTO_LABEL_MAX = 16;

/**
 * A photo's label, the one name the judge reads in PHOTOS and writes as a code's evidence, and the one the
 * record door compares (`'photo ' || order`, supabase/migrations/20261209174300_…): the display order, never
 * the photo's id and never the upload check's own label.
 */
export function photoLabel(order: number): string {
  return `photo ${order}`;
}

export const JUDGE_FIELDS: readonly JudgeField[] = [
  { key: "rules", label: "RULES", kind: "list", max: RULE_MAX, maxItems: RULES_MAX_ITEMS },
  { key: "category", label: "Category", max: CATEGORY_MAX },
  { key: "title", label: "Title", max: TITLE_MAX },
  { key: "description", label: "Description", kind: "lines", max: DESCRIPTION_MAX },
  { key: "answers", label: "Answers", kind: "list", max: ANSWER_MAX, maxItems: ANSWERS_MAX_ITEMS },
  { key: "price", label: "Price", max: PRICE_MAX },
  { key: "city", label: "City", max: CITY_MAX },
  // Given to the second judge and the appeal alone, and only when a doubted photo is attached: with no
  // `photos` in the material the field draws nothing, so the first judge's text is what it was.
  { key: "photos", label: "PHOTOS", kind: "list", max: PHOTO_LABEL_MAX, maxItems: PHOTOS_MAX },
];

/**
 * The appeal task's fields (Stage 2 B3, Part B): the judge's own, and under `Appeal`, last, the seller's
 * sentence — a person's words, quoted material. It is no box of `JUDGE_BOXES`: a piece of evidence taken
 * from the sentence is found in no box, so the answer fails its check.
 */
export const APPEAL_FIELDS: readonly JudgeField[] = [
  ...JUDGE_FIELDS,
  { key: "appeal", label: "Appeal", max: APPEAL_MAX },
];

/**
 * The boxes a judge may name, and the field each one reads. `photos` is a box of a call with images only:
 * its text is the labels of the attached photos, one on each line (judge-answer.ts `boxText`), and a call
 * without images has none, so a code naming it there is refused.
 */
export const JUDGE_BOXES = [
  "title",
  "description",
  "answers",
  "price",
  "place",
  "category",
  "photos",
] as const;
export type JudgeBox = (typeof JUDGE_BOXES)[number];
