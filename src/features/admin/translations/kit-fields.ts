import type { MessageKey } from "@/i18n/types";
import { readRefusal, refusalCode, type Refusal } from "@/lib/refusal";
import { KIT_REFUSALS, type KitWriteResult } from "./kit-service";

export type ListId = "term" | "keep" | "shared";
export type Run = (
  action: () => Promise<KitWriteResult | void>,
  done?: MessageKey,
) => Promise<boolean>;
const FIELD_REFUSALS = new Set(["required", "tooLong", "badValue"]);
export const ENTRY_FIELDS = new Set(["source", "target", "note"]);
export const GUIDE_FIELDS = new Set(["guide"]);

/** A refusal that names one of the given fields, for the Field that earned it; else null. */
export function fieldRefusal(failure: unknown, fields: ReadonlySet<string>): Refusal | null {
  const code = refusalCode(failure);
  const tail = readRefusal(failure, KIT_REFUSALS).tail?.trim();
  if (code === null || !FIELD_REFUSALS.has(code) || tail === undefined || !fields.has(tail))
    return null;
  return { field: tail, reason: code };
}
