/**
 * Foundations 1 (DEC-333) — THE DOOR MANIFEST'S GRAMMAR. One line per
 * browser-callable function of schema public (every function `anon`,
 * `authenticated` or PUBLIC may EXECUTE in the migrations' last grant state,
 * trigger functions aside), hand-kept and double-entry: the line says what the
 * door OWES, the body's `door_context(...)` call carries the same literals, and
 * `scripts/check-doors.ts` fails on any disagreement — statically from the last
 * declarations (scripts/doors/catalogue.ts) and live from the catalogue of CI's
 * temporary backend (the smoke lane).
 *
 *   name(arg types) | class | roles | permission | step-up | dial | audit | country | acceptance | codes | reason
 *
 * - `name(arg types)` — the key as `regprocedure::text` prints it.
 * - `class` — owner | staff | public-door | public-reader | signed-in-reader |
 *   staff-reader | helper. The class fixes the gates owed.
 * - `roles` — `anon,authenticated` (public-door, public-reader; a helper a visitor's row
 *   policy calls) or `authenticated`.
 * - `permission` — `resource:action` (staff, staff-reader) or `-`. A door whose resource is its row's
 *   (cursor-stage3-x2: a case's desk, a decision's kind) names every one, in order, joined by `+`
 *   (`legal_requests+privacy_requests+support:work`), and its body asks one of RESOURCE_FUNCTIONS.
 * - `step-up` — `row` (the permission row decides), `none:<record>` (a recorded
 *   opt-out: DEC-336 allows the two of D129 and C2h, no third) or `-`.
 * - `dial` — the rate_dials action (every door has one, DEC-336) or `-` (a reader, a helper).
 *   A door that only closes what another door opened names a dial other than
 *   its opener's (DEC-380), so the exit is never rationed by the entry.
 *   The rule about a door that only closes what another opened is about a
 *   live state (a session, a hold) whose opener's dial rations it; a door
 *   that deletes, retires or unlinks a row of a catalogue is an edit and
 *   spends its family's dial.
 * - `audit` — the audit action the door writes, or `-`.
 * - `country` — `arg:<argument>` (the door takes a country: scope mode match),
 *   `row:<table.column>` (its target row carries one: match), `filter` (a list
 *   reader narrows by the caller's scope), `global` (configuration: only a
 *   global grant passes) or `-` (owner, public, helper: no staff scope).
 *   `arg:` names the country of the row the door writes or creates; an argument
 *   that is a new value for an existing row's country is not a scope, and such
 *   a door is `row:` or `global` (DEC-380).
 * - `acceptance` — the acceptance guard's class word (legal, account, staff,
 *   draft, signal, helper, guarded, takedown), `checks` for a door that names
 *   legal_acceptance_pending( or legal_certify( itself, or `-` (a reader).
 * - `codes` — every refusal code the door can answer besides the shared gate codes
 *   (door_context's): its body's own `door_refuse` literals and those of every function of
 *   schema public its body calls, followed transitively (judge.ts: callee-code-missing,
 *   cursor-bundle-7c), comma-separated, or `-`.
 * - `reason` — free text; required for `helper` (`policy <names>`, `invoker-chain`,
 *   `none[: caller <where>]`: the forms are written at HELPER_REASONS) and for every `none:` step-up. A helper's `policy <name>, <name>, …` names
 *   the standing row policies that call it (judge.ts: helper-reason-unproven). A reader off the
 *   gate is a `public-reader` whose reason is `public-data` (judge.ts: reader-off-gate).
 */

export const DOOR_CLASSES = [
  "owner",
  "staff",
  "public-door",
  "public-reader",
  "signed-in-reader",
  "staff-reader",
  "helper",
] as const;
export type DoorClass = (typeof DOOR_CLASSES)[number];

export const ACCEPTANCE_WORDS = [
  "legal",
  "account",
  "staff",
  "draft",
  "signal",
  "helper",
  "guarded",
  "takedown",
  "checks",
] as const;
export type AcceptanceWord = (typeof ACCEPTANCE_WORDS)[number];

