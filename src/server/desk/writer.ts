import { z } from "zod";

import { uuid } from "@/lib/schemas/primitives";
import { aiCall, taskStamp } from "@/server/ai/gateway";
import { caseAsked, withoutLinks } from "@/server/desk/assistant";
import { writerSources, type WriterSource } from "@/server/desk/writer-sources";
import type { Admin, MayClaim } from "@/server/jobs/job-core";

/**
 * Cursor stage 3 x4 (contract 4, DEC-738, DEC-497) — THE DESK WRITER'S STEP of the minute job, the
 * one caller of `desk_write` and `desk_write_check`. It claims at most two drafts, and only as many
 * as have the deadlines of both calls left in the run's lease. For each: the sources
 * (writer-sources.ts), one call that writes an answer or says it cannot, and one that checks it
 * against the sources it named. The database keeps the end and decides whether an answer is sent
 * (`desk_write_record`); this file writes no word to anyone. A call that failed is tried again, up
 * to three times; an answer code or the model cannot use is handed to a person. A read or function
 * failure THROWS. The answer is counts only.
 * Cursor stage 3 x6 (contract 2, INC-1783): when the model names a whole Help answer, the reply is
 * that answer's own words (CF-DWR-6), and the check is asked only whether they respond.
 */
const PATH = "/api/public/jobs/screening-run";
export const WRITE_BATCH = 2;

export type WriterCounts = { written: number; handed: number; failed: number };

const Draft = z.object({
  id: uuid,
  claim: uuid,
  // the case of a request's draft; null for a practice question
  request: uuid.nullable(),
  subject: z.string().nullable(),
  letter: z.string(),
  language: z.string().nullable(),
  country: z.string().nullable(),
  person: uuid.nullable(),
});
type Draft = z.infer<typeof Draft>;
const State = z.enum(["stale", "waiting", "left", "handed", "ready", "sent"]);

type Why = "cannot" | "unsupported" | "harm" | "unusable" | "language";
type End =
  | { outcome: "failed" }
  | { outcome: "handed"; why: Why }
  | { outcome: "ready"; text: string; sources: { kind: string; key: string }[] };

/** Both tasks' versions and models: the bar's reviews count for this stamp alone. */
export function writerStamp(): string {
  return (["desk_write", "desk_write_check"] as const)
    .map((id) => {
      const stamp = taskStamp(id);
      return `${stamp.task}@${stamp.version}:${stamp.model}`;
    })
    .join("+")
    .slice(0, 200);
}

/** A call that answered nothing usable goes to a person; one that did not answer is tried again. */
function unanswered(reason: string): End {
  return reason === "unusableAnswer" || reason === "providerBlocked"
    ? { outcome: "handed", why: "unusable" }
    : { outcome: "failed" };
}

/** The named sources, one entry for each kind and key. */
function namedBy(numbers: number[], sources: WriterSource[]): WriterSource[] {
  return [...new Set(numbers)].sort((a, b) => a - b).flatMap((number) => sources[number - 1] ?? []);
}

/** The first whole Help answer in the model's own order; null when it names none. */
function firstWhole(
  numbers: number[],
  sources: WriterSource[],
): (WriterSource & { ownWords: string }) | null {
  for (const number of numbers) {
    const source = sources[number - 1];
    if (source?.ownWords !== undefined) return { ...source, ownWords: source.ownWords };
  }
  return null;
}

function kindsAndKeys(named: WriterSource[]): { kind: string; key: string }[] {
  const seen = new Map(named.map(({ kind, key }) => [`${kind}:${key}`, { kind, key }]));
  return [...seen.values()];
}

