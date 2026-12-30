import { FileUp } from "lucide-react";
import { useDeferredValue, useRef, useState } from "react";

import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import {
  DataTable,
  DataTablePagination,
  type DataTableColumn,
} from "@/components/shell/data-table";
import { noteFailure } from "@/components/shell/failure-reason";
import { RowActions } from "@/components/shell/row-actions";
import { TableActionButton, TableActions } from "@/components/shell/table-actions";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { useKeptPage } from "@/components/shell/use-kept-page";
import { ActionMessage } from "@/components/ui/action-message";
import { Input } from "@/components/ui/input";
import { LoadingState } from "@/components/ui/loading-state";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import { useCategoryTree } from "@/features/categories/category-tree";
import { useI18n } from "@/i18n";
import { entityName } from "@/i18n/entity";
import { useLanguageName } from "@/i18n/language-name";
import { formatNumber } from "@/lib/format";
import { ownValue } from "@/lib/own-key";
import { formatCountryName } from "@/lib/reader-locale";
import { readRefusal, refusalText } from "@/lib/refusal";

import { SEARCH_ANCHORS } from "./search-anchors";
import { SearchDialog } from "./search-dialog";
import { WORD_READ_REFUSALS, WORD_REFUSALS, WORD_ROW_REASONS } from "./search-refusals";
import { columnChoices, type BlockProps } from "./table-parts";
import { useCategoryWords, useSearchWrite } from "./use-search-console";
import {
  clearWord,
  readWordsFile,
  sendWords,
  type CategoryWord,
  type WordsCursor,
  type WordsRow,
  type WordsVerdict,
} from "./words-service";

const LOCKED = ["word"];
/** The refused lines a dialog lists; the rest are counted. */
const LINES_SHOWN = 20;

/**
 * STAGE 5, LANE L5W — THE EVERYDAY WORDS: what people call the things of a category, a word a row,
 * read a page at a time. A file is judged whole and shown before anything is written; a word is
 * removed by its row. Which languages and countries there are is the data's, never this file's.
 */
