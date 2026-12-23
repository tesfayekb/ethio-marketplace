/**
 * THE ONE READER OF A BODY'S LITERAL REFUSALS (cursor-s5-c2, ruling 2; INC-1903). A body refuses with a literal code
 * in two forms:
 *
 * - `door_refuse('<code>'[, '<detail>'])` raises the refusal (the shell or the caller turns it into the answer);
 * - `door_refused('<door>', <dial>, '<code>[:<detail>]')` returns it as the door's own answer (cursor-s5-c2 file 5,
 *   brief contract 5: the paused review edit keeps the dial it spent before it).
 *
 * The shell's own call, `door_refused(<door>, <dial>, SQLERRM)`, passes on a refusal raised earlier and is no code
 * of its own. Every other `door_refused` (a third argument that is no literal and no SQLERRM) and every `door_refuse`
 * without a literal code is a refusal no reader can name: `unreadRefusal`.
 *
 * Every script that reads a body's refusal codes reads them here: the door judge (judge.ts) and the refusal readers'
 * census (scripts/conformance/refusal-readers.ts). REF-4 (refusals.test.ts) fails on a reader of its own.
 */

/** One literal refusal of a body, in the order the body names it. */
export type LiteralRefusal = { code: string; detail: string | null; form: "raise" | "return" };

const RAISE = /\bdoor_refuse\s*\(\s*'([^']*)'(?:\s*,\s*'([^']*)')?/g;
// The door and the dial are a literal, NULL or a name; the code is the third argument's text before its first colon.
const RETURN =
  /\bdoor_refused\s*\(\s*(?:'[^']*'|NULL|[a-z_][a-z0-9_.]*)\s*,\s*(?:'[^']*'|NULL|[a-z_][a-z0-9_.]*)\s*,\s*'([^':]*)(?::([^']*))?'\s*\)/gi;
const RAISE_UNREAD = /\bdoor_refuse\s*\(\s*(?!')/;
// A signature written as text (`door_refused(text,text,text)` in a regprocedure literal) is no call.
const RETURN_UNREAD =
  /\bdoor_refused\s*\((?!\s*text\s*,\s*text\s*,\s*text\s*\))\s*(?:'[^']*'|NULL|[a-z_][a-z0-9_.]*)\s*,\s*(?:'[^']*'|NULL|[a-z_][a-z0-9_.]*)\s*,(?!\s*(?:'|SQLERRM\b))/i;

/** Every literal refusal the body names, raised or returned, in the body's order. */
export function literalRefusals(body: string): LiteralRefusal[] {
  const found: { at: number; refusal: LiteralRefusal }[] = [];
  for (const match of body.matchAll(RAISE))
    found.push({
      at: match.index,
      refusal: { code: match[1] ?? "", detail: match[2] ?? null, form: "raise" },
    });
  for (const match of body.matchAll(RETURN))
    found.push({
      at: match.index,
      refusal: { code: match[1] ?? "", detail: match[2] ?? null, form: "return" },
    });
  return found.sort((a, b) => a.at - b.at).map((entry) => entry.refusal);
}

/** True when the body names a refusal whose code no reader can take from its text. */
export function unreadRefusal(body: string): boolean {
  return RAISE_UNREAD.test(body) || RETURN_UNREAD.test(body);
}
