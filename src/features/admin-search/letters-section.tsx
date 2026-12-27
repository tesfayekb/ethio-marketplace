import { Plus } from "lucide-react";
import { useState } from "react";

import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import {
  DataTable,
  DataTablePagination,
  type DataTableColumn,
} from "@/components/shell/data-table";
import { RowActions } from "@/components/shell/row-actions";
import { TableActionButton, TableActions } from "@/components/shell/table-actions";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { useKeptPage } from "@/components/shell/use-kept-page";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/i18n";

import { LetterDialog, LetterRemoveDialog } from "./letter-dialogs";
import { cleanLetter } from "./letter-script";
import { SEARCH_ANCHORS } from "./search-anchors";
import type { LetterRule } from "./search-service";
import { columnChoices, pagerOf, type BlockProps } from "./table-parts";

const LOCKED = ["from"];
type Open = { kind: "add" } | { kind: "change" | "remove"; row: LetterRule } | null;

/** The letter's code point, so a test id or a list never depends on how a letter is drawn. */
const codeOf = (letter: string) => (letter.codePointAt(0) ?? 0).toString(16);

/**
 * L5B2 (Stage 5) — THE LETTERS A SEARCH READS AS ONE: a row each, in the door's order. A search box
 * finds a rule by either letter or its script. A changed rule has every ad's words written again in
 * the background; the page's own line says how many still wait.
 */
export function LettersSection({
  rows,
  guard,
  mayWrite,
  settling,
  onDone,
}: BlockProps & { rows: readonly LetterRule[] }) {
  const { t } = useI18n();
  const [open, setOpen] = useState<Open>(null);
  const [typed, setTyped] = useState("");
  const [hidden, toggleColumn] = useHiddenColumns("admin-search-letters");
  const kept = useKeptPage("ethio.admin.search.letters.pageSize");
  const needle = cleanLetter(typed);
  const found = rows.filter(
    (row) =>
      needle === "" || row.from === needle || row.to === needle || row.script.includes(needle),
  );
  const columns: DataTableColumn<LetterRule>[] = [
    {
      key: "from",
      header: t("admin.search.letters.col.from"),
      priority: "primary",
      size: "short",
      card: "title",
      cell: (row) => <span className="text-base font-medium">{row.from}</span>,
    },
    {
      key: "to",
      header: t("admin.search.letters.col.to"),
      priority: "primary",
      size: "short",
      card: "meta",
      cell: (row) => <span className="text-base">{row.to}</span>,
    },
    {
      key: "script",
      header: t("admin.search.letters.col.script"),
      priority: "secondary",
      size: "short",
      card: "meta",
      cell: (row) => <span className="text-sm capitalize">{row.script}</span>,
    },
    {
      key: "note",
      header: t("admin.search.letters.col.note"),
      priority: "secondary",
      size: "text",
      card: "sub",
      cell: (row) => <span className="break-words text-sm">{row.note ?? ""}</span>,
    },
  ];
  const close = () => setOpen(null);
  return (
    <section data-testid="search-letters" className="min-w-0 space-y-3">
      <TableActions
        testid="search-letters-header"
        title={t("admin.search.letters.title")}
        level="h2"
      >
        {mayWrite ? (
          <TableActionButton
            data-testid="search-letters-add"
            icon={<Plus />}
            label={t("admin.search.letters.add")}
            disabled={settling}
            onClick={() => setOpen({ kind: "add" })}
          />
        ) : null}
      </TableActions>
      <DataTable<LetterRule>
        columns={visibleColumns(columns, hidden, LOCKED)}
        rows={found}
        rowKey={(row) => row.from}
        rowTestId={(row) => `search-letter-${codeOf(row.from)}`}
        caption={t("admin.search.letters.title")}
        guide={{
          prefix: "admin.search.letters",
          anchor: SEARCH_ANCHORS.letters,
          next: { section: "search", block: SEARCH_ANCHORS.numbers },
        }}
        cardUntil="lg"
        emptyState={
          <p data-testid="search-letters-empty" className="text-sm text-muted-foreground">
            {t(needle === "" ? "admin.search.letters.empty" : "admin.search.noneFound")}
          </p>
        }
        toolbar={
          <TableToolbar
            testid="search-letters-toolbar"
            search={
              <Input
                data-testid="search-letters-find"
                aria-label={t("admin.search.letters.find")}
                placeholder={t("admin.search.letters.find")}
                value={typed}
                onChange={(event) => {
                  setTyped(event.target.value);
                  kept.setPage(0);
                }}
              />
            }
            columns={
              <ColumnsButton
                testid="search-letters-columns"
                columns={columnChoices(columns, LOCKED)}
                hidden={hidden}
                onToggle={toggleColumn}
              />
            }
          />
        }
        rowActions={
          mayWrite
            ? (row) => (
                <RowActions
                  testid={`search-letter-actions-${codeOf(row.from)}`}
                  name={row.from}
                  edit={{
                    label: t("admin.search.change"),
                    disabled: settling,
                    onSelect: () => setOpen({ kind: "change", row }),
                  }}
                  remove={{
                    label: t("admin.search.remove"),
                    disabled: settling,
                    onSelect: () => setOpen({ kind: "remove", row }),
                  }}
                />
              )
            : undefined
        }
        page={kept.page}
        pageSize={kept.pageSize}
        pagination={
          <DataTablePagination
            testid="search-letters-pagination"
            {...pagerOf(kept)}
            total={found.length}
          />
        }
      />
      {open?.kind === "add" || open?.kind === "change" ? (
        <LetterDialog
          row={open.kind === "add" ? null : open.row}
          guard={guard}
          onClose={close}
          onDone={onDone}
        />
      ) : null}
      {open?.kind === "remove" ? (
        <LetterRemoveDialog row={open.row} guard={guard} onClose={close} onDone={onDone} />
      ) : null}
    </section>
  );
}