async function write(admin: Admin, row: Draft, run: { cutSaid: boolean }): Promise<End> {
  if (row.language === null) return { outcome: "handed", why: "language" };
  const answerRead = row.request === null ? null : (await caseAsked(admin, row.request)).answerRead;
  const sources = await writerSources(
    admin,
    { person: row.person, language: row.language, country: row.country, answerRead },
    run,
  );
  const subject = withoutLinks(row.subject ?? "", 120);
  const letter = withoutLinks(row.letter, 4000, { lines: true });
  const options = { actorId: null, path: PATH, country: row.country };
  const written = await aiCall(
    "desk_write",
    {
      subject,
      letter,
      language: row.language,
      sources: sources.map((source) => source.text),
      whole: sources.flatMap((source, index) =>
        source.ownWords === undefined ? [] : [String(index + 1)],
      ),
    },
    options,
  );
  if (!written.ok) return unanswered(written.reason);
  if (written.value.can !== "yes") return { outcome: "handed", why: "cannot" };
  const whole = firstWhole(written.value.sources, sources);
  if (whole !== null) {
    const { ownWords } = whole;
    const asked = await aiCall(
      "desk_write_check",
      { letter, answer: ownWords, sources: [ownWords] },
      options,
    );
    if (!asked.ok) return unanswered(asked.reason);
    // staff approved these words: whether they are supported or harmful is not asked
    if (asked.value.responds !== "yes") return { outcome: "handed", why: "unsupported" };
    return { outcome: "ready", text: ownWords, sources: kindsAndKeys([whole]) };
  }
  // a control character other than a line break is never kept
  const answer = written.value.answer.replace(/[^\P{Cc}\n]/gu, " ").trim();
  const named = namedBy(written.value.sources, sources);
  const checked = await aiCall(
    "desk_write_check",
    { letter, answer, sources: named.map((source) => source.text) },
    options,
  );
  if (!checked.ok) return unanswered(checked.reason);
  if (checked.value.harm !== "no") return { outcome: "handed", why: "harm" };
  if (checked.value.supported !== "yes" || checked.value.responds !== "yes")
    return { outcome: "handed", why: "unsupported" };
  return { outcome: "ready", text: answer, sources: kindsAndKeys(named) };
}

async function record(admin: Admin, row: Draft, end: End, stamp: string) {
  const { data, error } = await admin.rpc("desk_write_record", {
    p_draft: row.id,
    p_claim: row.claim,
    p_outcome: end.outcome,
    p_stamp: stamp,
    ...(end.outcome === "handed" ? { p_why: end.why } : {}),
    ...(end.outcome === "ready" ? { p_text: end.text, p_sources: end.sources } : {}),
  });
  if (error) throw new Error(`desk_write_record: ${error.message}`);
  const state = State.safeParse(data);
  if (!state.success) throw new Error("desk_write_record: answer out of shape");
  return state.data;
}

/** How many drafts the run may still take: both calls of each must fit what is left of its lease. */
function fits(mayClaim: MayClaim): number {
  const pair = ["desk_write", "desk_write_check"] as const;
  if (mayClaim(...pair, ...pair)) return WRITE_BATCH;
  return mayClaim(...pair) ? 1 : 0;
}

export async function deskWriteWork(
  admin: Admin,
  mayClaim: MayClaim = () => true,
): Promise<WriterCounts> {
  const counts: WriterCounts = { written: 0, handed: 0, failed: 0 };
  const limit = fits(mayClaim);
  if (limit === 0) return counts;
  const stamp = writerStamp();
  const { data, error } = await admin.rpc("desk_write_claim", { p_limit: limit, p_stamp: stamp });
  if (error) throw new Error(`desk_write_claim: ${error.message}`);
  const rows = z.array(Draft).safeParse(data);
  if (!rows.success) throw new Error("desk_write_claim: answer out of shape");

  const run = { cutSaid: false };
  for (const row of rows.data) {
    const state = await record(admin, row, await write(admin, row, run), stamp);
    if (state === "ready" || state === "sent") counts.written += 1;
    else if (state === "handed") counts.handed += 1;
    else if (state !== "stale") counts.failed += 1;
  }
  return counts;
}
