import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2 } from "lucide-react";
import { useId, useState } from "react";

import { Field } from "@/components/forms/field";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { CARD_SURFACE } from "@/components/layout/surface";
import { FailureNotice } from "@/components/shell/failure-notice";
import { PageGuide, type BlockGuideSpec, type GuidePart } from "@/components/shell/page-guide";
import { ActionMessage } from "@/components/ui/action-message";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { PanelFooter, PanelHeader } from "@/components/ui/dialog-parts-facade";
import { Input } from "@/components/ui/input";
import { LoadingState } from "@/components/ui/loading-state";
import { Switch } from "@/components/ui/switch";
import { useCategoryTree } from "@/features/categories/category-tree";
import { useI18n } from "@/i18n";
import { entityName } from "@/i18n/entity";
import { readRefusal, refusalText } from "@/lib/refusal";
import { cn } from "@/lib/utils";

import { openList } from "./open-search";
import { SEARCH_ROW_REFUSALS } from "./searches-refusals";
import {
  changeSearch,
  deleteSearch,
  mySavedSearches,
  openedSearch,
  type SavedSearch,
  type SavedSearches,
} from "./searches-service";

export const SAVED_SEARCHES_KEY = ["my-saved-searches"] as const;
const NAME_MAX = 80;
/** The page's Guide: a row, telling, changing; texts under `savedSearches.guide.*`. */
const GUIDE: BlockGuideSpec = { prefix: "savedSearches", next: { to: "/account/saved" } };
const GUIDE_PARTS: readonly GuidePart[] = [{ key: "row" }, { key: "tell" }, { key: "change" }];

/**
 * STAGE 5, LANE L5C — SAVED SEARCHES, a page of the account: a row a search with its name, where
 * it looks and what is new; pressing it opens the list (which marks it opened). Telling of new ads
 * is a switch, the name is changed in its place, and Delete asks first. A search that rests, or
 * one with a part that is gone, says so.
 */
export function SavedSearchesPage() {
  const { t } = useI18n();
  const client = useQueryClient();
  const query = useQuery({ queryKey: SAVED_SEARCHES_KEY, queryFn: mySavedSearches, retry: false });
  const [removing, setRemoving] = useState<SavedSearch | null>(null);
  const searches = query.data?.searches ?? [];

  const put = (id: string, change: Partial<SavedSearch> | null) =>
    client.setQueryData<SavedSearches>(SAVED_SEARCHES_KEY, (held) =>
      held === undefined
        ? held
        : {
            ...held,
            searches: held.searches.flatMap((search) =>
              search.id !== id ? [search] : change === null ? [] : [{ ...search, ...change }],
            ),
          },
    );

  return (
    <PageShell as="main" width="wide" data-testid="saved-searches-page">
      <PageHeader
        title={t("nav.savedSearches")}
        guide={<PageGuide spec={GUIDE} title={t("nav.savedSearches")} parts={GUIDE_PARTS} />}
      />
      {query.isPending ? (
        <LoadingState label={t("common.loading")} className="mt-4 text-sm text-muted-foreground" />
      ) : null}
      {query.isError ? (
        <FailureNotice
          error={query.error}
          testid="saved-searches-failed"
          className="mt-4"
          subject={t("savedSearch.loadFailed")}
          onRetry={() => void query.refetch()}
        />
      ) : null}
      {query.isSuccess && searches.length === 0 ? (
        <p data-testid="saved-searches-empty" className="mt-4 text-sm text-muted-foreground">
          {t("savedSearch.empty")}
        </p>
      ) : null}
      <ul className="mt-4 grid gap-3">
        {searches.map((search) => (
          <SearchRow
            key={search.id}
            search={search}
            restDays={query.data?.restDays ?? 0}
            onChanged={(change) => put(search.id, change)}
            onRemove={() => setRemoving(search)}
          />
        ))}
      </ul>
      <RemoveSearch
        search={removing}
        onClose={() => setRemoving(null)}
        onRemoved={(id) => put(id, null)}
      />
    </PageShell>
  );
}

