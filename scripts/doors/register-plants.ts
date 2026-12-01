import type { RegisterEvidence, RegisterKind } from "./permission-register";
import type { DoorRow } from "./rows";

/**
 * The permission register's planted fixtures (cursor bundle C9, DEC-334): a clean staff door and
 * register, then each kind on its own bypass — the clean pair changed in the one place that kind
 * judges. check-doors.ts joins them to `plantedCases`, handing in its own row builder and shell body
 * (one of each, never a copy).
 */

export type PlantKit = {
  row: (over: Partial<DoorRow> & Pick<DoorRow, "key" | "body">) => DoorRow;
  /** A shell body (`door_context(<ctx>)` then `work`). */
  shell: (ctx: string, work?: string) => string;
};

export type RegisterPlant = {
  kind: RegisterKind | "clean";
  rows: DoorRow[];
  manifest: string;
  permissionRegister: RegisterEvidence;
};

const CTX = "'staff', 'listings', 'review', 'staff_moderation', NULL, 'global'";
const DOOR =
  "e2e_planted_staff(uuid) | staff | authenticated | listings:review | row | staff_moderation | - | global | staff | - | -";
const READER = (name: string, permission: string) =>
  `${name}(uuid) | staff-reader | authenticated | ${permission} | - | - | - | global | staff | - | -`;
const WORK = [
  "INSERT INTO public.e2e_p_mine VALUES (1);",
  "INSERT INTO public.e2e_p_theirs VALUES (1);",
  "IF public.has_permission(auth.uid(), 'other', 'view') THEN NULL; END IF;",
].join(" ");
const TABLES = [
  "e2e_p_mine | listings | planted",
  "e2e_p_theirs | other | planted",
  "e2e_p_shared | shared | planted",
];
const LINES = [
  "effect | e2e_planted_staff | e2e_p_theirs | planted",
  "also | e2e_planted_staff | other:view | gate | planted",
];

export function plantedRegisterCases(kit: PlantKit): RegisterPlant[] {
  const evidence = (lines: string[], over: Partial<RegisterEvidence> = {}): RegisterEvidence => ({
    text: [...TABLES, ...lines].join("\n"),
    tables: new Set(["e2e_p_mine", "e2e_p_theirs", "e2e_p_shared"]),
    resources: new Set(["listings", "other"]),
    ...over,
  });
  const door = (work: string, key = "e2e_planted_staff(uuid)") =>
    kit.row({ key, body: kit.shell(CTX, work) });
  const staff = (kind: RegisterPlant["kind"], over: Partial<RegisterPlant>): RegisterPlant => ({
    kind,
    rows: [door(WORK)],
    manifest: DOOR,
    permissionRegister: evidence(LINES),
    ...over,
  });
  const readerPlant = (name: string, permission: string, lines: string[], kind: RegisterKind) =>
    staff(kind, {
      rows: [kit.row({ key: `${name}(uuid)`, body: kit.shell(CTX, "") })],
      manifest: READER(name, permission),
      permissionRegister: evidence(lines),
    });
  return [
    staff("clean", {}),
    staff("register-table-missing", {
      permissionRegister: evidence(LINES, {
        tables: new Set(["e2e_p_mine", "e2e_p_theirs", "e2e_p_shared", "e2e_p_third"]),
      }),
    }),
    staff("register-table-gone", {
      permissionRegister: evidence([...LINES, "e2e_p_gone | listings | planted"]),
    }),
    staff("register-owner-unknown", {
      permissionRegister: evidence(LINES, { resources: new Set(["listings"]) }),
    }),
    staff("register-malformed", { permissionRegister: evidence([...LINES, "effect | broken"]) }),
    staff("door-writes-unowned", { permissionRegister: evidence(LINES.slice(1)) }),
    staff("reference-not-held", {
      permissionRegister: evidence([
        ...LINES,
        "reference | e2e_planted_staff | other:view | planted",
      ]),
    }),
    staff("chain-asks-further", { permissionRegister: evidence(LINES.slice(0, 1)) }),
    staff("register-line-stale", {
      permissionRegister: evidence([...LINES, "verb | e2e_planted_staff | planted"]),
    }),
    staff("chain-writes-unread", {
      rows: [door(`${WORK} EXECUTE format('DELETE FROM %I', v_table);`)],
    }),
    staff("door-verb-off-act", {
      rows: [door(WORK, "e2e_planted_delete(uuid)")],
      manifest: DOOR.replace("e2e_planted_staff", "e2e_planted_delete"),
      permissionRegister: evidence(
        LINES.map((line) => line.replace("e2e_planted_staff", "e2e_planted_delete")),
      ),
    }),
    readerPlant("e2e_planted_reader", "listings:review", [], "reader-asks-not-view"),
    readerPlant("e2e_planted_job_reader", "listings:view", [], "reader-names-other"),
  ];
}
