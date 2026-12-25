import type { MessageKey } from "@/i18n";
export const AGE_KIND = "age";
export const SCHOOL_KIND = "school";
export const AGE_KINDS = {
  age: "admin.safety.agePhrases.kind.age",
  school: "admin.safety.agePhrases.kind.school",
} as const satisfies Record<string, MessageKey>;
/** Same limits as the door: at least three letters besides the number place, at most 120 overall. */
export function agePhraseProblem(form: string, kind: string): "badValue" | null {
  const kept = form.trim(),
    places = kept.split("{n}").length - 1;
  return kept.length > 120 ||
    kept.split("{n}").join("").length < 3 ||
    places > 1 ||
    (kind === AGE_KIND && places !== 1)
    ? "badValue"
    : null;
}
