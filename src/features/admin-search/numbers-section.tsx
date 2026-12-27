import { useState } from "react";

import { Field } from "@/components/forms/field";
import { useFormGate } from "@/components/forms/use-form-gate";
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
import { Input } from "@/components/ui/input";
import { useI18n } from "@/i18n";
import { formatNumber } from "@/lib/format";
import { numberOf, parseNumber } from "@/lib/parse-input";

import { numberName } from "./number-names";
import { SEARCH_ANCHORS } from "./search-anchors";
import { SearchDialog } from "./search-dialog";
import { NUMBER_REFUSALS } from "./search-refusals";
import { setNumber, type SearchNumber } from "./search-service";
import { columnChoices, pagerOf, type BlockProps } from "./table-parts";
import { useSearchWrite } from "./use-search-console";

const LOCKED = ["name"];
/** The door keeps a number to four decimals (`badValue`). */
const DECIMALS = 4;

/**
 * L5B2 (Stage 5) — THE NUMBERS A SEARCH WORKS BY: a row each, with the least and the most the door
 * takes, read from the row itself. A number is changed, never added or removed: each one is asked for
 * by name in the database.
 */
export function NumbersSection({
  rows,
  guard,
  mayWrite,
  settling,
  onDone,
}: BlockProps & { rows: readonly SearchNumber[] }) {
  const { t, tv, language } = useI18n();
  const [open, setOpen] = useState<SearchNumber | null>(null);
  const [hidden, toggleColumn] = useHiddenColumns("admin-search-numbers");
  const kept = useKeptPage("ethio.admin.search.numbers.pageSize");
  const number = (value: number) => formatNumber(value, language, "exact");
  const columns: DataTableColumn<SearchNumber>[] = [
    {
      key: "name",
      header: t("admin.search.numbers.col.name"),
      priority: "primary",
      size: "text",
      card: "title",
      cell: (row) => <span className="break-words">{numberName(row, t)}</span>,
    },
    {
      key: "value",
      header: t("admin.search.numbers.col.value"),
      priority: "primary",
      size: "short",
      card: "meta",
      cell: (row) => (
        <span data-testid={`search-number-${row.key}-value`} className="font-medium tabular-nums">
          {number(row.value)}
        </span>
      ),
    },
    {
      key: "range",
      header: t("admin.search.numbers.col.range"),
      priority: "secondary",
      size: "short",
      card: "meta",
      cell: (row) => (
        <span className="text-sm tabular-nums">
          {tv("admin.search.numbers.range", { least: number(row.least), most: number(row.most) })}
        </span>
      ),
    },
  ];
  return (
    <section data-testid="search-numbers" className="min-w-0 space-y-3">
      <TableActions
        testid="search-numbers-header"
        title={t("admin.search.numbers.title")}
        level="h2"
      />
      <DataTable<SearchNumber>
        columns={visibleColumns(columns, hidden, LOCKED)}
        rows={[...rows]}
        rowKey={(row) => row.key}
        rowTestId={(row) => `search-number-${row.key}`}
        caption={t("admin.search.numbers.title")}
        guide={{
          prefix: "admin.search.numbers",
          anchor: SEARCH_ANCHORS.numbers,
          next: { section: "audit" },
        }}
        cardUntil="lg"
        emptyState={
          <p data-testid="search-numbers-empty" className="text-sm text-muted-foreground">
            {t("admin.search.numbers.empty")}
          </p>
        }
        toolbar={
          <TableToolbar
            testid="search-numbers-toolbar"
            columns={
              <ColumnsButton
                testid="search-numbers-columns"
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
                  testid={`search-number-actions-${row.key}`}
                  name={numberName(row, t)}
                  edit={{
                    label: t("admin.search.change"),
                    disabled: settling,
                    onSelect: () => setOpen(row),
                  }}
                />
              )
            : undefined
        }
        page={kept.page}
        pageSize={kept.pageSize}
        pagination={
          <DataTablePagination
            testid="search-numbers-pagination"
            {...pagerOf(kept)}
            total={rows.length}
          />
        }
      />
      {open === null ? null : (
        <NumberDialog row={open} guard={guard} onClose={() => setOpen(null)} onDone={onDone} />
      )}
    </section>
  );
}

function NumberDialog({
  row,
  guard,
  onClose,
  onDone,
}: Pick<BlockProps, "guard" | "onDone"> & { row: SearchNumber; onClose: () => void }) {
  const { t, tv, language } = useI18n();
  const save = useSearchWrite(setNumber);
  const gate = useFormGate();
  const [typed, setTyped] = useState(String(row.value));
  const testid = "search-number-dialog";
  const values = {
    least: formatNumber(row.least, language, "exact"),
    most: formatNumber(row.most, language, "exact"),
  };
  const value = numberOf(
    parseNumber(typed, {
      integer: row.whole,
      decimals: DECIMALS,
      min: row.least,
      max: row.most,
    }),
  );
  return (
    <SearchDialog
      testid={testid}
      openedBy="row"
      title={t("admin.search.numbers.changeTitle")}
      description={numberName(row, t)}
      submitLabel={t("common.save")}
      family={NUMBER_REFUSALS}
      values={values}
      guard={guard}
      check={() => {
        if (!gate.try()) return false;
        return value === null ? "admin.search.numbers.error.badValue" : null;
      }}
      run={async () => {
        if (value === null) return;
        await save.mutateAsync({ key: row.key, value });
        onDone(t("admin.search.numbers.saved"));
      }}
      onClose={onClose}
    >
      <Field
        id={`${testid}-value`}
        field="value"
        label={t("admin.search.numbers.col.value")}
        required
        gate={gate}
        blank={typed.trim() === ""}
        refusal={gate.marks.find((entry) => entry.field === "value") ?? null}
        family={NUMBER_REFUSALS}
        hint={
          <p className="text-xs text-muted-foreground">
            {row.whole
              ? tv("admin.search.numbers.hintWhole", values)
              : tv("admin.search.numbers.hint", values)}
          </p>
        }
      >
        {(control) => (
          <Input
            {...control}
            data-testid={`${testid}-value`}
            inputMode={row.whole ? "numeric" : "decimal"}
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
          />
        )}
      </Field>
    </SearchDialog>
  );
}
