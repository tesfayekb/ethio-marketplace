import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { parseManifest } from "../doors/manifest";
import type { DoorRow } from "../doors/rows";
import { TREE_SCAN_MS } from "./kit";
import { readLines } from "./market-columns";
import {
  HOOKS_FILE,
  HOOK_CLASSES,
  doorSubject,
  hookFindings,
  routeSubject,
  routesOf,
  treeInput,
  type HookInput,
} from "./screening-hooks";

/**
 * CF-SHK-1…8 (Stage 2, the base; DEC-458) — the screening-hook census. The list is
 * `scripts/conformance/screening-hooks.txt`, read here by its own line reader (`readLines`), never the
 * kit's `readAllowlist`. CF-SHK-1 reads the tree; the others plant what the census must refuse.
 */

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

const row = (key: string, body: string, over: Partial<DoorRow> = {}): DoorRow => ({
  key,
  name: key.slice(0, key.indexOf("(")),
  volatility: "v",
  definer: true,
  anon: false,
  authenticated: true,
  trigger: false,
  where: "planted",
  body,
  ...over,
});

const MANIFEST = [
  "e2e_planted_owner(uuid) | owner | authenticated | - | - | revise | - | - | draft | - | -",
  "e2e_planted_reader(uuid) | signed-in-reader | authenticated | - | - | - | - | - | - | - | -",
].join("\n");

const doorsOf = (text: string) => [...parseManifest(text).lines.values()];

/** One owner door whose body writes the planted table, whose trigger calls the enqueue. */
const ROWS: DoorRow[] = [
  row(
    "e2e_planted_owner(uuid)",
    "BEGIN PERFORM public.screening_posting_gate(auth.uid()); UPDATE public.e2e_planted SET x = 1; END",
  ),
  row(
    "e2e_planted_trigger()",
    "BEGIN PERFORM public.screening_enqueue('listing', NEW.id); RETURN NEW; END",
    {
      trigger: true,
      authenticated: false,
      on: ["e2e_planted"],
    },
  ),
  row("screening_enqueue(text,uuid)", "BEGIN RETURN NULL; END", { authenticated: false }),
  row("screening_posting_gate(uuid)", "BEGIN RETURN; END", { authenticated: false }),
];

const planted = (over: Partial<HookInput> = {}, lines = "") =>
  ({
    lines: readLines(
      lines === "" ? "door#e2e_planted_owner(uuid) | hook | the planted door" : lines,
    ),
    doors: doorsOf(MANIFEST),
    rows: ROWS,
    routes: [],
    writers: [],
    ...over,
  }) satisfies HookInput;

const kinds = (input: HookInput) => hookFindings(input).map((f) => `${f.kind} ${f.key}`);

