import { useId, useState } from "react";

import { Field } from "@/components/forms/field";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { saveNote } from "@/features/ad-page/save";
import { useI18n } from "@/i18n";
import { readRefusal, refusalText } from "@/lib/refusal";

import { SAVED_NOTE_REFUSALS } from "./saved-note-refusals";

const NOTE_MAX = 300;

/**
 * STAGE 5, LANE L5C — the private note's box. A failed save keeps the
 * words in it; `onDone` hands back the note as it now stands, or undefined when it was left alone.
 */
export function SavedNoteForm({
  publicId,
  note,
  onDone,
}: {
  publicId: string;
  note: string;
  onDone: (note?: string | null) => void;
}) {
  const { t, language } = useI18n();
  const id = useId();
  const [draft, setDraft] = useState(note);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<unknown>(null);

  const save = async () => {
    if (busy) return;
    const words = draft.trim();
    setBusy(true);
    setFailure(null);
    try {
      await saveNote(publicId, words);
      onDone(words === "" ? null : words);
    } catch (refused) {
      console.error("[save-error] save_listing_note", refused);
      setFailure(refused);
      setBusy(false);
    }
  };

  return (
    <form
      noValidate
      className="grid gap-2 text-sm"
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
    >
      <Field
        id={`${id}-note`}
        field="note"
        label={t("account.saved.note")}
        hint={t("account.saved.note.hint")}
        required={false}
        refusal={null}
      >
        {(field) => (
          <Textarea
            {...field}
            data-testid="saved-note-box"
            maxLength={NOTE_MAX}
            value={draft}
            disabled={busy}
            onChange={(event) => setDraft(event.target.value)}
          />
        )}
      </Field>
      <div className="flex flex-wrap gap-2">
        <Button size="touch" type="submit" disabled={busy} data-testid="saved-note-save">
          {t("adPage.save.add")}
        </Button>
        <Button
          size="touch"
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() => onDone()}
        >
          {t("common.cancel")}
        </Button>
      </div>
      <ActionMessage
        tone="error"
        testid="saved-note-refused"
        text={
          failure === null
            ? null
            : refusalText(readRefusal(failure, SAVED_NOTE_REFUSALS), t, undefined, language)
        }
      />
    </form>
  );
}
