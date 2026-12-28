import { useId, useState } from "react";

import { Field } from "@/components/forms/field";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { PanelBody, PanelFooter, PanelHeader } from "@/components/ui/dialog-parts-facade";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/i18n";

import { INBOX_LIMITS } from "./inbox-refusals";
import type { DeskNote, NoteInput } from "./inbox-service";
import { MarketChoice } from "./market-choice";
import { newNoteKey } from "./note-key";

/** What the note editor is opened for. */
export type NoteAsk =
  /** A new note; `filled` is a suggested answer's words and market, saved on (the switch locked). */
  | { mode: "new"; filled?: Readonly<{ text: string; countries: readonly string[] }> }
  /** A note as it stands: every stored field is kept. */
  | { mode: "change"; note: DeskNote };

/**
 * lovable-lx7 (item 4) — A NOTE'S EDITOR (`admin_desk_note_set`): the text (1 to 2,000
 * characters, said before any call), the markets it is for (Every market, or a choice of the
 * site's) and whether it is on. A new note's key is made by code, once for the editor, so a
 * retry writes the same note. The door's refusal (a link off the site among them) stands above
 * the buttons and the typed words stay.
 */
export function NoteEditor({
  ask,
  markets,
  busy,
  refusal,
  onCancel,
  onSave,
}: {
  ask: NoteAsk;
  /** The site's markets, by code. */
  markets: readonly string[];
  busy: boolean;
  refusal: string | null;
  onCancel: () => void;
  onSave: (input: NoteInput) => void;
}) {
  const { t } = useI18n();
  const id = useId();
  const stored = ask.mode === "change" ? ask.note : null;
  const filled = ask.mode === "new" ? ask.filled : undefined;
  const [key] = useState(() => stored?.key ?? newNoteKey());
  const [text, setText] = useState(stored?.text ?? filled?.text ?? "");
  const [countries, setCountries] = useState<readonly string[]>(
    stored?.countries ?? filled?.countries ?? [],
  );
  const [on, setOn] = useState(stored?.on ?? true);
  const [tried, setTried] = useState(false);
  const kept = text.trim();
  const bad = kept.length < 1 || kept.length > INBOX_LIMITS.noteText;
  return (
    <AlertDialog
      open
      onOpenChange={(next) => {
        if (!next && !busy) onCancel();
      }}
    >
      <AlertDialogContent data-testid="inbox-note-editor" bands size="narrow">
        <PanelHeader>
          <AlertDialogTitle>
            {t(stored === null ? "admin.inbox.notes.new" : "admin.inbox.notes.change")}
          </AlertDialogTitle>
          <AlertDialogDescription>{t("admin.inbox.notes.intro")}</AlertDialogDescription>
        </PanelHeader>
        <PanelBody>
          <div className="min-w-0 space-y-3">
            <Field
              id={`${id}-text`}
              field="text"
              label={t("admin.inbox.notes.col.text")}
              required
              refusal={tried && bad ? { field: "text", reason: "badValue:text" } : null}
              family={{ words: { badValue: "admin.inbox.notes.error.text" } }}
              refusalTestId="inbox-note-text-refusal"
            >
              {(control) => (
                <Textarea
                  {...control}
                  data-testid="inbox-note-text"
                  rows={6}
                  value={text}
                  disabled={busy}
                  onChange={(event) => setText(event.target.value)}
                />
              )}
            </Field>
            <MarketChoice
              id={`${id}-markets`}
              testid="inbox-note-markets"
              markets={markets}
              value={countries}
              disabled={busy}
              onChange={setCountries}
            />
            <Field
              id={`${id}-on`}
              field="on"
              label={t("admin.inbox.answers.isOn")}
              required={false}
              refusal={null}
              layout="inline"
            >
              {(control) => (
                <Switch
                  {...control}
                  data-testid="inbox-note-on"
                  checked={on}
                  disabled={busy || filled !== undefined}
                  onCheckedChange={setOn}
                />
              )}
            </Field>
            <ActionMessage tone="error" testid="inbox-note-problem" text={refusal} />
          </div>
        </PanelBody>
        <PanelFooter>
          <AlertDialogCancel disabled={busy} data-testid="inbox-note-cancel">
            {t("common.cancel")}
          </AlertDialogCancel>
          <Button
            type="button"
            className="min-h-11"
            data-testid="inbox-note-save"
            disabled={busy}
            onClick={() => {
              setTried(true);
              if (bad) return;
              onSave({ key, text: kept, countries, on });
            }}
          >
            {t("admin.inbox.notes.save")}
          </Button>
        </PanelFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default NoteEditor;
