import type { JudgePart, PolicyLine } from "./claim-shape";
import { forJudge } from "./clean";
import {
  ANSWER_MAX,
  APPEAL_MAX,
  ANSWERS_MAX_ITEMS,
  CATEGORY_MAX,
  CITY_MAX,
  DESCRIPTION_MAX,
  PRICE_MAX,
  RULE_MAX,
  RULES_MAX_ITEMS,
  TITLE_MAX,
} from "./judge-fields";

/**
 * Cursor stage 2, pull request B, part 2 (Part E) — THE MATERIAL A JUDGE IS GIVEN, built from the
 * claim's `judge` part and the rulebook of the ad's market, and from nothing else.
 *
 * NEVER GIVEN TO A MODEL (the pack's safety law 2): the street and directions lines (they are not in
 * the `judge` part at all), the video link, a photo's id or label, a name, a phone, an e-mail, an
 * address, an account id, a staff note, the seller's standing, a pass mark. This builder reads the
 * `judge` part's category, answers, title, description, price and place, and no other key of it, so the
 * video link and the photos never reach the text. Every text of a person passes the cleaning and the
 * masking (`forJudge`) first.
 *
 * This file is one of the RULES MODULES (scripts/conformance/screening-rules.test.ts).
 */

export type JudgeMaterial = Record<string, string | readonly string[]>;

/** One line of the rulebook: the code, a colon, what it refuses and, when it has one, Allowed and what it allows. */
export function ruleLine(line: PolicyLine): string {
  const allowed = line.allows === "" ? "" : ` Allowed: ${line.allows}`;
  return `${line.code}: ${line.refuses}${allowed}`;
}

/** The price, built by code from the price's own values; its unit text is masked like any person's words. */
function priceText(price: JudgePart["price"]): string {
  const amount = [price.amount, price.currency].filter((part) => part !== "").join(" ");
  const parts = [price.mode, amount, price.period, price.unit, forJudge(price.unitText, PRICE_MAX)];
  return parts.filter((part) => part !== "").join(" · ");
}

/**
 * The fields of a judge's call. Only the lines of the rulebook that carry a meaning are given (the claim
 * already sends no other), each capped at the field's limit.
 */
export function judgeMaterial(judge: JudgePart, policy: readonly PolicyLine[]): JudgeMaterial {
  return {
    rules: policy.slice(0, RULES_MAX_ITEMS).map((line) => ruleLine(line).slice(0, RULE_MAX)),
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
): JudgeMaterial {
  return { ...judgeMaterial(judge, policy), appeal: forJudge(sentence, APPEAL_MAX) };
}
