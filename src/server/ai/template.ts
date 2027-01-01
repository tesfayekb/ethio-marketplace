import { ownValue } from "@/lib/own-key";
import { untrustedLine, untrustedText, withUntrustedRule } from "@/lib/untrusted-text";
import type { AiField, AiMaterial, AiTask } from "./tasks";
import { WORDING_KEY } from "./wording";

/**
 * One material field, rendered by its kind (turn 16, CHANGE 4): a person's
 * words are always quoted material; only a `code` field (a value the field's
 * own `allow` accepts, else its fallback) is written unquoted.
 */
function renderField(field: AiField, material: AiMaterial): string[] {
  const value = ownValue(material, field.key);
  const kind = field.kind ?? "text";
  if (kind === "code") {
    const text = typeof value === "string" ? value.trim() : "";
    const allowed =
      text !== "" &&
      text.length <= field.max &&
      (field.allow instanceof RegExp
        ? field.allow.test(text)
        : field.allow !== undefined && field.allow.includes(text));
    return [`${field.label}: ${allowed ? text : (field.fallback ?? "")}`];
  }
  if (kind === "numbered") {
    // Stage 2, part 3 — like a list, each item on its own `n. ` line from 1; single line
    // breaks stay inside the quoted item as their own escape, so an item is one line.
    const items = (
      Array.isArray(value) ? value : typeof value === "string" && value !== "" ? [value] : []
    ).slice(0, field.maxItems ?? 20);
    if (items.length === 0) return field.none === true ? [`${field.label}: (none)`] : [];
    return [
      `${field.label}:`,
      ...items.map(
        (item, index) => `${index + 1}. ${untrustedLine(item, field.max, { lines: true })}`,
      ),
    ];
  }
  if (kind === "list") {
    const items = (
      Array.isArray(value) ? value : typeof value === "string" && value !== "" ? [value] : []
    ).slice(0, field.maxItems ?? 20);
    if (items.length === 0) return field.none === true ? [`${field.label}: (none)`] : [];
    return [`${field.label}:`, ...items.map((item) => `- ${untrustedLine(item, field.max)}`)];
  }
  if (
    value === undefined ||
    (typeof value === "string" && value.trim() === "") ||
    Array.isArray(value)
  ) {
    if (kind === "text" && field.fallback !== undefined)
      return [`${field.label}: ${field.fallback}`];
    return field.none === true ? [`${field.label}: (none)`] : [];
  }
  return [untrustedText(field.label, value, field.max, { lines: kind === "lines" })];
}

/** The instruction this material is read under: the wording it names, when the task has one of that name. */
function instructionFor(
  task: Pick<AiTask<unknown>, "instruction" | "wordings">,
  material: AiMaterial,
): string {
  const name = ownValue(material, WORDING_KEY);
  const other =
    typeof name === "string" && task.wordings !== undefined
      ? ownValue(task.wordings, name)
      : undefined;
  return other ?? task.instruction;
}

/** The task's instruction under the one rule, and its declared fields in order. */
export function render(
  task: Pick<AiTask<unknown>, "instruction" | "wordings" | "fields" | "promptMode">,
  material: AiMaterial,
): { system: string; user: string } {
  const system = withUntrustedRule(instructionFor(task, material));
  const user = task.fields.flatMap((field) => renderField(field, material)).join("\n");
  return task.promptMode === "inline"
    ? { system: "", user: [system, user].filter((part) => part !== "").join("\n\n") }
    : { system, user };
}
