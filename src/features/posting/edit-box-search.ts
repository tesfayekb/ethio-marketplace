/**
 * Stage 2 part C — THE EDIT PAGE'S `box` PARAMETER, read by the edit route's `validateSearch`.
 * A route's options run in the router, so whatever this file imports is in every page's first
 * download (DEC-362): it imports nothing. The step and the control a box opens at are
 * `edit-box.ts`'s, which the wizard alone reads.
 */
export const EDIT_BOXES = ["title", "description", "answers", "price", "place"] as const;
export type EditBox = (typeof EDIT_BOXES)[number];

export function isEditBox(value: unknown): value is EditBox {
  return EDIT_BOXES.some((box) => box === value);
}

/** The route's search: `box` kept only when it is one of the five. */
export function editSearch(search: Record<string, unknown>): { box?: EditBox } {
  const box = search["box"];
  return isEditBox(box) ? { box } : {};
}
