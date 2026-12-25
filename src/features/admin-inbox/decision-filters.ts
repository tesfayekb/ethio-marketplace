import { filterValues, useTableFilters } from "@/components/shell/table-filters";
import { useI18n } from "@/i18n";
import type { DecisionsSearch } from "@/lib/inbox-search";

import type { DecisionsInput } from "./inbox-service";

/**
 * The two filters People and Messages share, kept in the address: "Against the person" (chosen at
 * first) or All; "Not checked yet" (chosen at first), Checked, or All.
 */
export function useDecisionFilters(
  table: string,
  search: DecisionsSearch,
  onSearch: (next: DecisionsSearch) => void,
) {
  const { t } = useI18n();
  const { filters } = useTableFilters(table, [
    {
      kind: "select",
      id: `${table}-scope`,
      chipKey: "scope",
      name: t("admin.inbox.decisions.filter.scope"),
      choices: { fixed: true },
      kept: false,
      options: [{ value: "all", label: t("admin.inbox.all") }],
      allLabel: t("admin.inbox.decisions.filter.against"),
      addressValue: search.scope === "all" ? ["all"] : [],
      onAddress: (next) => {
        const { scope: _old, ...rest } = search;
        onSearch(next[0] === "all" ? { ...rest, scope: "all" } : rest);
      },
    },
    {
      kind: "select",
      id: `${table}-checked`,
      chipKey: "checked",
      name: t("admin.inbox.decisions.filter.checked"),
      choices: { fixed: true },
      kept: false,
      options: [
        { value: "checked", label: t("admin.inbox.decisions.filter.isChecked") },
        { value: "all", label: t("admin.inbox.all") },
      ],
      allLabel: t("admin.inbox.decisions.notChecked"),
      addressValue: search.checked === undefined ? [] : [search.checked],
      onAddress: (next) => {
        const { checked: _old, ...rest } = search;
        onSearch(next[0] === "checked" || next[0] === "all" ? { ...rest, checked: next[0] } : rest);
      },
    },
  ]);
  const scope = filterValues(filters, `${table}-scope`)[0];
  const checked = filterValues(filters, `${table}-checked`)[0];
  const input: DecisionsInput = {
    against: scope === "all" ? null : true,
    reviewed: checked === "all" ? null : checked === "checked",
  };
  return { filters, input };
}
