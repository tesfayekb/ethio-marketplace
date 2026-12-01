import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { TREE_SCAN_MS } from "../conformance/kit";
import { rowIndex } from "./chain";
import { parseManifest } from "./manifest";
import {
  REGISTER_FILE,
  literalAsks,
  parseRegister,
  registerFindings,
  subjectOf,
  type RegisterEvidence,
} from "./permission-register";
import { declaredRegisterEvidence } from "./register-evidence";
import type { DoorRow } from "./rows";

/**
 * CF-REGISTER-1…5 (cursor bundle C9, Part B; DEC-538) — the permission register's reader and the one
 * walk it shares. Each kind's plant is check-doors.ts's self-test (DOORS-1); these prove the reading.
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

const STAFF =
  "e2e_planted_staff(uuid) | staff | authenticated | listings:review | row | staff_moderation | - | global | staff | - | -";
const DOOR = (work: string) =>
  `BEGIN v_ctx := public.door_context('staff', 'listings', 'review', 'staff_moderation', NULL, 'global'); ${work} RETURN '{}'::jsonb; END`;
const REGISTER = ["e2e_p_mine | listings | planted", "e2e_p_theirs | other | planted"];
const evidence = (lines: string[] = []): RegisterEvidence => ({
  text: [...REGISTER, ...lines].join("\n"),
  tables: new Set(["e2e_p_mine", "e2e_p_theirs"]),
  resources: new Set(["listings", "other"]),
});
const kindsOf = (rows: DoorRow[], lines: string[] = []) =>
  registerFindings(evidence(lines), rows, parseManifest(STAFF), rowIndex(rows)).map(
    (finding) => `${finding.kind} ${finding.key}`,
  );

describe("the permission register (DEC-538)", () => {
  it(
    "CF-REGISTER-1 the register file reads whole: no line the grammar refuses, one line per table of the tree",
    { timeout: TREE_SCAN_MS },
    () => {
      const tree = declaredRegisterEvidence(ROOT);
      const register = parseRegister(tree.text);
      expect(register.errors).toEqual([]);
      expect([...register.tables.keys()].sort()).toEqual([...tree.tables].sort());
      expect(REGISTER_FILE).toBe("scripts/doors/permission-register.txt");
    },
  );

  it("CF-REGISTER-2 every exception line has its cells; a line that has not is an error, never skipped", () => {
    const bad = [
      "effect | door",
      "effect | door | table | ",
      "reader | door",
      "reference | door | not-a-permission | why",
      "also | door | a:b | nokind | why",
      "also | door | a:b | gate",
      "verb | door | why | extra",
      "table_only | owner",
      "Bad-Name | owner | note",
    ];
    for (const line of bad) expect(parseRegister(line).errors.length, line).toBe(1);
    expect(parseRegister(`${REGISTER[0]}\n${REGISTER[0]}`).errors.length).toBe(1);
    expect(parseRegister("# a comment\n\n").errors).toEqual([]);
  });

  it("CF-REGISTER-3 a literal permission ask is read whatever its first argument is written", () => {
    const body = [
      "has_permission(auth.uid(), 'translations', 'manage')",
      "has_permission(v_uid, 'listings', 'view')",
      "has_permission_scoped(v_staff, 'countries', 'update', NULL, 'x')",
      "require_step_up_if_needed('categories', 'restructure')",
      "has_permission(v_uid, v_resource, 'view')",
      "has_permission(v_uid, 'a', v_action)",
    ].join("; ");
    expect(literalAsks(body)).toEqual([
      { fn: "has_permission", permission: "translations:manage" },
      { fn: "has_permission", permission: "listings:view" },
      { fn: "has_permission_scoped", permission: "countries:update" },
      { fn: "require_step_up_if_needed", permission: "categories:restructure" },
    ]);
  });

  it("CF-REGISTER-4 the first subject word of a reader's name decides whose rows it names", () => {
    expect(subjectOf("admin_list_attribute_categories")).toBe("attributes");
    expect(subjectOf("admin_name_check_list")).toBe("name_checks");
    expect(subjectOf("admin_job_health")).toBe("operations");
    expect(subjectOf("admin_ping")).toBeNull();
  });

  it("CF-REGISTER-5 the chain is the functions a body names: a table a trigger fills is derived, a computed body is named unread", () => {
    const helper = row("e2e_p_helper()", "BEGIN INSERT INTO public.e2e_p_theirs VALUES (1); END");
    const viaCall = row("e2e_planted_staff(uuid)", DOOR("PERFORM public.e2e_p_helper();"));
    expect(kindsOf([viaCall, helper])).toEqual([
      "door-writes-unowned e2e_planted_staff e2e_p_theirs",
    ]);
    // The same write reached only by a trigger on a table the door writes is not the door's own.
    const filler = row("e2e_p_fill()", "BEGIN INSERT INTO public.e2e_p_theirs VALUES (1); END", {
      trigger: true,
      on: ["e2e_p_mine"],
    });
    const viaTrigger = row(
      "e2e_planted_staff(uuid)",
      DOOR("INSERT INTO public.e2e_p_mine VALUES (1);"),
    );
    expect(kindsOf([viaTrigger, filler])).toEqual([]);
    // A body rebuilt when the migrations apply is read only in part: named, its text not counted.
    const rebuilt = row("e2e_p_plan()", "BEGIN INSERT INTO public.e2e_p_theirs VALUES (1); END", {
      computed: true,
    });
    const viaRebuilt = row("e2e_planted_staff(uuid)", DOOR("PERFORM public.e2e_p_plan();"));
    expect(kindsOf([viaRebuilt, rebuilt])).toEqual([
      "chain-writes-unread e2e_planted_staff e2e_p_plan",
    ]);
    // An effect line makes the write the door's own, and a line nothing needs is stale.
    const effect = "effect | e2e_planted_staff | e2e_p_theirs | planted";
    expect(kindsOf([viaCall, helper], [effect])).toEqual([]);
    expect(kindsOf([viaTrigger, filler], [effect])).toEqual([
      `register-line-stale effect e2e_planted_staff e2e_p_theirs`,
    ]);
  });
});
