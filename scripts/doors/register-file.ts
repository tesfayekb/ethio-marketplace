/**
 * The permission register file's grammar (cursor bundle C9, DEC-538): its lines read into tables, effects, readers,
 * references, also-lines and verbs, a line the grammar cannot read an error (permission-register.ts judges them).
 */

export const REGISTER_FILE = "scripts/doors/permission-register.txt";

export const ALSO_KINDS = ["gate", "enrich", "step"] as const;
export type AlsoKind = (typeof ALSO_KINDS)[number];

export type Placed<T> = T & { line: number };

export type Register = {
  tables: Map<string, Placed<{ owner: string }>>;
  effects: Map<string, Placed<{ door: string; table: string }>>;
  readers: Map<string, Placed<{ door: string }>>;
  references: Map<string, Placed<{ door: string; asks: string }>>;
  also: Map<string, Placed<{ door: string; permission: string; kind: AlsoKind }>>;
  verbs: Map<string, Placed<{ door: string }>>;
  errors: Array<{ line: number; what: string }>;
};

const NAME = /^[a-z][a-z0-9_]*$/;
const PERMISSION = /^[a-z][a-z0-9_]*:[a-z][a-z0-9_]*$/;
/** The cells each exception line carries, its reason (or when) included. */
const SHAPES = new Map([
  ["effect", 4],
  ["reader", 3],
  ["reference", 4],
  ["also", 5],
  ["verb", 3],
]);

/** Every line of the register; a line the grammar cannot read is an error, never skipped. */
export function parseRegister(text: string): Register {
  const register: Register = {
    tables: new Map(),
    effects: new Map(),
    readers: new Map(),
    references: new Map(),
    also: new Map(),
    verbs: new Map(),
    errors: [],
  };
  text.split(/\r?\n/).forEach((content, index) => {
    const line = index + 1;
    if (!content.trim() || content.trimStart().startsWith("#")) return;
    const cells = content.split("|").map((cell) => cell.trim());
    const head = cells[0] ?? "";
    const fail = (what: string) => register.errors.push({ line, what });
    const want = SHAPES.get(head);
    if (want === undefined) {
      if (cells.length !== 3 || !NAME.test(head) || !NAME.test(cells[1] ?? ""))
        return fail("a table line is `table | owner | note`");
      if (register.tables.has(head)) return fail(`${head} is on two lines`);
      register.tables.set(head, { owner: cells[1] ?? "", line });
      return;
    }
    if (cells.length !== want || cells.slice(1).some((cell) => cell === ""))
      return fail(`a ${head} line has ${want} non-empty cells`);
    const door = cells[1] ?? "";
    if (!NAME.test(door)) return fail(`${head} names no door`);
    if (head === "effect") {
      const table = cells[2] ?? "";
      register.effects.set(`${door} ${table}`, { door, table, line });
    } else if (head === "reader") register.readers.set(door, { door, line });
    else if (head === "verb") register.verbs.set(door, { door, line });
    else if (head === "reference") {
      const asks = cells[2] ?? "";
      if (!PERMISSION.test(asks)) return fail("reference asks `resource:action`");
      register.references.set(door, { door, asks, line });
    } else {
      const permission = cells[2] ?? "";
      const kind = ALSO_KINDS.find((candidate) => candidate === cells[3]);
      if (!PERMISSION.test(permission) || kind === undefined)
        return fail("also names `resource:action` and a kind: gate, enrich or step");
      register.also.set(`${door} ${permission} ${kind}`, { door, permission, kind, line });
    }
  });
  return register;
}

export type RegisterEvidence = {
  /** The register file's text. */
  text: string;
  /** The tables of schema public the migrations leave. */
  tables: ReadonlySet<string>;
  /** The resources the migrations seed. */
  resources: ReadonlySet<string>;
};
