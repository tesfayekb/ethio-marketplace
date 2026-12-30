import { parseCsvGrid } from "@/lib/csv-grid";
import { ReaderError, readFailed } from "@/lib/reader-failure";
import { rpc } from "@/lib/supabase-door";

import { accepted, reading } from "./search-service";

/**
 * STAGE 5, LANE L5W — THE EVERYDAY WORDS OF A CATEGORY ("dentist", "couch"): their reader, a page at
 * a time, and their two writes. A word is data: which category, which language, how well it fits
 * and, when it means that in one country alone, that country. The doors judge every row (F3).
 */

export interface CategoryWord {
  id: string;
  categoryId: string;
  lang: string;
  word: string;
  /** `main`: the category the word means; `also`: one of the places it may mean. */
  fit: "main" | "also";
  /** The one country the word means this in, or null for every country. */
  market: string | null;
  note: string | null;
  /** The nightly reading of the words nobody could find filed it (the job `search-words`), not a person. */
  byAi: boolean;
}

/** Where a page of words ended, as the door handed it. */
export type WordsCursor = { w: string; i: string };

export interface CategoryWords {
  /** The words the search box leaves, on every page. */
  total: number;
  rows: CategoryWord[];
  next: WordsCursor | null;
}

const WORDS = "admin_category_words";
const SET = "admin_category_words_set";
const CLEAR = "admin_category_word_clear";

function fitOf(value: string): CategoryWord["fit"] {
  if (value === "main" || value === "also") return value;
  throw new ReaderError({ class: "malformed", message: `${WORDS}: fit is ${value}` });
}

export function categoryWordsOf(data: unknown): CategoryWords {
  const read = reading(WORDS);
  const answer = read.row(data, "the answer");
  const next: unknown = Reflect.get(answer, "next");
  const cursor = next === null || next === undefined ? null : read.row(next, "next");
  return {
    total: read.number(answer, "total"),
    rows: read.list(answer, "rows", (row) => ({
      id: read.text(row, "id"),
      categoryId: read.text(row, "categoryId"),
      lang: read.text(row, "lang"),
      word: read.text(row, "word"),
      fit: fitOf(read.text(row, "fit")),
      market: read.textOrNull(row, "market"),
      note: read.textOrNull(row, "note"),
      byAi: read.text(row, "source") === "ai",
    })),
    next: cursor === null ? null : { w: read.text(cursor, "w"), i: read.text(cursor, "i") },
  };
}

export async function readCategoryWords(input: {
  word: string;
  after: WordsCursor | null;
  size: number;
}): Promise<CategoryWords> {
  const { data, error } = await rpc(WORDS, {
    p_word: input.word,
    p_size: input.size,
    ...(input.after === null ? {} : { p_after: input.after }),
  });
  if (error) throw readFailed(error);
  return categoryWordsOf(data);
}

export async function clearWord(input: { id: string }): Promise<void> {
  accepted(CLEAR, await rpc(CLEAR, { p_id: input.id }));
}

/* ---------------------------------- a file ---------------------------------- */

/** The file's first line. A note may be left out; the other five are there, in any order. */
export const WORDS_HEADER = ["category_slug", "language", "word", "fit", "market", "note"] as const;
type Cell = (typeof WORDS_HEADER)[number];
export type WordsRow = Record<Cell, string>;

/** The rows a file holds, or null when its first line is not the words file's, or no row follows. */
export function readWordsFile(text: string): WordsRow[] | null {
  const lines = parseCsvGrid(text).filter((line) => line.some((cell) => cell.trim() !== ""));
  const header = (lines[0] ?? []).map((cell) => cell.trim().toLowerCase());
  const at = WORDS_HEADER.map((name) => header.indexOf(name));
  if (lines.length < 2 || at.slice(0, 5).includes(-1)) return null;
  return lines
    .slice(1)
    .map(
      (line) =>
        Object.fromEntries(
          WORDS_HEADER.map((name, index) => [name, (line[at[index] ?? -1] ?? "").trim()]),
        ) as WordsRow,
    );
}

/** What the door makes of a file: what it would do, and each row it refuses with its reason. */
export interface WordsVerdict {
  add: number;
  change: number;
  same: number;
  /** A refused row's place in the file, counted as a spreadsheet does (the first line is 1). */
  refused: { line: number; reason: string }[];
}

/** The most rows one call of the door takes. */
const ROWS_A_CALL = 500;

/** Judges the whole file and, asked to, writes it: a part a call, in the file's order. */
export async function sendWords(input: {
  rows: readonly WordsRow[];
  write: boolean;
}): Promise<WordsVerdict> {
  const verdict: WordsVerdict = { add: 0, change: 0, same: 0, refused: [] };
  for (let from = 0; from < input.rows.length; from += ROWS_A_CALL) {
    const answer = accepted(
      SET,
      await rpc(SET, {
        p_rows: input.rows.slice(from, from + ROWS_A_CALL),
        p_apply: input.write,
      }),
    );
    const read = reading(SET);
    verdict.add += read.number(answer, "add");
    verdict.change += read.number(answer, "change");
    verdict.same += read.number(answer, "same");
    verdict.refused.push(
      ...read.list(answer, "refused", (row) => ({
        line: from + read.number(row, "row") + 1,
        reason: read.text(row, "reason"),
      })),
    );
    // A part the door refused wrote nothing: the rest is not sent.
    if (input.write && verdict.refused.length > 0) break;
  }
  return verdict;
}
