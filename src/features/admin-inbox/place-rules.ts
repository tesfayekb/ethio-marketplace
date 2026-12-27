import { INBOX_LIMITS } from "./inbox-refusals";

/**
 * lovable-lx6 (item 4) — THE DOORS' OWN SHAPES for a Help topic and an answer's place, said before
 * any call: the kinds a topic may open, an order's whole number, and a path of our own site.
 */

/** The kinds a topic may open, in the form's order (`admin_help_topic_set`). */
export const TOPIC_KINDS = ["help", "privacy", "place"] as const;

/** A whole number of the doors' order (0 to 10000), or null for anything else typed. */
export function orderOf(typed: string): number | null {
  const plain = typed.trim();
  if (!/^\d{1,5}$/.test(plain)) return null;
  const value = Number(plain);
  return value >= INBOX_LIMITS.order.min && value <= INBOX_LIMITS.order.max ? value : null;
}

/** A path of our own site as the door takes it (`help_step_ok`): one leading stroke, never two together. */
export function stepOk(step: string): boolean {
  return (
    step.length <= INBOX_LIMITS.step &&
    /^\/[A-Za-z0-9._~/?=&#-]*$/.test(step) &&
    !step.includes("//")
  );
}
