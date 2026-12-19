import type { Manifest } from "../doors/manifest";
import type { LastDeclaration } from "./migration-reader";

/**
 * THE NOTICE CENSUS (Stage 2 b10, DEC-490): one function writes a notice and its outbox rows
 * (`notify_emit`), the event list and the audit-action list are files the table is held to, and the
 * client's list equals the events file once it exists.
 */
export type Finding = { file: string; line: number; what: string };

export const EMIT = "notify_emit";
export const EVENTS_FILE = "scripts/notices/events.txt";
export const AUDIT_FILE = "scripts/notices/audit-actions.txt";
// S1187 (cursor-stage2-b12): beside the other conformance allowlists, so a Lovable lane can retire its lines
// (DEC-396), and in the kit's grammar (`key | reason | date`), so the expiry warning (DEC-512) reads it too.
export const ALLOW_FILE = "scripts/conformance/notice-events-allowlist.txt";
export const CLIENT_LIST = "src/lib/notice-events.ts";

const NOTICE_WRITE = /\bINSERT\s+INTO\s+(?:public\.)?(notices|notice_outbox)\b/i;
const EVENT = /^[a-z]+(?:\.[a-z_]+)+$/;
const PERMISSION = /^[a-z_]+:[a-z_]+$/;

/** The rows of a list file: its lines that are neither empty nor a comment, split on " | ". */
export function rowsOf(text: string): Array<{ line: number; cells: string[] }> {
  return text
    .split("\n")
    .map((raw, index) => ({ line: index + 1, raw: raw.trim() }))
    .filter(({ raw }) => raw !== "" && !raw.startsWith("#"))
    .map(({ line, raw }) => ({ line, cells: raw.split("|").map((cell) => cell.trim()) }));
}

/** Every function whose last declaration writes a notice or an outbox row and is not the emit. */
export function noticeWriters(last: ReadonlyMap<string, LastDeclaration>): Finding[] {
  const found: Finding[] = [];
  for (const [fn, declaration] of last) {
    if (fn === EMIT || declaration.computed === true) continue;
    const hit = NOTICE_WRITE.exec(declaration.body);
    if (hit !== null)
      found.push({
        file: declaration.file,
        line: 1,
        what: `${fn} writes ${hit[1]} outside ${EMIT}`,
      });
  }
  return found;
}

/** The events file's grammar: a sorted list of unique keys, a member without a permission, staff with one. */
export function eventLineErrors(text: string): Finding[] {
  const found: Finding[] = [];
  const rows = rowsOf(text);
  const keys = rows.map(({ cells }) => cells[0] ?? "");
  rows.forEach(({ line, cells }, index) => {
    const [event = "", audience = "", permission = ""] = cells;
    const say = (what: string) => found.push({ file: EVENTS_FILE, line, what });
    if (cells.length !== 3) say("not three cells");
    if (!EVENT.test(event)) say(`not an event key: ${event}`);
    if (keys.indexOf(event) !== index) say(`listed twice: ${event}`);
    if (index > 0 && (keys[index - 1] ?? "") > event) say(`not sorted: ${event}`);
    if (audience === "member") {
      if (permission !== "-") say(`a member event names a permission: ${event}`);
    } else if (audience === "staff") {
      if (!PERMISSION.test(permission)) say(`a staff event without a permission: ${event}`);
    } else say(`not an audience: ${audience}`);
  });
  return found;
}

/** The audit-actions file against the manifest: every screening audit action once, with yes or no and a reason. */
export function auditActionErrors(manifest: Manifest, text: string): Finding[] {
  const found: Finding[] = [];
  const rows = rowsOf(text);
  const listed = new Map<string, number>();
  rows.forEach(({ line, cells }, index) => {
    const [action = "", verdict = "", reason = ""] = cells;
    const say = (what: string) => found.push({ file: AUDIT_FILE, line, what });
    if (cells.length !== 3) say("not three cells");
    if (verdict !== "yes" && verdict !== "no") say(`neither yes nor no: ${action}`);
    if (reason === "") say(`no reason: ${action}`);
    if (listed.has(action)) say(`listed twice: ${action}`);
    if (index > 0 && (rows[index - 1]?.cells[0] ?? "") > action) say(`not sorted: ${action}`);
    listed.set(action, line);
  });
  const inManifest = new Set<string>();
  for (const door of manifest.lines.values())
    if (door.audit !== null && door.audit.startsWith("screening.")) inManifest.add(door.audit);
  for (const action of [...inManifest].sort())
    if (!listed.has(action))
      found.push({ file: AUDIT_FILE, line: 1, what: `the manifest's ${action} has no line` });
  for (const [action, line] of listed)
    if (!inManifest.has(action))
      found.push({ file: AUDIT_FILE, line, what: `no door of the manifest audits ${action}` });
  return found;
}

