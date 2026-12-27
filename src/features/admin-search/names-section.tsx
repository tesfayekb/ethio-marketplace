import { Plus } from "lucide-react";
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
import { TableActionButton, TableActions } from "@/components/shell/table-actions";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { useKeptPage } from "@/components/shell/use-kept-page";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/i18n";
import { parseText } from "@/lib/parse-input";

import { SEARCH_ANCHORS } from "./search-anchors";
import { SearchDialog } from "./search-dialog";
import { NAME_REFUSALS } from "./search-refusals";
import { NAME_MAX, clearName, setName, type NamePair } from "./search-service";
import { columnChoices, pagerOf, type BlockProps } from "./table-parts";
import { useSearchWrite } from "./use-search-console";

const LOCKED = ["term"];
type Open = { kind: "add" } | { kind: "remove"; row: NamePair } | null;
const VALUES = { max: NAME_MAX };

/**
 * L5B2 (Stage 5) — THE NAMES OF ONE THING: a pair a row, read both ways by a search. A name is one
 * word, for a search reads its words one by one. A pair is added or removed, never changed: another
 * word is another pair.
 */
export function NamesSection({
  rows,
  guard,
  mayWrite,
  settling,
  onDone,
}: BlockProps & { rows: readonly NamePair[] }) {
  const { t, tv } = useI18n();
  const [open, setOpen] = useState<Open>(null);
  const [typed, setTyped] = useState("");
  const [hidden, toggleColumn] = useHiddenColumns("admin-search-names");
  const kept = useKeptPage("ethio.admin.search.names.pageSize");
  const remove = useSearchWrite(clearName);
  const needle = typed.trim().toLowerCase();
  const found = rows.filter((row) =>
    [row.term, row.other].some((name) => name.toLowerCase().includes(needle)),
  );
  const columns: DataTableColumn<NamePair>[] = [
    {
      key: "term",
      header: t("admin.search.names.col.term"),
      priority: "primary",
      size: "name",
      card: "title",
      cell: (row) => <span className="break-words font-medium">{row.term}</span>,
    },
    {
      key: "other",
      header: t("admin.search.names.col.other"),
      priority: "primary",
      size: "name",
      card: "meta",
      cell: (row) => <span className="break-words">{row.other}</span>,
    },
  ];
  const close = () => setOpen(null);
  return (
    <section data-testid="search-names" className="min-w-0 space-y-3">
      <TableActions testid="search-names-header" title={t("admin.search.names.title")} level="h2">
        {mayWrite ? (
          <TableActionButton
            data-testid="search-names-add"
            icon={<Plus />}
            label={t("admin.search.names.add")}
            disabled={settling}
            onClick={() => setOpen({ kind: "add" })}
          />
        ) : null}
      </TableActions>
      <DataTable<NamePair>
        columns={visibleColumns(columns, hidden, LOCKED)}
        rows={found}
        rowKey={(row) => row.id}
        rowTestId={(row) => `search-name-${row.id}`}
        caption={t("admin.search.names.title")}
        guide={{
          prefix: "admin.search.names",
          anchor: SEARCH_ANCHORS.names,
          next: { section: "search", block: SEARCH_ANCHORS.letters },
        }}
        cardUntil="lg"
        emptyState={
          <p data-testid="search-names-empty" className="text-sm text-muted-foreground">
            {t(needle === "" ? "admin.search.names.empty" : "admin.search.noneFound")}
          </p>
        }
        toolbar={
          <TableToolbar
            testid="search-names-toolbar"
            search={
              <Input
                data-testid="search-names-find"
                aria-label={t("admin.search.names.find")}
                placeholder={t("admin.search.names.find")}
                value={typed}
                onChange={(event) => {
                  setTyped(event.target.value);
                  kept.setPage(0);
                }}
              />
            }
            columns={
              <ColumnsButton
                testid="search-names-columns"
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
                  testid={`search-name-actions-${row.id}`}
                  name={row.term}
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
            testid="search-names-pagination"
            {...pagerOf(kept)}
            total={found.length}
          />
        }
      />
      {open?.kind === "add" ? <NameDialog guard={guard} onClose={close} onDone={onDone} /> : null}
      {open?.kind === "remove" ? (
        <SearchDialog
          testid="search-name-remove"
          openedBy="row"
          title={t("admin.search.names.removeTitle")}
          description={tv("admin.search.names.removeBody", {
            term: open.row.term,
            other: open.row.other,
          })}
          submitLabel={t("admin.search.remove")}
          danger
          family={NAME_REFUSALS}
          guard={guard}
          run={async () => {
            await remove.mutateAsync({ id: open.row.id });
            onDone(t("admin.search.names.removed"));
          }}
          onClose={close}
        />
      ) : null}
    </section>
  );
}

/** Add two names of one thing. The door reads each as a search does and judges the pair. */
function NameDialog({
  guard,
  onClose,
  onDone,
}: Pick<BlockProps, "guard" | "onDone"> & { onClose: () => void }) {
  const { t } = useI18n();
  const save = useSearchWrite(setName);
  const gate = useFormGate();
  const [term, setTerm] = useState("");
  const [other, setOther] = useState("");
  const testid = "search-name-dialog";
  const mark = (field: string) => gate.marks.find((entry) => entry.field === field) ?? null;
  const read = [term, other].map((name) => parseText(name, { maxLength: NAME_MAX }));
  const fields = [
    { field: "term", key: "admin.search.names.col.term", value: term, set: setTerm },
    { field: "other", key: "admin.search.names.col.other", value: other, set: setOther },
  ] as const;

  return (
    <SearchDialog
      testid={testid}
      openedBy="add"
      title={t("admin.search.names.add")}
      description={t("admin.search.names.dialogBody")}
      submitLabel={t("common.save")}
      family={NAME_REFUSALS}
      values={VALUES}
      guard={guard}
      check={() => {
        if (!gate.try()) return false;
        return read.some((name) => name.kind === "invalid")
          ? "admin.search.names.error.badValue"
          : null;
      }}
      run={async () => {
        await save.mutateAsync({ term, other });
        onDone(t("admin.search.names.saved"));
      }}
      onClose={onClose}
    >
      {fields.map(({ field, key, value, set }) => (
        <Field
          key={field}
          id={`${testid}-${field}`}
          field={field}
          label={t(key)}
          required
          gate={gate}
          blank={value.trim() === ""}
          refusal={mark(field)}
          family={NAME_REFUSALS}
        >
          {(control) => (
            <Input
              {...control}
              data-testid={`${testid}-${field}`}
              autoComplete="off"
              value={value}
              onChange={(event) => set(event.target.value)}
            />
          )}
        </Field>
      ))}
    </SearchDialog>
  );
}
