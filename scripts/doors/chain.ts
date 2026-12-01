import type { DoorRow } from "./rows";

/**
 * THE ONE WALK (cursor bundle C9, Part B (2); moved out of judge.ts's `calleeReach`, whose answers
 * do not change). From a door's row, every function of schema public its body names, every trigger
 * function bound to a table of schema public its body writes (INSERT, UPDATE or DELETE), and the
 * functions those name and the triggers their writes run, to any depth; each key once, the door's
 * own other overloads included. `calleeReach` (the refusals on the chain) and the permission
 * register's readers (permission-register.ts: the tables a chain writes, the permissions it asks)
 * read the SAME chain: no second copy of these patterns anywhere (K1).
 */

/** The gate and the shell: door_context's refusals are the shared gate codes, never a line's. */
export const GATE_CALLEES = new Set(["door_context", "door_refuse", "door_refused"]);

/** Dynamic SQL: a body whose statements are built at run time cannot be read by name. */
export const DYNAMIC_SQL = /\bEXECUTE\s+(?!FUNCTION\b|PROCEDURE\b|ON\b)/i;

/** A live definition's header (`CREATE … AS $tag$`): its own name and argument types are no calls. */
const DEFINITION_HEADER = /^\s*CREATE\b[\s\S]*?\bAS\s+\$[A-Za-z0-9_]*\$/i;

export function codeOfBody(body: string): string {
  return body.replace(DEFINITION_HEADER, "");
}

/** A write to a table of schema public: its triggers run as part of the door. */
export const WRITTEN_TABLE =
  /\b(?:INSERT\s+INTO|UPDATE|DELETE\s+FROM)\s+(?:ONLY\s+)?(?:public\.)?"?([a-z_][a-z0-9_]*)"?(?![a-z0-9_."])/gi;

/** A name followed by an opening parenthesis: a call (or a keyword's list; the index keeps only functions). */
export const CALLED_NAME = /\b([a-z_][a-z0-9_]*)\s*\(/gi;

export type RowIndex = {
  byName: ReadonlyMap<string, readonly DoorRow[]>;
  /** The trigger functions bound to each table (DoorRow.on). */
  byTable: ReadonlyMap<string, readonly DoorRow[]>;
};

export function rowIndex(rows: readonly DoorRow[]): RowIndex {
  const byName = new Map<string, DoorRow[]>();
  const byTable = new Map<string, DoorRow[]>();
  for (const row of rows) {
    byName.set(row.name, [...(byName.get(row.name) ?? []), row]);
    for (const table of row.on ?? []) byTable.set(table, [...(byTable.get(table) ?? []), row]);
  }
  return { byName, byTable };
}

/** One body of a chain: its row, its text without the definition header, and how the walk reached it. */
export type ChainStep = {
  row: DoorRow;
  text: string;
  /** `door` for the door's own row; `call` when a body named it; `trigger` when a write ran it. */
  via: "door" | "call" | "trigger";
};

/**
 * The chain of `row`, the door's own row first, in the order the walk meets each body. `triggers: false`
 * follows the functions a body names only (the permission register's reach, DEC-538: a table a trigger
 * fills in turn is derived, not the door's own write).
 */
export function walkChain(row: DoorRow, index: RowIndex, triggers = true): ChainStep[] {
  const steps: ChainStep[] = [];
  const seen = new Set<string>([row.key]);
  const queue: ChainStep[] = [{ row, text: codeOfBody(row.body), via: "door" }];
  const follow = (callees: readonly DoorRow[] | undefined, via: "call" | "trigger") => {
    for (const callee of callees ?? []) {
      if (seen.has(callee.key)) continue;
      seen.add(callee.key);
      queue.push({ row: callee, text: codeOfBody(callee.body), via });
    }
  };
  for (let next = queue.shift(); next !== undefined; next = queue.shift()) {
    steps.push(next);
    for (const match of next.text.matchAll(CALLED_NAME)) {
      const name = (match[1] ?? "").toLowerCase();
      if (!GATE_CALLEES.has(name)) follow(index.byName.get(name), "call");
    }
    if (triggers)
      for (const match of next.text.matchAll(WRITTEN_TABLE))
        follow(index.byTable.get((match[1] ?? "").toLowerCase()), "trigger");
  }
  return steps;
}
