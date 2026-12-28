/**
 * lovable-lx8 (DEC-747, ruling 1 point c) — WHAT A PERSON TYPED IN "CONTACT US", KEPT WHILE THEY
 * LOOK AT HELP. Change opens the topics on another page, so the form's own state is gone when they
 * come back; the words wait here, in this page's memory: this tab only, never in the address,
 * never stored on the device, gone with the tab or a reload.
 *
 * It is written by the person's own key presses alone (an event handler in the browser), so the
 * server, which draws the page for everyone, never holds a word. It is emptied after Send and
 * whenever the signed-in person changes (sign-in, sign-out, another account): a draft belongs to
 * the one who typed it.
 */
export type ContactDraft = Readonly<{
  subject: string;
  words: string;
  email: string;
  place: string;
}>;

const EMPTY: ContactDraft = { subject: "", words: "", email: "", place: "" };

/** The words, and whose they are: a signed-in person's id, or null for a visitor. */
let held: { owner: string | null; draft: ContactDraft } | null = null;

/** What `owner` typed and has not sent; nothing of anyone else's. Reads only. */
export function draftOf(owner: string | null): ContactDraft {
  return held !== null && held.owner === owner ? held.draft : EMPTY;
}

/** True when `owner` has typed words that wait. */
export function hasDraft(owner: string | null): boolean {
  const draft = draftOf(owner);
  return draft.subject !== "" || draft.words !== "" || draft.email !== "" || draft.place !== "";
}

/** A key press: `part` joins what `owner` typed; another person's words go. */
export function keepDraft(owner: string | null, part: Partial<ContactDraft>): void {
  held = { owner, draft: { ...draftOf(owner), ...part } };
}

/** The reader is `owner` now: words typed by anyone else are emptied. */
export function draftOwner(owner: string | null): void {
  if (held !== null && held.owner !== owner) held = null;
}

/** Sent: nothing waits. */
export function clearDraft(): void {
  held = null;
}
