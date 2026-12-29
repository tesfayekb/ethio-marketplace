import { useState } from "react";

import { FailureNotice } from "@/components/shell/failure-notice";
import { TableActions } from "@/components/shell/table-actions";
import { ActionMessage } from "@/components/ui/action-message";
import { LoadingState } from "@/components/ui/loading-state";
import { StepUpGate } from "@/features/auth/mfa/step-up-gate";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";
import { formatNumber } from "@/lib/format";
import { useSettling } from "@/lib/use-settling";

import { LanguagesSection } from "./languages-section";
import { LettersSection } from "./letters-section";
import { NamesSection } from "./names-section";
import { NumbersSection } from "./numbers-section";
import { WordsSection } from "./words-section";
import { ADMIN_SEARCH_KEY, useSearchRules } from "./use-search-console";

/**
 * L5B2 (Stage 5) — ADMIN › CATALOG › SEARCH: the rules the site's search reads words by, in staff's
 * hands: the languages it can read, the everyday words of each category (L5W), the names of one
 * thing, the letters read as one and its numbers.
 * Every row is data for every market; the page names no language, no letter and no country.
 *
 * `search:view` opens the page (the /admin layout owns the gate); each block's verbs show to a caller
 * who may call their door, and each door checks the permission and the second sign-in again (F3).
 */
export function AdminSearchPage() {
  const { t } = useI18n();
  const { mayCall, loading, error } = useMayCall();
  return (
    <StepUpGate>
      {(guard) => (
        <div data-testid="admin-section-search" className="min-w-0 space-y-8">
          <TableActions testid="search-header" title={t("admin.section.search.title")} />
          {error === null || error === undefined ? null : (
            <FailureNotice error={error} testid="search-permissions-error" size="line" />
          )}
          {!loading && mayCall({ door: "admin_search_rules" }) ? (
            <SearchBody guard={guard} />
          ) : null}
        </div>
      )}
    </StepUpGate>
  );
}

function SearchBody({ guard }: { guard: GuardFn }) {
  const { t, tv, language } = useI18n();
  const { mayCall } = useMayCall();
  const settling = useSettling(ADMIN_SEARCH_KEY);
  const rules = useSearchRules();
  const [notice, setNotice] = useState<string | null>(null);
  const shared = { guard, settling, onDone: setNotice };
  const waiting = rules.data?.waiting ?? 0;
  return (
    <>
      <ActionMessage persistent role="status" testid="search-notice" tone="done" text={notice} />
      {mayCall({ door: "admin_search_languages" }) ? (
        <LanguagesSection {...shared} mayWrite={mayCall({ door: "admin_search_prepare" })} />
      ) : null}
      {mayCall({ door: "admin_category_words" }) ? (
        <WordsSection {...shared} mayWrite={mayCall({ door: "admin_category_words_set" })} />
      ) : null}
      {rules.isLoading ? (
        <LoadingState testid="search-loading" label={t("common.loading")} />
      ) : rules.error ? (
        <FailureNotice
          testid="search-error"
          error={rules.error}
          onRetry={() => void rules.refetch()}
        />
      ) : rules.data ? (
        <>
          {waiting === 0 ? null : (
            <p data-testid="search-waiting" className="text-sm text-muted-foreground">
              {tv("admin.search.waiting", { count: formatNumber(waiting, language) })}
            </p>
          )}
          <NamesSection
            {...shared}
            rows={rules.data.names}
            mayWrite={mayCall({ door: "admin_search_name_set" })}
          />
          <LettersSection
            {...shared}
            rows={rules.data.letters}
            mayWrite={mayCall({ door: "admin_search_fold_set" })}
          />
          <NumbersSection
            {...shared}
            rows={rules.data.numbers}
            mayWrite={mayCall({ door: "admin_search_number_set" })}
          />
        </>
      ) : null}
    </>
  );
}

export default AdminSearchPage;