/**
 * The first word of a `helper` line's reason (`line.reason.split(/[\s:]/)[0]`), and the form each
 * accepts (cursor-bundle-7a, finding 7; the judge is `helper-reason-unproven` in judge.ts):
 * - `policy <name>, <name>, …` — the helper is called by those standing row policies; every name
 *   must be a policy whose last state calls the helper, and at least one name is required (a bare
 *   `policy` fails: "the reason policy names no policy").
 * - `invoker-chain` — the browser role keeps EXECUTE on the helper only because an invoker-rights
 *   caller's chain runs it as that role; the reason takes no further words and the judge reads none.
 * - `none` — nothing else calls it by a policy or a door's chain; `none: caller <where> (<what>)`
 *   names the one outside caller (a source file), as in the route mechanism's staff question.
 */
export const HELPER_REASONS = ["policy", "invoker-chain", "none"] as const;

/** The classes door_context knows (`p_class`), by manifest class. */
export const CONTEXT_CLASS: Record<DoorClass, string | null> = {
  owner: "owner",
  staff: "staff",
  "public-door": "public",
  "public-reader": "public",
  "signed-in-reader": "reader",
  "staff-reader": "staff-reader",
  helper: null,
};

export type ScopeMode = "none" | "match" | "global" | "filter";

export type ManifestLine = {
  key: string;
  name: string;
  class: DoorClass;
  roles: Array<"anon" | "authenticated">;
  permission: { resource: string; action: string } | null;
  /** The resources of a door whose row names its resource, in order (`permission` is the first); empty for every other line. */
  rowResources: string[];
  /** An add-or-edit door (`<resource>:create+update`): `permission` is its create, and it also asks the resource's update. */
  alsoUpdate: boolean;
  stepUp: "row" | { none: string } | null;
  dial: string | null;
  audit: string | null;
  country:
    | { kind: "arg"; argument: string }
    | { kind: "row"; column: string }
    | { kind: "filter" }
    | { kind: "global" }
    | null;
  acceptance: AcceptanceWord | null;
  codes: string[];
  reason: string;
  line: number;
};

export type ManifestError = { line: number; what: string };

export type Manifest = { lines: Map<string, ManifestLine>; errors: ManifestError[] };

const KEY_ARGUMENT = /^[a-z][a-z0-9 _]*(?:\[\])*$/;
const PERMISSION = /^[a-z][a-z0-9_]*:[a-z][a-z0-9_]*$/;
/** The add-or-edit form: exactly `<resource>:create+update`, one resource. */
const CREATE_AND_UPDATE = /^[a-z][a-z0-9_]*:create\+update$/;
/** The row's-resource form: two or more resources in order, one action. */
const ROW_RESOURCES = /^[a-z][a-z0-9_]*(?:\+[a-z][a-z0-9_]*)+:[a-z][a-z0-9_]*$/;
/**
 * The functions a door may take its resource from, and what each answers to the doors that ask it
 * (DOORS-28 holds both to the migrations' own rows and text). No other expression is a resource:
 * `staff_desk_resource` answers the desks that hold letters (the standing desk's cases have doors
 * of their own), `ai_review_resource` the owner of the decision under review.
 */
export const RESOURCE_FUNCTIONS: Readonly<Record<string, readonly string[]>> = {
  staff_desk_resource: ["legal_requests", "privacy_requests", "support"],
  ai_review_resource: ["screening", "standing"],
};
const NAME_WORD = /^[a-z][a-z0-9_]*$/;
const CODE = /^[a-z][A-Za-z]*$/;

/** The scope mode a line's country column maps to (the body's `p_scope_mode`). */
export function scopeModeOf(line: Pick<ManifestLine, "country">): ScopeMode {
  if (line.country === null) return "none";
  if (line.country.kind === "filter") return "filter";
  if (line.country.kind === "global") return "global";
  return "match";
}

