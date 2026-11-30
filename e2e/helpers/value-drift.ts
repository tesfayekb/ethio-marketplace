import { expect, type Locator } from "@playwright/test";

import { errorText } from "../../src/lib/error-text";

/**
 * INC-1413 — A FORM FIELD THAT CHANGED AFTER IT WAS FILLED, NAMED BY ITS SHAPE.
 *
 * `fillUntilStable` proves a field holds the typed value twice, 150 ms apart; the check after the
 * password was typed (`signIn`) then found the e-mail field holding another e-mail-shaped value
 * (repeat lane, webkit-1280, once in eight repetitions). The lane's evidence redacts every address,
 * so the body could not say how the value differed. This module keeps the check as it was — the same
 * assertion, the same timeout — and when it fails, the failure carries the field's facts: lengths,
 * the first index that differs, whether the node is the one the fill met, and a trail of every
 * write to the field's value. Lengths and positions only, never a value.
 */

/** One write to the field's value: ms since the watch began, how it came, the length it left. */
export type ValueWrite = { at: number; by: "input" | "attribute"; length: number };

/** A write recorded by the page, read back through a shape guard (the page's answer is data). */
export function isValueWrite(value: unknown): value is ValueWrite {
  if (typeof value !== "object" || value === null) return false;
  const at: unknown = Reflect.get(value, "at");
  const by: unknown = Reflect.get(value, "by");
  const length: unknown = Reflect.get(value, "length");
  return (
    typeof at === "number" && (by === "input" || by === "attribute") && typeof length === "number"
  );
}

/** What the page read when the check failed. */
export type ValueFacts = {
  received: string | null;
  sameNode: boolean;
  activeId: string | null;
  trail: ValueWrite[];
};

const WATCH_ATTR = "data-e2e-watched";
const TRAIL_CEILING = 40;

/** Where two strings first differ; the shorter's length when one is a prefix of the other. */
function firstDifference(expected: string, received: string): number {
  const shared = Math.min(expected.length, received.length);
  for (let index = 0; index < shared; index += 1)
    if (expected.charCodeAt(index) !== received.charCodeAt(index)) return index;
  return shared;
}

/** The one-line account of how `received` is not `expected`: shape facts only. */
export function describeValueDrift(expected: string, received: string | null, facts?: ValueFacts) {
  const parts: string[] = [`expected ${expected.length} chars`];
  if (received === null) parts.push("the field held no readable value");
  else {
    parts.push(`held ${received.length} chars`);
    parts.push(`first difference at index ${firstDifference(expected, received)}`);
    parts.push(`same ignoring case: ${received.toLowerCase() === expected.toLowerCase()}`);
    parts.push(`starts with the expected: ${received.startsWith(expected)}`);
    parts.push(`the expected starts with it: ${expected.startsWith(received)}`);
    parts.push(`holds the expected inside: ${received.includes(expected)}`);
  }
  if (facts !== undefined) {
    parts.push(`same node as the fill's: ${facts.sameNode}`);
    parts.push(`focus on: ${facts.activeId ?? "none"}`);
    const trail = facts.trail.map((write) => `${write.at}ms ${write.by} ${write.length}`);
    parts.push(`writes (ms, how, length): ${trail.length === 0 ? "none" : trail.join(" | ")}`);
  }
  return parts.join("; ");
}

/**
 * Starts the trail BEFORE the field is filled: the node is marked, and every `input` event and every
 * change of its `value` attribute (React writes a controlled value there) is recorded by length.
 */
export async function watchValue(input: Locator): Promise<void> {
  await input.evaluate(
    (node, { attr, ceiling }) => {
      if (!(node instanceof HTMLInputElement)) return;
      const began = Date.now();
      const trail: { at: number; by: "input" | "attribute"; length: number }[] = [];
      const note = (by: "input" | "attribute") => {
        if (trail.length < ceiling)
          trail.push({ at: Date.now() - began, by, length: node.value.length });
      };
      node.setAttribute(attr, "1");
      Object.defineProperty(node, "__e2eTrail", { value: trail, configurable: true });
      node.addEventListener("input", () => note("input"));
      new MutationObserver(() => note("attribute")).observe(node, {
        attributes: true,
        attributeFilter: ["value"],
      });
    },
    { attr: WATCH_ATTR, ceiling: TRAIL_CEILING },
  );
}

/** What the field holds now; `null` when the page cannot be read (the line then says so). */
async function readFacts(input: Locator): Promise<ValueFacts | null> {
  try {
    const read = await input.evaluate((node, attr) => {
      const held = node instanceof HTMLInputElement ? node : null;
      return {
        received: held ? held.value : null,
        sameNode: node.getAttribute(attr) === "1",
        activeId: document.activeElement?.id || null,
        trail: held ? Reflect.get(held, "__e2eTrail") : null,
      };
    }, WATCH_ATTR);
    const trail: unknown = read.trail;
    return { ...read, trail: Array.isArray(trail) ? trail.filter(isValueWrite) : [] };
  } catch {
    return null;
  }
}

/**
 * The check `signIn` makes after typing: the field still holds what was typed. Unchanged in what it
 * asserts and how long it waits; a failure gains one `[value-drift]` line.
 */
export async function expectValueHeld(input: Locator, expected: string, field: string) {
  try {
    await expect(input).toHaveValue(expected);
  } catch (error) {
    const facts = await readFacts(input);
    const line = `[value-drift] ${field}: ${describeValueDrift(expected, facts ? facts.received : null, facts ?? undefined)}`;
    throw new Error(`${errorText(error)}\n${line}`);
  }
}
