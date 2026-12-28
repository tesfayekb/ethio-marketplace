/**
 * A new note's key: `note_` and twelve characters of a new UUID without its dashes. It is never
 * shown and never made from the note's words, so a note in any script saves and two never collide.
 */
export function newNoteKey(): string {
  return `note_${crypto.randomUUID().replaceAll("-", "").slice(0, 12)}`;
}
