import { useState } from "react";

import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import {
  DataTable,
  DataTablePagination,
  type DataTableColumn,
} from "@/components/shell/data-table";
import { RowActions } from "@/components/shell/row-actions";
import { TableActions } from "@/components/shell/table-actions";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { useKeptPage } from "@/components/shell/use-kept-page";
import { LoadingState } from "@/components/ui/loading-state";
import { useI18n } from "@/i18n";
import { offered } from "@/i18n/read-with-values";
import { formatNumber } from "@/lib/format";

import { SEARCH_ANCHORS } from "./search-anchors";
import { SearchDialog } from "./search-dialog";
import { PREPARE_REFUSALS } from "./search-refusals";
import { prepareLanguage, type SearchLanguage } from "./search-service";
import { columnChoices, pagerOf, type BlockProps } from "./table-parts";
import { useSearchLanguages, useSearchWrite } from "./use-search-console";

const LOCKED = ["language"];

/**
 * L5B2 (Stage 5) — THE LANGUAGES A SEARCH CAN READ: for each, how many ads hold its words, how many
 * have a checked translation and how many still wait. Prepare queues the ads that have none, a bounded
 * step a press; the translation feature's own switch and budget decide what is spent (its worker asks
 * them, never this page). Offered only where an ad may be translated at all.
 */
export function LanguagesSection({ guard, mayWrite, settling, onDone }: BlockProps) {
  const { t, tv, language } = useI18n();
  const query = useSearchLanguages();
  const prepare = useSearchWrite(prepareLanguage);
  const [open, setOpen] = useState<SearchLanguage | null>(null);
  const [hidden, toggleColumn] = useHiddenColumns("admin-search-languages");
  const kept = useKeptPage("ethio.admin.search.languages.pageSize");
  const rows = query.data?.languages ?? [];
  const ads = query.data?.ads ?? 0;
  const count = (value: number) => formatNumber(value, language);
  const nameOf = (row: SearchLanguage) => row.nameNative ?? row.nameEn;
  const counted = (key: "held" | "ready" | "waiting") => (row: SearchLanguage) => (
    <span data-testid={`search-language-${row.code}-${key}`} className="tabular-nums">
      {count(row[key])}
    </span>
  );
  const columns: DataTableColumn<SearchLanguage>[] = [
    {
      key: "language",
      header: t("admin.search.languages.col.language"),
      priority: "primary",
      size: "name",
      card: "title",
      cell: (row) => <span className="break-words font-medium">{nameOf(row)}</span>,
    },
    {
      key: "public",
      header: t("admin.search.languages.col.public"),
      priority: "secondary",
      size: "short",
      card: "meta",
      cell: (row) =>
        t(row.public ? "admin.search.languages.public" : "admin.search.languages.notPublic"),
    },
    {
      key: "held",
      header: t("admin.search.languages.col.held"),
      priority: "primary",
      size: "short",
      card: "meta",
      cell: counted("held"),
    },
    {
      key: "ready",
      header: t("admin.search.languages.col.ready"),
      priority: "secondary",
      size: "short",
      card: "meta",
      cell: counted("ready"),
    },
    {
      key: "waiting",
      header: t("admin.search.languages.col.waiting"),
      priority: "secondary",
      size: "short",
      card: "meta",
      cell: counted("waiting"),
    },
  ];
  return (
    <section data-testid="search-languages" className="min-w-0 space-y-3">
      <TableActions
        testid="search-languages-header"
        title={t("admin.search.languages.title")}
        level="h2"
      />
      {query.data === undefined ? null : (
        <p data-testid="search-languages-ads" className="text-sm text-muted-foreground">
          {tv("admin.search.languages.ads", { count: count(ads) })}
        </p>
      )}
      <DataTable<SearchLanguage>
        columns={visibleColumns(columns, hidden, LOCKED)}
        rows={rows}
        rowKey={(row) => row.code}
        rowTestId={(row) => `search-language-${row.code}`}
        caption={t("admin.search.languages.title")}
        guide={{
          prefix: "admin.search.languages",
          anchor: SEARCH_ANCHORS.languages,
          next: { section: "search", block: SEARCH_ANCHORS.names },
        }}
        cardUntil="lg"
        loading={query.isLoading}
        loadingState={<LoadingState label={t("common.loading")} className="text-sm" />}
        error={query.error}
        retry={() => void query.refetch()}
        errorState={
          <p role="alert" className="text-sm text-destructive">
            {t("admin.search.languages.error.read")}
          </p>
        }
        emptyState={
          <p data-testid="search-languages-empty" className="text-sm text-muted-foreground">
            {t("admin.search.languages.empty")}
          </p>
        }
        toolbar={
          <TableToolbar
            testid="search-languages-toolbar"
            columns={
              <ColumnsButton
                testid="search-languages-columns"
                columns={columnChoices(columns, LOCKED)}
                hidden={hidden}
                onToggle={toggleColumn}
              />
            }
          />
        }
        rowActions={
          mayWrite
            ? (row) =>
                row.mayPrepare ? (
                  <RowActions
                    testid={`search-language-actions-${row.code}`}
                    name={nameOf(row)}
                    more={[
                      {
                        key: "prepare",
                        label: t("admin.search.languages.prepare"),
                        disabled: settling,
                        onSelect: () => setOpen(row),
                      },
                    ]}
                  />
                ) : null
            : undefined
        }
        page={kept.page}
        pageSize={kept.pageSize}
        pagination={
          <DataTablePagination
            testid="search-languages-pagination"
            {...pagerOf(kept)}
            total={rows.length}
          />
        }
      />
      {open === null ? null : (
        <SearchDialog
          testid="search-language-prepare"
          openedBy="row"
          title={tv("admin.search.languages.prepareTitle", { language: nameOf(open) })}
          description={tv("admin.search.languages.prepareBody", {
            language: nameOf(open),
            count: count(Math.max(0, ads - open.held)),
          })}
          submitLabel={t("admin.search.languages.prepare")}
          family={PREPARE_REFUSALS}
          guard={guard}
          run={async () => {
            const done = await prepare.mutateAsync({ code: open.code });
            onDone(
              tv(
                done.more
                  ? "admin.search.languages.preparedMore"
                  : "admin.search.languages.prepared",
                offered({ language: nameOf(open), count: count(done.queued) }),
              ),
            );
          }}
          onClose={() => setOpen(null)}
        />
      )}
    </section>
  );
}
