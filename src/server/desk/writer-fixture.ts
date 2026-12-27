import type { Admin } from "@/server/jobs/job-core";

/**
 * Cursor stage 3 x4 — the desk writer's tests' own service client: tables held in memory with the
 * filters the desk's reads use, and the functions a test answers. Test-only (no page and no server
 * path imports it). A function a test does not answer is an error, so a new call is seen.
 */
export type FakeRow = Record<string, unknown>;
export type FakeCall = { name: string; args: Record<string, unknown> };
type Answer = (args: Record<string, unknown>) => unknown;
/** A function's refusal, as the client would answer it. */
export class Refused {
  constructor(readonly message: string) {}
}

function compare(a: unknown, b: unknown): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  const [x, y] = [String(a), String(b)];
  return x < y ? -1 : x > y ? 1 : 0;
}

function query(held: FakeRow[]) {
  let rows = [...held];
  const keep = (test: (row: FakeRow) => boolean) => {
    rows = rows.filter(test);
    return chain;
  };
  const chain = {
    select: () => chain,
    eq: (column: string, value: unknown) => keep((row) => row[column] === value),
    is: (column: string, value: unknown) => keep((row) => row[column] === value),
    not: (column: string) => keep((row) => row[column] !== null),
    lte: (column: string, value: unknown) => keep((row) => compare(row[column], value) <= 0),
    gt: (column: string, value: unknown) => keep((row) => compare(row[column], value) > 0),
    order: (column: string, how?: { ascending?: boolean }) => {
      const way = how?.ascending === false ? -1 : 1;
      rows.sort((a, b) => compare(a[column], b[column]) * way);
      return chain;
    },
    limit: (count: number) => {
      rows = rows.slice(0, count);
      return chain;
    },
    maybeSingle: async () => ({ data: rows[0] ?? null, error: null }),
    then: <T>(done: (answer: { data: FakeRow[]; error: null }) => T) =>
      Promise.resolve({ data: rows, error: null }).then(done),
  };
  return chain;
}

export function fakeDesk(tables: Record<string, FakeRow[]>, answers: Record<string, Answer>) {
  const calls: FakeCall[] = [];
  const admin: Admin = {
    from: (table: string) => query(tables[table] ?? []),
    rpc: async (name: string, args: Record<string, unknown>) => {
      calls.push({ name, args });
      const answer = answers[name];
      if (answer === undefined) return { data: null, error: { message: `unanswered ${name}` } };
      const data = answer(args);
      return data instanceof Refused
        ? { data: null, error: { message: data.message } }
        : { data, error: null };
    },
  } as never;
  const sent = (name: string) =>
    calls.filter((call) => call.name === name).map((call) => call.args);
  return { admin, calls, sent };
}
