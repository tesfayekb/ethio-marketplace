import { ReaderError, readFailed } from "@/lib/reader-failure";
import { rpc } from "@/lib/supabase-door";

/** The pairs one read asks for: the section under an ad shows 5 at a time. */
export const PUBLIC_QUESTION_PAGE = 5;

/** A question under an ad with its seller's public answer, as `listing_questions` answers it. */
export type PublicQuestion = Readonly<{
  question: string;
  text: string;
  answer: string;
  publishedAt: string;
  /** The asker's public name, when the door carries one (INC-1740); null otherwise. */
  askerName: string | null;
}>;
/** A page of an ad's pairs, newest first; `next` is the last pair's time and id while there is more. */
export type PublicQuestionPage = Readonly<{
  items: readonly PublicQuestion[];
  next: Readonly<{ before: string; beforeId: string }> | null;
}>;

function malformed(door: string): ReaderError {
  return new ReaderError({ class: "malformed", message: `${door}: answer out of shape` });
}

function text(value: unknown, door: string): string {
  if (typeof value !== "string" || value === "") throw malformed(door);
  return value;
}

/**
 * lovable-lx2 part 1 (DEC-672) — THE ONE READ OF `listing_questions`, by the ad's public id: the
 * questions its seller answered in public, newest first. Null for an ad that is not live (the
 * door's own null): the page draws no section. A failed read and an answer out of shape are typed
 * failures, so the section never draws a half-read pair.
 */
export async function readPublicQuestions(
  publicId: string,
  after: PublicQuestionPage["next"] = null,
  limit: number = PUBLIC_QUESTION_PAGE,
): Promise<PublicQuestionPage | null> {
  const door = "listing_questions";
  const { data, error } = await rpc(door, {
    p_listing: publicId,
    p_before: after === null ? null : after.before,
    p_before_id: after === null ? null : after.beforeId,
    p_limit: limit,
  });
  if (error) throw readFailed(error);
  if (data === null) return null;
  if (typeof data !== "object" || Array.isArray(data)) throw malformed(door);
  const answer = data as Record<string, unknown>;
  const rows = answer["rows"];
  if (!Array.isArray(rows) || typeof answer["more"] !== "boolean") throw malformed(door);
  const items = rows.map((row: unknown): PublicQuestion => {
    if (row === null || typeof row !== "object" || Array.isArray(row)) throw malformed(door);
    const raw = row as Record<string, unknown>;
    const name = raw["asker_name"];
    if (name !== null && name !== undefined && typeof name !== "string") throw malformed(door);
    return {
      question: text(raw["question"], door),
      text: text(raw["text"], door),
      answer: text(raw["answer"], door),
      publishedAt: text(raw["published_at"], door),
      askerName: typeof name !== "string" || name.trim() === "" ? null : name,
    };
  });
  const last = items.at(-1);
  return {
    items,
    next:
      answer["more"] && last !== undefined
        ? { before: last.publishedAt, beforeId: last.question }
        : null,
  };
}
