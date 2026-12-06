import { Link } from "@tanstack/react-router";

import type { DataTableColumn } from "@/components/shell/data-table";
import { CutText } from "@/components/ui/cut-text";
import { useLanguageName } from "@/features/admin/language-name";
import { useI18n, type MessageKey } from "@/i18n";
import { formatNumber } from "@/lib/format";
import { ownValue } from "@/lib/own-key";

import { CodeList } from "./code-list";
import type { SafetyVerdict } from "./safety-service";

export const LOG_DECISION_WORDS = {
  pass: "admin.safety.log.decision.pass",
  reduce: "admin.safety.log.decision.reduce",
  refuse: "admin.safety.log.decision.refuse",
  hold: "admin.safety.log.decision.hold",
} as const satisfies Record<NonNullable<SafetyVerdict["decision"]>, MessageKey>;
const PASS_WORDS = {
  rules: "admin.safety.log.pass.rules",
  first: "admin.safety.log.pass.first",
  second: "admin.safety.log.pass.second",
  appeal: "admin.safety.log.pass.appeal",
  person: "admin.safety.log.pass.person",
} as const satisfies Record<SafetyVerdict["pass"], MessageKey>;
const OUTCOME_WORDS = {
  applied: "admin.safety.log.outcome.applied",
  shadow: "admin.safety.log.outcome.shadow",
  none: "admin.safety.log.outcome.none",
} as const satisfies Record<SafetyVerdict["jobOutcome"], MessageKey>;

/** Private risk has no column until the door's rows carry its key. */
export function useLogColumns(mayOpenAd: boolean, hasRisk: boolean) {
  const { t, language } = useI18n();
  const languageName = useLanguageName();
  const columns: DataTableColumn<SafetyVerdict>[] = [
    {
      key: "ad",
      header: t("admin.safety.log.col.ad"),
      priority: "primary",
      size: "text",
      cell: (row) => (
        <div className="min-w-0 space-y-1">
          <CutText text={row.listingId} />
          {mayOpenAd ? (
            <Link
              to="/admin/listings/$listingId"
              params={{ listingId: row.listingId }}
              data-testid={`safety-log-ad-${row.id}`}
              className="inline-flex min-h-11 items-center text-primary underline"
            >
              {t("admin.safety.exceptions.openAd")}
            </Link>
          ) : null}
        </div>
      ),
    },
    {
      key: "pass",
      header: t("admin.safety.log.col.pass"),
      priority: "primary",
      size: "short",
      cell: (row) => t(ownValue(PASS_WORDS, row.pass) ?? "admin.safety.log.none"),
    },
    {
      key: "decision",
      header: t("admin.safety.log.col.decision"),
      priority: "primary",
      size: "short",
      cell: (row) =>
        t(
          row.decision === null
            ? "admin.safety.log.decision.none"
            : (ownValue(LOG_DECISION_WORDS, row.decision) ?? "admin.safety.log.decision.none"),
        ),
    },
    {
      key: "codes",
      header: t("admin.safety.log.col.codes"),
      priority: "secondary",
      size: "text",
      cell: (row) => <CodeList codes={row.codes} />,
    },
    {
      key: "language",
      header: t("admin.safety.log.col.language"),
      priority: "secondary",
      size: "name",
      cell: (row) =>
        row.language === null ? t("admin.safety.log.language.none") : languageName(row.language),
    },
    {
      key: "blocked",
      header: t("admin.safety.log.col.blocked"),
      priority: "detail",
      size: "short",
      cell: (row) =>
        t(row.blocked ? "admin.safety.log.blocked.yes" : "admin.safety.log.blocked.no"),
    },
    {
      key: "rules",
      header: t("admin.safety.log.col.rules"),
      priority: "detail",
      size: "name",
      cell: (row) => row.rulesVersion ?? t("admin.safety.log.none"),
    },
    {
      key: "model",
      header: t("admin.safety.log.col.model"),
      priority: "detail",
      size: "name",
      cell: (row) => <CutText text={row.model ?? t("admin.safety.log.none")} />,
    },
    {
      key: "outcome",
      header: t("admin.safety.log.col.outcome"),
      priority: "secondary",
      size: "short",
      cell: (row) => t(ownValue(OUTCOME_WORDS, row.jobOutcome) ?? "admin.safety.log.outcome.none"),
    },
    ...(hasRisk
      ? [
          {
            key: "risk",
            header: t("admin.safety.log.col.risk"),
            priority: "detail" as const,
            size: "short" as const,
            cell: (row: SafetyVerdict) =>
              row.risk == null
                ? t("admin.safety.log.none")
                : formatNumber(row.risk, language, "exact"),
          },
        ]
      : []),
  ];
  return columns;
}
