import { useNavigate } from "@tanstack/react-router";
import { BellPlus } from "lucide-react";
import { Suspense, useEffect, useRef, useState } from "react";

import { useShell } from "@/components/shell-context";
import { signInReturn } from "@/components/shell/sign-in-return";
import { Button } from "@/components/ui/button";
import { useCategoryTree } from "@/features/categories/category-tree";
import type { FindSpec } from "@/features/feed/find-spec";
import { useI18n } from "@/i18n";
import { entityName } from "@/i18n/entity";
import { resilientLazy } from "@/lib/resilient-lazy";

import { usePressWhenKnown } from "./press-when-known";

const SaveSearchDialog = resilientLazy(
  () => import("./save-search-dialog").then((module) => module.SaveSearchDialog),
  "the save search dialog",
  () => null,
);
/** What the address carries through sign-in: the dialog opens on return. */
const HASH = "#save-search";

/**
 * STAGE 5, LANE L5C — SAVE THIS SEARCH, on the find bar of a list that asks something. Signed out
 * it goes to sign-in and the dialog opens on return to the same list.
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
  const show = () => {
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
    show();
  }, [signedIn]);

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
      show();
      return;
    }
    const { pathname, search } = window.location;
    void navigate({ to: "/auth", search: signInReturn(`${pathname}${search}${HASH}`) });
  });

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="h-11 md:pointer-fine:h-9"
        data-testid="save-search"
        aria-label={signedIn || authLoading ? undefined : t("savedSearch.signIn")}
        onClick={press}
      >
        <BellPlus aria-hidden="true" />
        {t("savedSearch.save")}
      </Button>
      {opened > 0 ? (
        <Suspense fallback={null}>
          <SaveSearchDialog
            key={opened}
            open={open}
            onOpenChange={setOpen}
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
