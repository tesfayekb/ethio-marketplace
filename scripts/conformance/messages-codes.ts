import { parseManifest } from "../doors/manifest";
import { GATE_CODES, type DoorWordsTree } from "./door-words";
import { type Finding } from "./messages-store";

/**
 * Cursor stage 3 x1 — CF-MSG-8, THE MESSAGING DOORS' REFUSALS ARE READ BEFORE THEY ARE SHOWN. The
 * ladder, the blocks, the ends and the limits give the conversation doors refusals a person meets
 * (`frozen`, `blocked`, `messagingLimited`, `contactHeld` …). A code that reaches a screen with no
 * sentence of its own reaches it as the generic "could not be saved", so for every browser door of
 * the conversations, the questions, the seller's tools, the standing and the appeal of a strike
 * (`MESSAGING_DOORS`) and `reveal_listing_contact` (the held contact), every code its manifest line
 * declares:
 *   (a) is in the client's list — the program's own `DoorCodeMap` (door-codes.generated.ts, which
 *       `bun scripts/doors/door-types.ts` writes from the manifest), so the client reads the code a door answers; and
 *   (b) has its words: a gate code (the shell's shared words), a word of some typed family
 *       (src/lib/door-family.ts, read by door-words.ts) — or a line of messages-codes-allowlist.txt,
 *       `code | reason | until`, the code whose sentence a later screen draws (the line expires, it
 *       never carries a code a family could word).
 * The census reads data (the manifest's text, the client's list, the words), so a planted door proves
 * it without a second program. It MISSES a door the prefixes below do not name (a new family of
 * messaging doors adds its prefix here, in the same change as its migration) and a word a family
 * lists but no screen shows (door-words.ts's census owns that side).
 */

/** The browser doors of the conversations, by name: a prefix each (door-words.ts's `doors` are the same names). */
export const MESSAGING_DOORS = [
  "conversation_",
  "listing_messaging",
  "listing_question",
  "my_conversations",
  "my_listing_questions",
  "my_seller_tools",
  "my_standing",
  "saved_reply_",
  "seller_away_",
  "seller_reply_",
  "appeal_strike",
] as const;

/** The doors outside those prefixes that answer the ladder's refusals. */
export const MESSAGING_EXTRA_DOORS: readonly string[] = ["reveal_listing_contact"];

export const CODES_ALLOWLIST = "scripts/conformance/messages-codes-allowlist.txt";

export type CodeFacts = {
  /** Each messaging door → the codes its manifest line declares. */
  doors: Map<string, string[]>;
  /** The client's list: each door → the codes `DoorCodeMap` holds for it. */
  client: Map<string, Set<string>>;
  /** Every code that has words: the gate codes and the words of every family. */
  worded: ReadonlySet<string>;
};

export function isMessagingDoor(name: string): boolean {
  return MESSAGING_EXTRA_DOORS.includes(name) || MESSAGING_DOORS.some((p) => name.startsWith(p));
}

/** The codes with words: the gate codes and every typed family's words. */
export function wordedCodes(tree: DoorWordsTree): Set<string> {
  const worded = new Set<string>(GATE_CODES);
  for (const family of tree.families) for (const word of family.words) worded.add(word);
  return worded;
}

/** The facts of a manifest's text, the client's list and the worded codes. */
export function codeFacts(
  manifestText: string,
  client: Map<string, Set<string>>,
  worded: ReadonlySet<string>,
): CodeFacts {
  const doors = new Map<string, string[]>();
  for (const line of parseManifest(manifestText).lines.values())
    if (isMessagingDoor(line.name)) doors.set(line.name, line.codes);
  return { doors, client, worded };
}

/** The codes of messaging doors that have no words (the allowlist's possible lines). */
export function unwordedCodes(facts: CodeFacts): Set<string> {
  const out = new Set<string>();
  for (const codes of facts.doors.values())
    for (const code of codes) if (!facts.worded.has(code)) out.add(code);
  return out;
}

/** CF-MSG-8: a code the client's list lacks, and a code with no words and no allowlist line. */
export function codeFindings(facts: CodeFacts, allowed: ReadonlySet<string>): Finding[] {
  const findings: Finding[] = [];
  const file = "scripts/doors/manifest.txt";
  for (const [door, codes] of [...facts.doors].sort(([a], [b]) => a.localeCompare(b))) {
    const known = facts.client.get(door);
    for (const code of codes) {
      if (known === undefined || !known.has(code))
        findings.push({
          file,
          line: 0,
          what: `${door} answers ${code}, which the client's list (door-codes.generated.ts) does not hold for it`,
        });
      if (!facts.worded.has(code) && !allowed.has(code))
        findings.push({
          file,
          line: 0,
          what: `${door} answers ${code}, which no gate word and no family's words carry (allowlist: ${CODES_ALLOWLIST})`,
        });
    }
  }
  return findings;
}
