/**
 * lovable-lx10 — A CONTROL'S NAME IN A TEXT (DEC-751). A Help answer names a menu item, a button
 * or a link between quotation marks: straight double quotes, or « ». This is the one reader of
 * those marks: the Help page draws a name apart from the words around it, and Admin's Help
 * answers warn about a name the site does not show. A pair of marks joins the pattern here, never
 * a language: a text is read the same whatever it is written in.
 */
/**
 * A name between its marks, one alternative a pair of marks. A name is at most 60 letters, and no
 * space stands at either end: a quoted sentence, or 5" beside 7", is no control. The pattern is
 * written whole, so no text is ever placed into it (INC-1623).
 */
const NAME = /"([^"\s](?:[^"\n]{0,58}[^"\s])?)"|«([^«»\s](?:[^«»\n]{0,58}[^«»\s])?)»/g;

/** A stretch of a text: plain words, or a name with its marks. */
export type NamePiece = Readonly<{ text: string; name: boolean }>;

/** The text in order, cut where a name stands; joined again it is the text, letter for letter. */
export function namePieces(text: string): NamePiece[] {
  const pieces: NamePiece[] = [];
  let at = 0;
  for (const found of text.matchAll(NAME)) {
    if (found.index > at) pieces.push({ text: text.slice(at, found.index), name: false });
    pieces.push({ text: found[0], name: true });
    at = found.index + found[0].length;
  }
  if (at < text.length) pieces.push({ text: text.slice(at), name: false });
  return pieces;
}

/** The names a text holds, without their marks, each once, in the order they first stand. */
export function controlNames(text: string): string[] {
  const names = new Set<string>();
  for (const found of text.matchAll(NAME)) {
    const name = found.slice(1).find((part) => part !== undefined);
    if (name !== undefined) names.add(name);
  }
  return [...names];
}