describe("the screening-hook census (DEC-458)", () => {
  it(
    `CF-SHK-1 the tree: every door a member or a visitor calls and every write route has exactly one line in ${HOOKS_FILE}, and each line is true`,
    { timeout: TREE_SCAN_MS },
    () => {
      const input = treeInput(ROOT);
      expect(
        input.doors.filter((d) => d.class === "owner" || d.class === "public-door").length,
      ).toBeGreaterThan(20);
      expect(input.routes.length).toBeGreaterThan(10);
      expect(kinds(input)).toEqual([]);
      // the list holds only the five classes
      const classes = new Set(
        readLines(readFileSync(join(ROOT, HOOKS_FILE), "utf8")).map((line) => line.cls),
      );
      for (const cls of classes) expect(HOOK_CLASSES as readonly string[]).toContain(cls);
    },
  );

  it("CF-SHK-2 planted: a door that is classed and reaches the enqueue through its trigger is clean", () => {
    expect(kinds(planted())).toEqual([]);
  });

  it("CF-SHK-3 planted: an owner door with no line is named", () => {
    expect(kinds(planted({ lines: [] }))).toEqual([
      `unlisted ${doorSubject("e2e_planted_owner(uuid)")}`,
    ]);
    // a reader is not a subject
    expect(
      kinds(planted({ lines: readLines("door#e2e_planted_owner(uuid) | no-content | a reader") })),
    ).toEqual([]);
  });

  it("CF-SHK-4 planted: a hook line whose chain does not reach the enqueue is named", () => {
    const unreached = ROWS.map((r) => (r.trigger ? { ...r, on: ["e2e_other"] } : r));
    expect(kinds(planted({ rows: unreached }))).toEqual([
      `hook-unreached ${doorSubject("e2e_planted_owner(uuid)")}`,
    ]);
    // the same door classed no-content claims nothing, so nothing is unreached
    expect(
      kinds(
        planted({ rows: unreached }, "door#e2e_planted_owner(uuid) | no-content | stores nothing"),
      ),
    ).toEqual([]);
  });

  it("CF-SHK-9 planted: a hook or at-publish door whose chain does not reach the posting gate is named (Part D); a no-content door claims nothing", () => {
    const ungated = ROWS.map((r) =>
      r.name === "e2e_planted_owner"
        ? { ...r, body: "BEGIN UPDATE public.e2e_planted SET x = 1; END" }
        : r,
    );
    const subject = doorSubject("e2e_planted_owner(uuid)");
    // the gate is named in a comment only: no call, so it is not reached
    const commented = ROWS.map((r) =>
      r.name === "e2e_planted_owner"
        ? {
            ...r,
            body: "BEGIN /* screening_posting_gate */ UPDATE public.e2e_planted SET x = 1; END",
          }
        : r,
    );
    expect(kinds(planted({ rows: ungated }))).toEqual([`gate-unreached ${subject}`]);
    expect(kinds(planted({ rows: commented }))).toEqual([`gate-unreached ${subject}`]);
    expect(
      kinds(planted({ rows: ungated }, "door#e2e_planted_owner(uuid) | at-publish | a draft")),
    ).toEqual([`gate-unreached ${subject}`]);
    expect(
      kinds(
        planted({ rows: ungated }, "door#e2e_planted_owner(uuid) | no-content | stores nothing"),
      ),
    ).toEqual([]);
  });

  it("CF-SHK-5 planted: a writer into screening a browser role may run is named unless its line is hook", () => {
    const own = "door#e2e_planted_owner(uuid) | at-publish | a draft";
    expect(kinds(planted({ writers: ["e2e_planted_owner"] }, own))).toEqual([
      `writer-unhooked ${doorSubject("e2e_planted_owner(uuid)")}`,
    ]);
    expect(kinds(planted({ writers: ["e2e_planted_owner"] }))).toEqual([]);
    // a writer no browser role may run (a retired door) needs no line
    const closed = ROWS.map((r) =>
      r.name === "e2e_planted_owner" ? { ...r, authenticated: false } : r,
    );
    expect(kinds(planted({ writers: ["e2e_planted_owner"], rows: closed }, own))).toEqual([]);
  });

  it("CF-SHK-6 planted: a stale line, a duplicate line and a class that is not one of the five are named", () => {
    const text = [
      "door#e2e_planted_owner(uuid) | hook | the planted door",
      "door#e2e_gone(uuid) | no-content | a door that left",
    ].join("\n");
    expect(kinds(planted({}, text))).toEqual([`stale-line ${doorSubject("e2e_gone(uuid)")}`]);
    const dup = [
      "door#e2e_planted_owner(uuid) | hook | one",
      "door#e2e_planted_owner(uuid) | hook | two",
    ].join("\n");
    expect(kinds(planted({}, dup))).toEqual([
      `duplicate-line ${doorSubject("e2e_planted_owner(uuid)")}`,
    ]);
    expect(kinds(planted({}, "door#e2e_planted_owner(uuid) | maybe | not a class"))).toEqual([
      `bad-class ${doorSubject("e2e_planted_owner(uuid)")}`,
    ]);
  });

  it("CF-SHK-7 planted: an own-path or later line that names no decision is named; one that names it is not", () => {
    for (const cls of ["own-path", "later"])
      expect(kinds(planted({}, `door#e2e_planted_owner(uuid) | ${cls} | because`))).toEqual([
        `no-decision ${doorSubject("e2e_planted_owner(uuid)")}`,
      ]);
    for (const cls of ["own-path", "later"])
      expect(
        kinds(planted({}, `door#e2e_planted_owner(uuid) | ${cls} | recorded by DEC-458`)),
      ).toEqual([]);
  });

  it("CF-SHK-8 planted: a write route with no line is named, a hook route must call a hook door, and a route outside the write methods is no subject", () => {
    const route = (source: string) => [{ path: "src/routes/api/e2e/planted.ts", source }];
    const subject = routeSubject("src/routes/api/e2e/planted.ts");
    const door = "door#e2e_planted_owner(uuid) | hook | the planted door";
    expect(kinds(planted({ routes: route("POST: defineRoute({})") }, door))).toEqual([
      `unlisted ${subject}`,
    ]);
    expect(
      kinds(
        planted(
          { routes: route("POST: x; await rpc('e2e_planted_owner')") },
          `${door}\n${subject} | hook | calls it`,
        ),
      ),
    ).toEqual([]);
    // the name only in a comment is no call
    expect(
      kinds(
        planted(
          { routes: route("POST: x; // e2e_planted_owner") },
          `${door}\n${subject} | hook | calls it`,
        ),
      ),
    ).toEqual([`hook-unreached ${subject}`]);
    // the tree's route reader takes a handler key, not a word in a comment
    const found = routesOf(ROOT).map((r) => r.path);
    expect(found).toContain("src/routes/api/listings/publish.ts");
    expect(found.some((path) => path.includes("/admin/"))).toBe(false);
    expect(found.some((path) => path.endsWith(".test.ts"))).toBe(false);
  });
});
