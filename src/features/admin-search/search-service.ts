import { ReaderError, readFailed } from "@/lib/reader-failure";
import { rpc } from "@/lib/supabase-door";

/**
 * L5B2 (Stage 5) — ADMIN › SEARCH: THE CLIENT SEAM. Two staff readers (`search:view`):
 * `admin_search_rules()` answers the letters read as one, the names of one thing and the numbers;
 * `admin_search_languages()` the languages with how many ads hold each one's words. Six writes
 * (`search:manage`, a fresh second factor and the `staff_config` dial), each a door that decides
 * everything again (F3). The tables behind them are closed to the browser.
 *
 * Law F4 — an answer of another shape is a malformed read, never a default; every door error is
 * thrown as it came, and the screen words its code (search-refusals.ts). Letters, names, scripts and
 * languages are rows: this file names none.
 */

/** A letter a search reads as another, in one script. */
export interface LetterRule {
  from: string;
  to: string;
  script: string;
  note: string | null;
}

/** Two names of one thing: a search for either finds the other. */
export interface NamePair {
  id: string;
  term: string;
  other: string;
}

/** One number the search works by, with the bounds the door holds it to. */
export interface SearchNumber {
  key: string;
  value: number;
  /** The row's own note, shown for a number this build has no words for. */
  note: string;
  least: number;
  most: number;
  whole: boolean;
}

export interface SearchRules {
  /** The ads whose words wait to be written again after a changed rule. */
  waiting: number;
  letters: LetterRule[];
  names: NamePair[];
  numbers: SearchNumber[];
}

export interface SearchLanguage {
  code: string;
  nameEn: string;
  nameNative: string | null;
  public: boolean;
  /** Whether an ad may be translated into it at all: public, and approved for automatic translation. */
  mayPrepare: boolean;
  /** The ads whose record holds words of this language. */
  held: number;
  /** The ads with a checked translation into it. */
  ready: number;
  /** The ads whose translation waits or is at work. */
  waiting: number;
}

export interface SearchLanguages {
  /** The ads a search can find now. */
  ads: number;
  languages: SearchLanguage[];
}

const RULES = "admin_search_rules";
const LANGUAGES = "admin_search_languages";

/** One door's answer, read field by field. */
export function reading(door: string) {
  const bad = (what: string) =>
    new ReaderError({ class: "malformed", message: `${door}: ${what}` });
  const row = (value: unknown, what: string): object => {
    if (value === null || typeof value !== "object" || Array.isArray(value))
      throw bad(`${what} is not a row`);
    return value;
  };
  const get = (from: object, name: string): unknown => Reflect.get(from, name);
  return {
    row,
    list<T>(from: object, name: string, read: (entry: object) => T): T[] {
      const value = get(from, name);
      if (!Array.isArray(value)) throw bad(`${name} is not a list`);
      return value.map((entry: unknown) => read(row(entry, name)));
    },
    text(from: object, name: string): string {
      const value = get(from, name);
      if (typeof value !== "string") throw bad(`${name} is not text`);
      return value;
    },
    textOrNull(from: object, name: string): string | null {
      const value = get(from, name);
      if (value === null || value === undefined) return null;
      if (typeof value !== "string") throw bad(`${name} is not text`);
      return value;
    },
    number(from: object, name: string): number {
      const value = get(from, name);
      if (typeof value !== "number" || !Number.isFinite(value))
        throw bad(`${name} is not a number`);
      return value;
    },
    flag(from: object, name: string): boolean {
      const value = get(from, name);
      if (typeof value !== "boolean") throw bad(`${name} is not yes or no`);
      return value;
    },
  };
}

export function searchRulesOf(data: unknown): SearchRules {
  const read = reading(RULES);
  const answer = read.row(data, "the answer");
  return {
    waiting: read.number(answer, "waiting"),
    letters: read.list(answer, "folds", (row) => ({
      from: read.text(row, "from"),
      to: read.text(row, "to"),
      script: read.text(row, "script"),
      note: read.textOrNull(row, "note"),
    })),
    names: read.list(answer, "names", (row) => ({
      id: read.text(row, "id"),
      term: read.text(row, "term"),
      other: read.text(row, "other"),
    })),
    numbers: read.list(answer, "numbers", (row) => ({
      key: read.text(row, "key"),
      value: read.number(row, "value"),
      note: read.text(row, "note"),
      least: read.number(row, "least"),
      most: read.number(row, "most"),
      whole: read.flag(row, "whole"),
    })),
  };
}

export function searchLanguagesOf(data: unknown): SearchLanguages {
  const read = reading(LANGUAGES);
  const answer = read.row(data, "the answer");
  return {
    ads: read.number(answer, "ads"),
    languages: read.list(answer, "languages", (row) => ({
      code: read.text(row, "code"),
      nameEn: read.text(row, "nameEn"),
      nameNative: read.textOrNull(row, "nameNative"),
      public: read.flag(row, "public"),
      mayPrepare: read.flag(row, "mayPrepare"),
      held: read.number(row, "held"),
      ready: read.number(row, "ready"),
      waiting: read.number(row, "waiting"),
    })),
  };
}

export async function readSearchRules(): Promise<SearchRules> {
  const { data, error } = await rpc(RULES);
  if (error) throw readFailed(error);
  return searchRulesOf(data);
}

export async function readSearchLanguages(): Promise<SearchLanguages> {
  const { data, error } = await rpc(LANGUAGES);
  if (error) throw readFailed(error);
  return searchLanguagesOf(data);
}

/* --------------------------------- writes --------------------------------- */

/** The doors' own bounds: a letter rule's note and a name (`badValue`). */
export const NOTE_MAX = 200;
export const NAME_MAX = 60;

/** A write door's answer is `{ ok: true }`; anything else is no success (F4). */
export function accepted(door: string, answer: { data: unknown; error: unknown }): object {
  if (answer.error) throw answer.error;
  const { data } = answer;
  if (data === null || typeof data !== "object" || Reflect.get(data, "ok") !== true)
    throw new Error(`${door}: answer out of shape`);
  return data;
}

export async function setLetter(input: LetterRule): Promise<void> {
  accepted(
    "admin_search_fold_set",
    await rpc("admin_search_fold_set", {
      p_from: input.from,
      p_to: input.to,
      p_script: input.script,
      p_note: input.note ?? "",
    }),
  );
}

export async function clearLetter(input: { from: string }): Promise<void> {
  accepted("admin_search_fold_clear", await rpc("admin_search_fold_clear", { p_from: input.from }));
}

export async function setName(input: { term: string; other: string }): Promise<void> {
  accepted(
    "admin_search_name_set",
    await rpc("admin_search_name_set", { p_term: input.term, p_other: input.other }),
  );
}

export async function clearName(input: { id: string }): Promise<void> {
  accepted("admin_search_name_clear", await rpc("admin_search_name_clear", { p_id: input.id }));
}

export async function setNumber(input: { key: string; value: number }): Promise<void> {
  accepted(
    "admin_search_number_set",
    await rpc("admin_search_number_set", { p_key: input.key, p_value: input.value }),
  );
}

/** What one press prepared: the ads queued, and whether more are left for another press. */
export async function prepareLanguage(input: {
  code: string;
}): Promise<{ queued: number; more: boolean }> {
  const door = "admin_search_prepare";
  const answer = accepted(door, await rpc(door, { p_language: input.code }));
  const read = reading(door);
  return { queued: read.number(answer, "queued"), more: read.flag(answer, "more") };
}
