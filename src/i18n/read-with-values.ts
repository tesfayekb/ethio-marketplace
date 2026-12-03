import { fill } from "@/lib/fill";
import { formatNumber } from "@/lib/format";
import { formatLocale } from "@/lib/format-locale";

import type { MessageKey } from "./types";

/** L11a — a key whose `.one` and `.other` forms are both message keys (a message with forms). */
export type FormKey = {
  [K in MessageKey]: K extends `${infer B}.one`
    ? `${B}.other` extends MessageKey
      ? B
      : never
    : never;
}[MessageKey];

/** L11a — the values a message is filled with; `count` picks a form. */
export type MessageValues = Record<string, string | number>;

/**
 * L11b — THE ONE WAY a module that is not a component reaches the words: the hook's `t` and `tv`,
 * passed whole (`useI18n()` satisfies it), never two loose functions.
 */
export type Translate = {
  t: (key: MessageKey) => string;
  tv: (key: MessageKey | FormKey, values: MessageValues) => string;
};

const PLACEHOLDER = /\{([A-Za-z][\w]*)\}/g;

const OFFERED = Symbol("offered");

/**
 * L11b — THE VALUES OF A FAMILY. Where the key is chosen at run time (a status, a refusal's code,
 * one of two texts), each message of the family names its own part of one set of values: the
 * caller offers the whole set and the reader fills what the text names. A placeholder with no
 * value still throws; an offered value the text does not name is no error. A key written as a
 * string literal never takes offered values (src/i18n/message-values.census.test.ts, MVC-9).
 */
export function offered<V extends MessageValues>(values: V): V {
  return { ...values, [OFFERED]: true };
}

/**
 * L11a — THE READER WITH VALUES (`tv`). A key has forms when `<key>.one` exists in English; its
 * form is the one `Intl.PluralRules(locale)` names for `values.count`, in the reader's own text,
 * else the reader's own `.other`, English only when the reader's text lacks both. Each number value
 * is formatted in the reader's language by `formatNumber` (src/lib/format.ts), then `fill` fills
 * the text. A key with forms and no number `count`, a
 * placeholder with no value or a value with no placeholder throws in tests and development; in
 * production the text is drawn with the placeholder as written.
 */
export function readWithValues(
  key: string,
  values: MessageValues,
  language: string,
  own: (key: string) => string | undefined,
  english: (key: string) => string | undefined,
): string {
  const locale = formatLocale(language);
  let text: string | undefined;
  if (english(`${key}.one`) !== undefined) {
    const count = values["count"];
    if (typeof count !== "number") {
      if (import.meta.env.DEV) throw new Error(`tv(${key}): a key with forms needs a number count`);
      text = own(`${key}.other`) ?? english(`${key}.other`);
    } else {
      const form = new Intl.PluralRules(locale).select(count);
      text =
        own(`${key}.${form}`) ??
        own(`${key}.other`) ??
        english(`${key}.${form}`) ??
        english(`${key}.other`);
    }
  } else {
    text = own(key) ?? english(key);
  }
  const written = text ?? key;
  if (import.meta.env.DEV) {
    const named = new Set(Array.from(written.matchAll(PLACEHOLDER), (match) => match[1]));
    for (const name of named)
      if (!Object.hasOwn(values, name)) throw new Error(`tv(${key}): no value for {${name}}`);
    if ((values as { [OFFERED]?: true })[OFFERED] !== true)
      for (const name of Object.keys(values))
        if (!named.has(name)) throw new Error(`tv(${key}): the text has no {${name}}`);
  }
  const drawn: Record<string, string> = {};
  for (const [name, value] of Object.entries(values))
    drawn[name] = typeof value === "number" ? formatNumber(value, language) : value;
  return fill(written, drawn);
}

const PART = "\u0000";

/**
 * L11b — A MESSAGE WITH ONE PART DRAWN AS AN ELEMENT (a key shown as code inside its sentence):
 * the text before and after the placeholder `{name}`, read and filled by `tv` like any message.
 * The caller draws its element between the two halves; no screen splits a message by hand.
 */
export function around(
  tv: Translate["tv"],
  key: MessageKey | FormKey,
  name: string,
  values: MessageValues = {},
): [before: string, after: string] {
  const filled = tv(key, { ...values, [name]: PART });
  const at = filled.indexOf(PART);
  return at < 0 ? [filled, ""] : [filled.slice(0, at), filled.slice(at + PART.length)];
}
