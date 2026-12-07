import { stepOfField } from "./field-refusals";

/**
 * Stage 2 part C — THE EDIT PAGE OPENED AT A BOX. A screening reason names the box it is
 * about; Fix it opens `/my-listings/<id>/edit?box=<box>`. Only the five boxes the edit form
 * holds travel (category is locked on an edit, `all` names no box); any other value is dropped
 * by the route's `validateSearch`. The step comes from the posting field registry
 * (`stepOfField`), and the wizard moves to the control through the one move, `focusField`.
 */
export const EDIT_BOXES = ["title", "description", "answers", "price", "place"] as const;
export type EditBox = (typeof EDIT_BOXES)[number];

/** The registry field each box stands for. */
const BOX_FIELD: Readonly<Record<EditBox, string>> = {
  title: "title",
  description: "description",
  answers: "attributes",
  price: "price_mode",
  place: "coverage",
};

/** The control each box's move lands on: its own field's, or its step's first (DEC-464). */
const BOX_TARGET: Readonly<Record<EditBox, string>> = {
  title: "title",
  description: "description",
  answers: "box:answers",
  price: "box:price",
  place: "box:place",
};

export function isEditBox(value: unknown): value is EditBox {
  return EDIT_BOXES.some((box) => box === value);
}

export function boxTarget(box: EditBox): string {
  return BOX_TARGET[box];
}

export function boxStep(box: EditBox): number | null {
  return stepOfField(BOX_FIELD[box]);
}

/** The route's search: `box` kept only when it is one of the five. */
export function editSearch(search: Record<string, unknown>): { box?: EditBox } {
  const box = search["box"];
  return isEditBox(box) ? { box } : {};
}
