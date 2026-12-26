import { useI18n } from "@/i18n";
import type { DecisionsSearch } from "@/lib/inbox-search";

import { ListScope } from "./list-scope";

/** INC-1757 — People's and Messages' choice above the list: Not checked yet (at first), Checked, All. */
export function DecisionScope({
  search,
  onSearch,
}: {
  search: DecisionsSearch;
  onSearch: (next: DecisionsSearch) => void;
}) {
  const { t } = useI18n();
  return (
    <ListScope
      testid="inbox-decisions-scope"
      label={t("admin.inbox.decisions.filter.checked")}
      value={search.checked ?? "waiting"}
      options={[
        { value: "waiting", label: t("admin.inbox.decisions.notChecked") },
        { value: "checked", label: t("admin.inbox.decisions.filter.isChecked") },
        { value: "all", label: t("admin.inbox.all") },
      ]}
      onChange={(next) => {
        const { checked: _old, ...rest } = search;
        onSearch(next === "waiting" ? rest : { ...rest, checked: next });
      }}
    />
  );
}

export default DecisionScope;
