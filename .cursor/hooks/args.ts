/** The hook's args (INC-1377, DEC-527, DEC-534; split out of refuse-env-print.ts, cursor bundle C4 E5 — no change of behaviour). */
import type { Word } from "./hook-types";

export const baseOf = (path: string) => path.slice(path.lastIndexOf("/") + 1);

// ---- DEC-527: rule 50's never-run list, one function per family ----

export const isFlag = (arg: string) => arg.startsWith("-") && arg !== "-" && arg !== "--";

export const positionals = (args: string[]) => args.filter((arg) => !isFlag(arg));

/** A short-option cluster (`-fd`) that holds one of `letters`. */
export const clusterHas = (arg: string, letters: string) =>
  /^-[A-Za-z]+$/.test(arg) && [...arg.slice(1)].some((letter) => letters.includes(letter));

/** Rule 50's list by program: the families that need only the program and its arguments. */
/** Output redirections are not operands: `2>&1`, `>&2`, `2>/dev/null`, `> out` (the target word goes too). */
export function withoutRedirects<T extends string | Word>(items: T[]): T[] {
  const text = (item: T) => (typeof item === "string" ? item : item.text);
  const kept: T[] = [];
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i] as T;
    const word = text(item);
    if (/^(?:\d*|&)>>?$/.test(word)) i += 1;
    else if (!/^(?:\d*|&)>>?(?:&\d+-?|\S*)$/.test(word)) kept.push(item);
  }
  return kept;
}
