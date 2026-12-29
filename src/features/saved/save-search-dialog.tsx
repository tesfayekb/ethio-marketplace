import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Bookmark } from "lucide-react";
import { useId, useState } from "react";

import { Field } from "@/components/forms/field";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { PanelBody, PanelFooter, PanelHeader } from "@/components/ui/dialog-parts-facade";
import { Input } from "@/components/ui/input";
import type { FindSpec } from "@/features/feed/find-spec";
import { useI18n } from "@/i18n";
import { refreshAfterWrite } from "@/lib/refresh-after-write";
import { readRefusal, refusalText } from "@/lib/refusal";

import { SAVE_SEARCH_REFUSALS } from "./searches-refusals";
import { SAVED_SEARCHES_KEY, saveSearch } from "./searches-service";

/** The longest name the door keeps. */
const NAME_MAX = 80;

/**
 * STAGE 5, LANE L5C — "Save this search": its name (filled from the words, the category and the
 * place) and whether it tells of new ads. Fetched on the first press and mounted afresh each time.
 */
export function SaveSearchDialog({
  open,
  onOpenChange,
  kept,
  suggested,
  categoryId,
  placeId,
  find,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The member has kept this very search: the dialog says so and where it is. */
  kept: boolean;
  suggested: string;
  categoryId: string | null;
  placeId: string | null;
  find: FindSpec;
}) {
  const { t, language } = useI18n();
  const client = useQueryClient();
  const id = useId();
  const [name, setName] = useState(suggested.slice(0, NAME_MAX));
  const [tell, setTell] = useState(true);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<unknown>(null);
  const [done, setDone] = useState<"saved" | "silent" | "already" | null>(kept ? "already" : null);

  const save = async () => {
    if (busy) return;
    if (name.trim() === "") {
      setFailure("nameRequired");
      return;
    }
    setBusy(true);
    setFailure(null);
    try {
      const { already, tells } = await saveSearch({
        name: name.trim(),
        categoryId,
        placeId,
        find,
        tell,
      });
      // the button then says it is saved
      void refreshAfterWrite(client, { queryKey: SAVED_SEARCHES_KEY });
      setDone(already ? "already" : tell && !tells ? "silent" : "saved");
    } catch (refused) {
      console.error("[saved-search] save_search", refused);
      setFailure(refused);
    } finally {
      setBusy(false);
    }
  };
  const refusal =
    failure === null
      ? null
      : refusalText(readRefusal(failure, SAVE_SEARCH_REFUSALS), t, undefined, language);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent bands aria-describedby={`${id}-body`}>
        <PanelHeader icon={<Bookmark />}>
          <DialogTitle>{t("savedSearch.save")}</DialogTitle>
          <DialogDescription id={`${id}-body`}>{t("savedSearch.save.body")}</DialogDescription>
        </PanelHeader>
        <PanelBody>
          {done === null ? (
            <form
              id={`${id}-form`}
              noValidate
              className="grid gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                void save();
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
                    data-testid="save-search-name"
                    maxLength={NAME_MAX}
                    value={name}
                    disabled={busy}
                    onChange={(event) => setName(event.target.value)}
                  />
                )}
              </Field>
              <Field
                id={`${id}-tell`}
                field="tell"
                label={t("savedSearch.tell")}
                hint={t("savedSearch.tell.hint")}
                required={false}
                marked={false}
                refusal={null}
                layout="choice"
              >
                {(field) => (
                  <input
                    type="checkbox"
                    {...field}
                    className="mt-0.5 size-5 accent-primary"
                    data-testid="save-search-tell"
                    checked={tell}
                    disabled={busy}
                    onChange={(event) => setTell(event.target.checked)}
                  />
                )}
              </Field>
              <ActionMessage tone="error" text={refusal} testid="save-search-refused" />
            </form>
          ) : (
            <ActionMessage
              tone="done"
              testid="save-search-done"
              text={t(
                done === "already"
                  ? "savedSearch.already"
                  : done === "silent"
                    ? "savedSearch.savedSilent"
                    : "savedSearch.saved",
              )}
            />
          )}
        </PanelBody>
        <PanelFooter>
          {done === null ? (
            <>
              <Button
                size="touch"
                variant="outline"
                disabled={busy}
                onClick={() => onOpenChange(false)}
              >
                {t("common.cancel")}
              </Button>
              <Button
                size="touch"
                type="submit"
                form={`${id}-form`}
                data-testid="save-search-send"
                disabled={busy}
              >
                {t("adPage.save.add")}
              </Button>
            </>
          ) : (
            <>
              <Button asChild size="touch" variant="outline">
                <Link to="/account/saved-searches" data-testid="save-search-open">
                  {t("nav.savedSearches")}
                </Link>
              </Button>
              <Button size="touch" onClick={() => onOpenChange(false)}>
                {t("common.close")}
              </Button>
            </>
          )}
        </PanelFooter>
      </DialogContent>
    </Dialog>
  );
}
