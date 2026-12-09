import type { TableSelectDeclaration } from "@/components/shell/table-filters";
import type { MessageKey } from "@/i18n/types";

import type { MarkFilter } from "./translations-service";

/** Lane LTR-2 — the address's `mark`, read: ai or person; any other value reads as all. */
export function markOfAddress(value: unknown): MarkFilter {
  return value === "ai" || value === "person" ? value : "all";
}

/**
 * Lane LTR-2 — the filter by who approved (all, the AI, a person), a choice of the table's Filters
 * held in the page's address: the address is its only truth, so it is not kept in the view.
 */
export function markFilterDeclaration(
  id: string,
  t: (key: MessageKey) => string,
  mark: MarkFilter,
  onMark: (next: MarkFilter) => void,
): TableSelectDeclaration {
  return {
    kind: "select",
    choices: { fixed: true },
    id,
    chipKey: "",
    name: t("admin.translations.mark.filter"),
    kept: false,
    addressValue: mark === "all" ? [] : [mark],
    onAddress: (next) => onMark(markOfAddress(next[0])),
    allLabel: t("prim.table.all"),
    options: [
      { value: "ai", label: t("admin.translations.mark.filter.ai") },
      { value: "person", label: t("admin.translations.mark.filter.person") },
    ],
  };
}
