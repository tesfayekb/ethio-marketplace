/**
 * Cursor stage 3 x3 (contract 6, CF-HOLD-1) — EVERY ERASER ASKS THE HOLD. A function that deletes
 * from the conversations, the cases or their children asks the one hold function, `record_held`,
 * about what it deletes: a preservation order, a standing case or a case inside its years stops the
 * erasure. So does one that removes an ad or a profile (cursor-stage3-sec1), because their
 * conversations follow them. Read over each function's newest body.
 */

/** The held tables and their children: deleting from one of them erases a held record's part. */
export const HELD_TABLES: readonly string[] = [
  "conversations",
  "conversation_parties",
  "conversation_openings",
  "messages",
  "staff_cases",
  "staff_case_letters",
  "staff_case_addresses",
  "staff_case_mails",
];

/** The tables a conversation follows: removing an ad or a profile removes its conversations. */
export const PARENT_TABLES: readonly string[] = ["listings", "profiles"];

const DELETES =
  /\b(?:DELETE\s+FROM|TRUNCATE(?:\s+TABLE)?)\s+(?:ONLY\s+)?(?:public\.)?([a-z0-9_]+)/gi;
const ASKS = /\brecord_held\s*\(/;

/** Each function that deletes from a held table without asking, with the tables it deletes from. */
export function unheldDeleters(bodies: ReadonlyMap<string, string>): string[] {
  const found: string[] = [];
  for (const [name, body] of [...bodies].sort(([a], [b]) => a.localeCompare(b))) {
    const code = body.replace(/'(?:[^']|'')*'/g, "''");
    const tables = [...code.matchAll(DELETES)]
      .map((match) => (match[1] ?? "").toLowerCase())
      .filter((table) => HELD_TABLES.includes(table) || PARENT_TABLES.includes(table));
    if (tables.length > 0 && !ASKS.test(code))
      found.push(`${name}: deletes from ${[...new Set(tables)].join(", ")} and never asks`);
  }
  return found;
}