/** The event keys a client list names: every string literal of the file that has an event's form. */
export function clientEvents(text: string): string[] {
  return [...text.matchAll(/["'`]([a-z]+(?:\.[a-z_]+)+)["'`]/g)].map((hit) => hit[1] ?? "").sort();
}

/**
 * INC-1675 (cursor-stage3-b2, ruling 5): an event whose database row lands before its list lines and
 * words. An allowlist line whose key is an event name (not a file) names such an event, read by the
 * browser tests that compare the tables with the events file; CF-NTC-4 holds each line to its reason,
 * its end date and its event's absence from the events file.
 */
export function pendingEvents(allowText: string): string[] {
  return rowsOf(allowText)
    .map(({ cells }) => cells[0] ?? "")
    .filter((key) => EVENT.test(key));
}

export function pendingEventErrors(
  eventsText: string,
  allowText: string,
  today: string,
): Finding[] {
  const listed = new Set(rowsOf(eventsText).map(({ cells }) => cells[0] ?? ""));
  const found: Finding[] = [];
  for (const { line, cells } of rowsOf(allowText)) {
    const key = cells[0] ?? "";
    if (!EVENT.test(key)) continue;
    const until = /^(\d{4}-\d{2}-\d{2})$/.exec(cells[2] ?? "")?.[1];
    if ((cells[1] ?? "") === "" || until === undefined)
      found.push({ file: ALLOW_FILE, line, what: `${key}: no reason or no end date` });
    else if (until < today)
      found.push({ file: ALLOW_FILE, line, what: `${key}: the allowance ended ${until}` });
    if (listed.has(key))
      found.push({ file: ALLOW_FILE, line, what: `${key} is in ${EVENTS_FILE}: remove its line` });
  }
  return found;
}

/**
 * The client's list against the events file. While the client's list does not exist, the allowance
 * line must stand and be in date; once it exists, the line must be gone and the two lists equal.
 */
export function clientListErrors(
  eventsText: string,
  allowText: string,
  clientText: string | null,
  today: string,
): Finding[] {
  const found: Finding[] = [];
  const allowance = rowsOf(allowText).find(({ cells }) => cells[0] === CLIENT_LIST);
  if (clientText === null) {
    if (allowance === undefined)
      return [{ file: ALLOW_FILE, line: 1, what: `${CLIENT_LIST} is absent and has no allowance` }];
    const until = /^(\d{4}-\d{2}-\d{2})$/.exec(allowance.cells[2] ?? "")?.[1];
    if ((allowance.cells[1] ?? "") === "" || until === undefined)
      found.push({ file: ALLOW_FILE, line: allowance.line, what: "no reason or no end date" });
    else if (until < today)
      found.push({ file: ALLOW_FILE, line: allowance.line, what: `the allowance ended ${until}` });
    return found;
  }
  if (allowance !== undefined)
    found.push({
      file: ALLOW_FILE,
      line: allowance.line,
      what: `${CLIENT_LIST} exists: remove its line`,
    });
  const wanted = rowsOf(eventsText).map(({ cells }) => cells[0] ?? "");
  const got = new Set(clientEvents(clientText));
  for (const event of wanted)
    if (!got.has(event)) found.push({ file: CLIENT_LIST, line: 1, what: `no entry for ${event}` });
  for (const event of got)
    if (!wanted.includes(event))
      found.push({ file: CLIENT_LIST, line: 1, what: `${event} is not in ${EVENTS_FILE}` });
  return found;
}