export function WordsSection({ guard, mayWrite, settling, onDone }: BlockProps) {
  const { t, tv, language, entities } = useI18n();
  const languageName = useLanguageName();
  const { tree } = useCategoryTree({ market: null });
  const kept = useKeptPage("ethio.admin.search.words.pageSize");
  const [typed, setTyped] = useState("");
  const word = useDeferredValue(typed.trim());
  /** Where each page after the first begins, as the door handed it. */
  const [starts, setStarts] = useState<readonly WordsCursor[]>([]);
  const query = useCategoryWords(word, starts[starts.length - 1] ?? null, kept.pageSize);
  const [hidden, toggleColumn] = useHiddenColumns("admin-search-words");
  const remove = useSearchWrite(clearWord);
  const send = useSearchWrite(sendWords);
  const input = useRef<HTMLInputElement>(null);
  const [removing, setRemoving] = useState<CategoryWord | null>(null);
  const [file, setFile] = useState<{ rows: WordsRow[]; verdict: WordsVerdict } | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const count = (value: number) => formatNumber(value, language);
  const next = query.data?.next ?? null;

  const categoryOf = (row: CategoryWord) => {
    const found = tree.byId.get(row.categoryId);
    return found === undefined
      ? t("admin.search.words.category.gone")
      : entityName("category", found, entities);
  };
  const choose = async (chosen: File) => {
    setProblem(null);
    const rows = readWordsFile(await chosen.text());
    if (rows === null) {
      setProblem(t("admin.search.words.error.badFile"));
      return;
    }
    try {
      const verdict = await guard(() => send.mutateAsync({ rows, write: false }));
      setFile({ rows, verdict });
    } catch (error) {
      const abort = stepUpAbortKey(error);
      if (abort !== undefined) {
        setProblem(abort === null ? null : t(abort));
        return;
      }
      noteFailure("[search] words file", error);
      setProblem(refusalText(readRefusal(error, WORD_REFUSALS), t, undefined, language));
    }
  };

  const columns: DataTableColumn<CategoryWord>[] = [
    {
      key: "word",
      header: t("admin.search.words.col.word"),
      priority: "primary",
      size: "name",
      card: "title",
      cell: (row) => (
        <span className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="min-w-0 break-words font-medium">{row.word}</span>
          {row.byAi && (
            <span className="text-caption text-muted-foreground">
              {t("admin.search.words.byAi")}
            </span>
          )}
        </span>
      ),
    },
    {
      key: "category",
      header: t("admin.search.words.col.category"),
      priority: "primary",
      size: "name",
      card: "meta",
      cell: (row) => <span className="break-words">{categoryOf(row)}</span>,
    },
    {
      key: "fit",
      header: t("admin.search.words.col.fit"),
      priority: "secondary",
      size: "short",
      card: "meta",
      cell: (row) =>
        t(row.fit === "main" ? "admin.search.words.fit.main" : "admin.search.words.fit.also"),
    },
    {
      key: "language",
      header: t("admin.search.words.col.language"),
      priority: "secondary",
      size: "short",
      card: "meta",
      cell: (row) => languageName(row.lang),
    },
    {
      key: "market",
      header: t("admin.search.words.col.market"),
      priority: "secondary",
      size: "short",
      card: "meta",
      cell: (row) =>
        row.market === null
          ? t("admin.search.words.market.every")
          : formatCountryName(row.market, language),
    },
  ];

  return (
    <section data-testid="search-words" className="min-w-0 space-y-3">
      <TableActions testid="search-words-header" title={t("admin.search.words.title")} level="h2">
        {mayWrite ? (
          <TableActionButton
            data-testid="search-words-upload"
            icon={<FileUp />}
            label={t("admin.search.words.upload")}
            disabled={settling}
            onClick={() => input.current?.click()}
          />
        ) : null}
      </TableActions>
      {mayWrite ? (
        <input
          ref={input}
          type="file"
          accept=".csv,text/csv"
          className="sr-only"
          tabIndex={-1}
          data-testid="search-words-file"
          aria-label={t("admin.search.words.upload")}
          onChange={(event) => {
            const chosen = event.target.files?.[0];
            // Reset first: choosing the same file again must fire again.
            event.target.value = "";
            if (chosen) void choose(chosen);
          }}
        />
      ) : null}
      <ActionMessage tone="error" testid="search-words-problem" text={problem} />
      <DataTable<CategoryWord>
        columns={visibleColumns(columns, hidden, LOCKED)}
        rows={query.data?.rows ?? []}
        rowKey={(row) => row.id}
        rowTestId={(row) => `search-word-${row.id}`}
        caption={t("admin.search.words.title")}
        guide={{
          prefix: "admin.search.words",
          anchor: SEARCH_ANCHORS.everyday,
          next: { section: "search", block: SEARCH_ANCHORS.names },
        }}
        cardUntil="lg"
        loading={query.isLoading}
        loadingState={<LoadingState label={t("common.loading")} className="text-sm" />}
        error={query.error}
        retry={() => void query.refetch()}
        errorState={
          <p role="alert" className="text-sm text-destructive">
            {refusalText(readRefusal(query.error, WORD_READ_REFUSALS), t, undefined, language)}
          </p>
        }
        emptyState={
          <p data-testid="search-words-empty" className="text-sm text-muted-foreground">
            {t(word === "" ? "admin.search.words.empty" : "admin.search.noneFound")}
          </p>
        }
        toolbar={
          <TableToolbar
            testid="search-words-toolbar"
            search={
              <Input
                data-testid="search-words-find"
                aria-label={t("admin.search.words.find")}
                placeholder={t("admin.search.words.find")}
                value={typed}
                onChange={(event) => {
                  setTyped(event.target.value);
                  setStarts([]);
                }}
              />
            }
            columns={
              <ColumnsButton
                testid="search-words-columns"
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
                  testid={`search-word-actions-${row.id}`}
                  name={row.word}
                  remove={{
                    label: t("admin.search.remove"),
                    disabled: settling,
                    onSelect: () => setRemoving(row),
                  }}
                />
              )
            : undefined
        }
        pagination={
          <DataTablePagination
            testid="search-words-pagination"
            offset={starts.length * kept.pageSize}
            pageSize={kept.pageSize}
            total={query.data?.total}
            pageSizeOptions={kept.pageSizeOptions}
            onPageSize={(size) => {
              kept.setPageSize(size);
              setStarts([]);
            }}
            onPrevious={() => setStarts((held) => held.slice(0, -1))}
            onNext={() => {
              if (next !== null) setStarts((held) => [...held, next]);
            }}
          />
        }
      />
      {file === null ? null : (
        <SearchDialog
          testid="search-words-dialog"
          openedBy="upload"
          title={t("admin.search.words.judged.title")}
          description={tv("admin.search.words.judged.body", {
            add: count(file.verdict.add),
            change: count(file.verdict.change),
            same: count(file.verdict.same),
          })}
          submitLabel={t("common.save")}
          family={WORD_REFUSALS}
          guard={guard}
          check={() =>
            file.verdict.refused.length > 0
              ? "admin.search.words.error.refused"
              : file.verdict.add + file.verdict.change === 0
                ? "admin.search.words.error.nothing"
                : null
          }
          run={async () => {
            const written = await send.mutateAsync({ rows: file.rows, write: true });
            // The list moved since the file was judged: say what is refused now, write no more.
            if (written.refused.length > 0) {
              setFile({ rows: file.rows, verdict: written });
              throw new Error("admin_category_words_set: a part was refused");
            }
            setStarts([]);
            onDone(t("admin.search.words.saved"));
          }}
          onClose={() => setFile(null)}
        >
          <RefusedLines refused={file.verdict.refused} />
        </SearchDialog>
      )}
      {removing === null ? null : (
        <SearchDialog
          testid="search-word-remove"
          openedBy="row"
          title={t("admin.search.words.removeTitle")}
          description={tv("admin.search.words.removeBody", {
            word: removing.word,
            category: categoryOf(removing),
          })}
          submitLabel={t("admin.search.remove")}
          danger
          family={WORD_REFUSALS}
          guard={guard}
          run={async () => {
            await remove.mutateAsync({ id: removing.id });
            onDone(t("admin.search.words.removed"));
          }}
          onClose={() => setRemoving(null)}
        />
      )}
    </section>
  );
}

function RefusedLines({ refused }: { refused: WordsVerdict["refused"] }) {
  const { t, tv, language } = useI18n();
  const count = (value: number) => formatNumber(value, language);
  if (refused.length === 0) return null;
  const more = refused.length - LINES_SHOWN;
  return (
    <div data-testid="search-words-refused" className="min-w-0 space-y-1 text-sm">
      <p className="font-medium">
        {tv("admin.search.words.judged.refused", { count: count(refused.length) })}
      </p>
      <ul className="list-disc space-y-1 ps-5">
        {refused.slice(0, LINES_SHOWN).map(({ line, reason }) => (
          <li key={line} className="break-words">
            {tv("admin.search.words.judged.line", {
              line: count(line),
              reason: t(ownValue(WORD_ROW_REASONS, reason) ?? "admin.search.words.row.badValue"),
            })}
          </li>
        ))}
      </ul>
      {more > 0 ? <p>{tv("admin.search.words.judged.more", { count: count(more) })}</p> : null}
    </div>
  );
}
