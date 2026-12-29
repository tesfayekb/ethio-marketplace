import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { Suspense, useEffect, useRef, useState } from "react";

import { FIND_TOOL, FIND_TOOL_WORDS, FindTool } from "@/components/marketplace/find-tool";
import { useShell } from "@/components/shell-context";
import { signInReturn } from "@/components/shell/sign-in-return";
import { Button } from "@/components/ui/button";
import { useCategoryTree } from "@/features/categories/category-tree";
import { findQuery, type FindSpec } from "@/features/feed/find-spec";
import { useI18n } from "@/i18n";
import { entityName } from "@/i18n/entity";
import { resilientLazy } from "@/lib/resilient-lazy";
import { cn } from "@/lib/utils";

import { usePressWhenKnown } from "./press-when-known";
import { mySavedSearches, SAVED_SEARCHES_KEY } from "./searches-service";

const SaveSearchDialog = resilientLazy(
  () => import("./save-search-dialog").then((module) => module.SaveSearchDialog),
  "the save search dialog",
  () => null,
);
/** What the address carries through sign-in: the dialog opens on return. */
const HASH = "#save-search";
/** How long a page trusts the kept searches it read. */
const FRESH = 5 * 60_000;
/** Two searches are one when only their order differs, as the door judges them (`save_search`). */
const askedBy = (find: FindSpec) => findQuery({ ...find, sort: "best" });

/**
 * STAGE 5, LANE L5C — SAVE THIS SEARCH, on the find bar of a list that asks something. Signed out
 * it goes to sign-in and the dialog opens on return to the same list. L5K (DEC-877): an icon in the
 * bar's one row; a search the member has kept already says so, and its press says where it is.
 */
export function SaveSearchButton({
  find,
  categoryId,
  placeId,
  place,
}: {
  find: FindSpec;
  categoryId: string | null;
  placeId: string | null;
  /** The name of the place the list covers, or null for everywhere. */
  place: string | null;
}) {
  const { t, entities } = useI18n();
  const { user, authLoading } = useShell();
  const { tree } = useCategoryTree();
  const navigate = useNavigate();
  const [opened, setOpened] = useState(0);
  const [open, setOpen] = useState(false);
  const [shownKept, setShownKept] = useState(false);
  const show = (already: boolean) => {
    setShownKept(already);
    setOpened((times) => times + 1);
    setOpen(true);
  };
  const signedIn = user !== null;
  const returned = useRef(false);
  useEffect(() => {
    if (!signedIn || returned.current || window.location.hash !== HASH) return;
    returned.current = true;
    const { pathname, search } = window.location;
    window.history.replaceState(window.history.state, "", pathname + search);
    show(false);
  }, [signedIn]);

  const searches = useQuery({
    queryKey: SAVED_SEARCHES_KEY,
    queryFn: mySavedSearches,
    enabled: signedIn,
    retry: false,
    staleTime: FRESH,
  });
  const kept =
    signedIn &&
    (searches.data?.searches ?? []).some(
      (search) =>
        search.categoryId === categoryId &&
        search.locationId === placeId &&
        askedBy(search.find) === askedBy(find),
    );

  const category = categoryId === null ? undefined : tree.byId.get(categoryId);
  const suggested = [
    find.q,
    category === undefined ? null : entityName("category", category, entities),
    place,
  ]
    .filter((part) => part !== null && part !== undefined && part !== "")
    .join(", ");
  const press = usePressWhenKnown(!authLoading, () => {
    if (signedIn) {
      show(kept);
      return;
    }
    const { pathname, search } = window.location;
    void navigate({ to: "/auth", search: signInReturn(`${pathname}${search}${HASH}`) });
  });

  const label = t(
    kept ? "savedSearch.kept" : signedIn || authLoading ? "savedSearch.save" : "savedSearch.signIn",
  );
  return (
    <>
      <FindTool label={label}>
        <Button
          type="button"
          variant="outline"
          className={cn(FIND_TOOL, kept && "text-primary")}
          data-testid="save-search"
          data-kept={kept}
          aria-label={label}
          onClick={press}
        >
          {kept ? <BookmarkCheck aria-hidden="true" /> : <Bookmark aria-hidden="true" />}
          <span className={FIND_TOOL_WORDS}>
            {t(kept ? "adPage.save.saved" : "savedSearch.save")}
          </span>
        </Button>
      </FindTool>
      {opened > 0 ? (
        <Suspense fallback={null}>
          <SaveSearchDialog
            key={opened}
            open={open}
            onOpenChange={setOpen}
            kept={shownKept}
            suggested={suggested}
            categoryId={categoryId}
            placeId={placeId}
            find={find}
          />
        </Suspense>
      ) : null}
    </>
  );
}