function SearchRow({
  search,
  restDays,
  onChanged,
  onRemove,
}: {
  search: SavedSearch;
  restDays: number;
  onChanged: (change: Partial<SavedSearch>) => void;
  onRemove: () => void;
}) {
  const { t, tv, entities, language } = useI18n();
  const { tree } = useCategoryTree();
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [failure, setFailure] = useState<unknown>(null);

  const category = search.categoryId === null ? undefined : tree.byId.get(search.categoryId);
  const where = [
    search.find.q,
    category === undefined
      ? search.categoryId === null
        ? t("savedSearch.category.all")
        : null
      : entityName("category", category, entities),
    search.locationId === null
      ? t("savedSearch.place.all")
      : entityName(
          "location",
          {
            id: search.locationId,
            nameEn: search.locationNameEn ?? "",
            nameAm: search.locationNameAm,
          },
          entities,
        ),
  ].filter((part) => part !== null && part !== undefined && part !== "");

  const write = async (door: () => Promise<void>, change: Partial<SavedSearch>) => {
    if (busy) return false;
    setBusy(true);
    setFailure(null);
    try {
      await door();
      onChanged(change);
      return true;
    } catch (refused) {
      console.error("[saved-search] change", refused);
      setFailure(refused);
      return false;
    } finally {
      setBusy(false);
    }
  };
  const open = async () => {
    // the list opens whether or not the mark was taken: only the count of what is new waits
    await openedSearch(search.id).catch((refused: unknown) =>
      console.error("[saved-search] saved_search_opened", refused),
    );
    openList(search, category?.slug ?? null);
  };
  const rename = async () => {
    const name = (renaming ?? "").trim();
    if (name === "") {
      setFailure("nameRequired");
      return;
    }
    if (name === search.name || (await write(() => changeSearch(search.id, { name }), { name })))
      setRenaming(null);
  };

  return (
    <li
      data-testid={`saved-search-${search.id}`}
      className={cn(CARD_SURFACE, "grid min-w-0 gap-2 p-4")}
    >
      {renaming === null ? (
        <Button
          bare
          type="button"
          data-testid="saved-search-open"
          className="block min-h-11 min-w-0 cursor-pointer text-start"
          onClick={() => void open()}
        >
          <span className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="min-w-0 font-semibold break-words text-foreground underline-offset-2 hover:underline">
              {search.name}
            </span>
            {search.newCount > 0 ? (
              <span
                data-testid="saved-search-new"
                className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground"
              >
                {tv("savedSearch.new", { count: search.newCount })}
              </span>
            ) : null}
          </span>
          <span className="mt-1 block min-w-0 text-sm break-words text-muted-foreground">
            {where.join(" · ")}
          </span>
        </Button>
      ) : (
        <form
          noValidate
          className="flex min-w-0 flex-wrap items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            void rename();
          }}
        >
          <Field
            id={`${id}-name`}
            field="name"
            label={t("savedSearch.name")}
            required={true}
            refusal={null}
          >
            {(field) => (
              <Input
                {...field}
                data-testid="saved-search-name"
                maxLength={NAME_MAX}
                value={renaming}
                disabled={busy}
                onChange={(event) => setRenaming(event.target.value)}
              />
            )}
          </Field>
          <Button size="touch" type="submit" disabled={busy} data-testid="saved-search-name-save">
            {t("adPage.save.add")}
          </Button>
          <Button
            size="touch"
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => {
              setRenaming(null);
              setFailure(null);
            }}
          >
            {t("common.cancel")}
          </Button>
        </form>
      )}
      {search.gone ? (
        <p data-testid="saved-search-gone" className="text-sm text-muted-foreground">
          {t("savedSearch.gone")}
        </p>
      ) : null}
      {search.pausedAt !== null ? (
        <p data-testid="saved-search-paused" className="text-sm text-muted-foreground">
          {tv("savedSearch.paused", { count: restDays })}
        </p>
      ) : null}
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <div className="min-w-0 flex-1">
          <Field
            id={`${id}-tell`}
            label={t("savedSearch.tell")}
            required={false}
            layout="inline"
            refusal={null}
          >
            {(control) => (
              <Switch
                {...control}
                data-testid="saved-search-tell"
                checked={search.alerts && search.pausedAt === null}
                disabled={busy}
                onCheckedChange={(tell) =>
                  void write(() => changeSearch(search.id, { tell }), {
                    alerts: tell,
                    pausedAt: null,
                  })
                }
              />
            )}
          </Field>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="touch"
          data-testid="saved-search-rename"
          disabled={busy || renaming !== null}
          onClick={() => {
            setFailure(null);
            setRenaming(search.name);
          }}
        >
          <Pencil aria-hidden="true" />
          {t("savedSearch.rename")}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="touch"
          className="text-destructive"
          data-testid="saved-search-delete"
          disabled={busy}
          onClick={onRemove}
        >
          <Trash2 aria-hidden="true" />
          {t("savedSearch.delete")}
        </Button>
      </div>
      <ActionMessage
        tone="error"
        testid="saved-search-refused"
        text={
          failure === null
            ? null
            : refusalText(readRefusal(failure, SEARCH_ROW_REFUSALS), t, undefined, language)
        }
      />
    </li>
  );
}

function RemoveSearch({
  search,
  onClose,
  onRemoved,
}: {
  search: SavedSearch | null;
  onClose: () => void;
  onRemoved: (id: string) => void;
}) {
  const { t, tv, language } = useI18n();
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<unknown>(null);
  const close = () => {
    setFailure(null);
    onClose();
  };
  const remove = async (id: string) => {
    setBusy(true);
    setFailure(null);
    try {
      await deleteSearch(id);
      onRemoved(id);
      close();
    } catch (refused) {
      console.error("[saved-search] saved_search_delete", refused);
      setFailure(refused);
    } finally {
      setBusy(false);
    }
  };
  return (
    <AlertDialog
      open={search !== null}
      onOpenChange={(next) => (next || busy ? undefined : close())}
    >
      {search === null ? null : (
        <AlertDialogContent bands size="narrow" data-testid="saved-search-delete-confirm">
          <PanelHeader tone="confirm" icon={<Trash2 />}>
            <AlertDialogTitle>{t("savedSearch.delete.title")}</AlertDialogTitle>
            <AlertDialogDescription className="break-words">
              {tv("savedSearch.delete.body", { name: search.name })}
            </AlertDialogDescription>
          </PanelHeader>
          <ActionMessage
            tone="error"
            testid="saved-search-delete-refused"
            className="px-4"
            text={
              failure === null
                ? null
                : refusalText(readRefusal(failure, SEARCH_ROW_REFUSALS), t, undefined, language)
            }
          />
          <PanelFooter>
            <AlertDialogCancel disabled={busy}>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              tone="destructive"
              data-testid="saved-search-delete-yes"
              disabled={busy}
              onClick={(event) => {
                event.preventDefault();
                void remove(search.id);
              }}
            >
              {t("savedSearch.delete")}
            </AlertDialogAction>
          </PanelFooter>
        </AlertDialogContent>
      )}
    </AlertDialog>
  );
}