/** `name(arg,…)`: split on its parentheses and commas, each token tested whole (no nested quantifier). */
function keyWellFormed(key: string): boolean {
  const open = key.indexOf("(");
  if (open < 0 || !key.endsWith(")")) return false;
  const args = key.slice(open + 1, -1);
  if (!NAME_WORD.test(key.slice(0, open)) || args.includes("(") || args.includes(")")) return false;
  return args === "" || args.split(",").every((arg) => KEY_ARGUMENT.test(arg));
}

function parseLine(text: string, line: number): { value?: ManifestLine; error?: string } {
  const cells = text.split("|").map((cell) => cell.trim());
  if (cells.length !== 11) return { error: `expected eleven cells, found ${cells.length}` };
  const [key, cls, roles, permission, stepUp, dial, audit, country, acceptance, codes, reason] =
    cells as [
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
    ];
  if (!keyWellFormed(key)) return { error: `malformed key ${key}` };
  if (!(DOOR_CLASSES as readonly string[]).includes(cls)) return { error: `unknown class ${cls}` };
  const roleList = roles.split(",").map((role) => role.trim());
  if (
    roleList.some((role) => role !== "anon" && role !== "authenticated") ||
    new Set(roleList).size !== roleList.length
  )
    return { error: `malformed roles ${roles}` };
  let permissionValue: ManifestLine["permission"] = null;
  let alsoUpdate = false;
  let rowResources: string[] = [];
  if (ROW_RESOURCES.test(permission)) {
    const [resources = "", action = ""] = permission.split(":");
    rowResources = resources.split("+");
    const [first = ""] = rowResources;
    if ([...new Set(rowResources)].sort().join("+") !== resources)
      return { error: `malformed permission ${permission}: each resource once, in order` };
    permissionValue = { resource: first, action };
  } else if (permission !== "-") {
    alsoUpdate = permission.includes("+");
    const own = alsoUpdate ? permission.replace("+update", "") : permission;
    if (alsoUpdate ? !CREATE_AND_UPDATE.test(permission) : !PERMISSION.test(permission))
      return { error: `malformed permission ${permission}` };
    const [resource, action] = own.split(":") as [string, string];
    permissionValue = { resource, action };
  }
  let stepUpValue: ManifestLine["stepUp"] = null;
  if (stepUp === "row") stepUpValue = "row";
  else if (stepUp.startsWith("none:")) {
    const record = stepUp.slice(5);
    if (record === "") return { error: "a none: step-up names its record" };
    stepUpValue = { none: record };
  } else if (stepUp !== "-") return { error: `malformed step-up ${stepUp}` };
  if (dial !== "-" && !NAME_WORD.test(dial)) return { error: `malformed dial ${dial}` };
  if (audit !== "-" && !/^[a-z][A-Za-z0-9_.-]*$/.test(audit))
    return { error: `malformed audit ${audit}` };
  let countryValue: ManifestLine["country"] = null;
  if (country.startsWith("arg:")) {
    const argument = country.slice(4);
    if (!NAME_WORD.test(argument)) return { error: `malformed country ${country}` };
    countryValue = { kind: "arg", argument };
  } else if (country.startsWith("row:")) {
    const column = country.slice(4);
    if (!/^[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*$/.test(column))
      return { error: `malformed country ${country}` };
    countryValue = { kind: "row", column };
  } else if (country === "filter") countryValue = { kind: "filter" };
  else if (country === "global") countryValue = { kind: "global" };
  else if (country !== "-") return { error: `malformed country ${country}` };
  let acceptanceValue: ManifestLine["acceptance"] = null;
  if (acceptance !== "-") {
    if (!(ACCEPTANCE_WORDS as readonly string[]).includes(acceptance))
      return { error: `unknown acceptance ${acceptance}` };
    acceptanceValue = acceptance as AcceptanceWord;
  }
  const codeList = codes === "-" ? [] : codes.split(",").map((code) => code.trim());
  if (codeList.some((code) => !CODE.test(code))) return { error: `malformed codes ${codes}` };
  if (reason === "") return { error: "an empty reason cell" };
  const value: ManifestLine = {
    key,
    name: key.slice(0, key.indexOf("(")),
    class: cls as DoorClass,
    roles: roleList as Array<"anon" | "authenticated">,
    permission: permissionValue,
    rowResources,
    alsoUpdate,
    stepUp: stepUpValue,
    dial,
    audit: audit === "-" ? null : audit,
    country: countryValue,
    acceptance: acceptanceValue,
    codes: codeList,
    reason,
    line,
  };
  value.dial = dial === "-" ? null : dial;
  return { value };
}

/** The class-level rules a line obeys on its own (before any body is read). */
export function lineRuleErrors(line: ManifestLine): string[] {
  const errors: string[] = [];
  const isPublic = line.class === "public-door" || line.class === "public-reader";
  if (isPublic && !line.roles.includes("anon")) errors.push("a public line names anon");
  if (!isPublic && line.class !== "helper" && line.roles.includes("anon"))
    errors.push("only a public line or a helper names anon");
  const isStaff = line.class === "staff" || line.class === "staff-reader";
  if (isStaff && line.permission === null) errors.push("a staff line names its permission");
  if (!isStaff && line.permission !== null) errors.push("only a staff line names a permission");
  if (line.alsoUpdate && line.class !== "staff")
    errors.push("only a staff door adds or edits (create+update)");
  if (line.class === "staff" && line.stepUp === null)
    errors.push("a staff door's step-up is row or none:<record>");
  if (line.rowResources.length > 0 && line.stepUp !== null && line.stepUp !== "row")
    errors.push(
      "a door on its row's resource opts out of no step-up: each permission's row decides",
    );
  if (line.class !== "staff" && line.stepUp !== null)
    errors.push("only a staff door names a step-up");
  const isDoor = line.class === "owner" || line.class === "staff" || line.class === "public-door";
  if (isDoor && line.dial === null) errors.push("every door spends a dial (DEC-336)");
  if (!isDoor && line.dial !== null && line.class !== "helper")
    errors.push("a reader spends no dial");
  if (isStaff && line.country === null) errors.push("a staff line names its country scope");
  if (!isStaff && line.country !== null) errors.push("only a staff line names a country scope");
  if (line.class === "owner" || line.class === "staff") {
    if (line.acceptance === null) errors.push("a signed-in write door names its acceptance class");
  } else if (line.acceptance !== null && line.class !== "public-door" && line.class !== "helper")
    errors.push("only a write door names an acceptance class");
  if (line.class === "helper") {
    const word = line.reason.split(/[\s:]/)[0] ?? "";
    if (!(HELPER_REASONS as readonly string[]).includes(word))
      errors.push("a helper's reason starts with policy, invoker-chain or none");
  }
  if (line.stepUp !== null && line.stepUp !== "row" && line.reason === "-")
    errors.push("a none: step-up carries its reason");
  return errors;
}

/** Every line of a manifest text; malformed lines and duplicate keys are errors, never silently skipped. */
export function parseManifest(text: string): Manifest {
  const lines = new Map<string, ManifestLine>();
  const errors: ManifestError[] = [];
  text.split(/\r?\n/).forEach((content, index) => {
    const line = index + 1;
    if (!content.trim() || content.trimStart().startsWith("#")) return;
    const parsed = parseLine(content, line);
    if (parsed.value === undefined) {
      errors.push({ line, what: parsed.error ?? "malformed line" });
      return;
    }
    if (lines.has(parsed.value.key)) {
      errors.push({ line, what: `duplicate line for ${parsed.value.key}` });
      return;
    }
    for (const what of lineRuleErrors(parsed.value)) errors.push({ line, what });
    lines.set(parsed.value.key, parsed.value);
  });
  return { lines, errors };
}
