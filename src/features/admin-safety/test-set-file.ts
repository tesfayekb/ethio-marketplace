import { TEST_SET_LIMITS } from "./safety-service";

/**
 * Lane LQ — THE TEST SET'S FILE: JSON in UTF-8, one array of items in the door's own item shape
 * (`{material, expected, family, photos?}`). The JSON file's one reader (the kit's file is CSV,
 * `translations/kit-file.ts`); this module, the test-set import's alone, judges only the file's
 * shape before any call: an array, at least one item, at most the draft's limit, and each item an
 * object holding material, expected and family. The door judges every item's content. Items are
 * passed through untouched and never drawn.
 */

export type TestSetFileRead =
  | { ok: true; items: readonly unknown[] }
  | { ok: false; reason: "badFile" }
  | { ok: false; reason: "empty" }
  | { ok: false; reason: "tooMany"; max: number }
  | { ok: false; reason: "badItem"; place: number };

const BOM = "\uFEFF";
const NEEDED = ["material", "expected", "family"] as const;

export function readTestSetFile(text: string): TestSetFileRead {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text.startsWith(BOM) ? text.slice(BOM.length) : text);
  } catch {
    // A file that does not parse is the file's own refusal, said in words by the caller.
    return { ok: false, reason: "badFile" };
  }
  if (!Array.isArray(parsed)) return { ok: false, reason: "badFile" };
  if (parsed.length === 0) return { ok: false, reason: "empty" };
  if (parsed.length > TEST_SET_LIMITS.draftItems)
    return { ok: false, reason: "tooMany", max: TEST_SET_LIMITS.draftItems };
  for (const [index, item] of parsed.entries()) {
    if (
      item === null ||
      typeof item !== "object" ||
      Array.isArray(item) ||
      NEEDED.some((field) => !Object.hasOwn(item, field))
    )
      return { ok: false, reason: "badItem", place: index + 1 };
  }
  return { ok: true, items: parsed };
}

/** The file's items in calls of the door's largest size, in order. */
export function testSetCalls(items: readonly unknown[]): unknown[][] {
  const calls: unknown[][] = [];
  for (let at = 0; at < items.length; at += TEST_SET_LIMITS.callItems)
    calls.push(items.slice(at, at + TEST_SET_LIMITS.callItems));
  return calls;
}
