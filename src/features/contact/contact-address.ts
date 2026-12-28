import { SUBJECT_MAX, type ContactAbout } from "@/lib/contact-search";

/** What a person did on Help before pressing Contact us. */
export type ContactFrom = Readonly<{
  /** What an answer's own step says the request is about. */
  about?: ContactAbout | null;
  /** The open topic. */
  topic?: string | null;
  /** The answer opened last in it. */
  question?: string | null;
  /** The search box's words: the subject the form starts with. */
  words?: string;
}>;

/**
 * lovable-lx8 (DEC-747) — THE ADDRESS "CONTACT US" OPENS (/help/contact), with what the person did:
 * a value there is none of is left out, and the words are cut at the subject's own limit, so the
 * address's check (src/lib/contact-search.ts) keeps what this writes.
 */
export function contactAddress(from: ContactFrom): {
  about?: ContactAbout;
  topic?: string;
  question?: string;
  s?: string;
} {
  const s = [...(from.words ?? "").trim()].slice(0, SUBJECT_MAX).join("").trim();
  return {
    ...(from.about ? { about: from.about } : {}),
    ...(from.topic ? { topic: from.topic } : {}),
    ...(from.question ? { question: from.question } : {}),
    ...(s === "" ? {} : { s }),
  };
}
