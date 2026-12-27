import { useState } from "react";

import { Field } from "@/components/forms/field";
import { useFormGate } from "@/components/forms/use-form-gate";
import { Input } from "@/components/ui/input";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n } from "@/i18n";
import { parseText } from "@/lib/parse-input";

import { cleanLetter, isOneLetter, scriptOf } from "./letter-script";
import { SearchDialog } from "./search-dialog";
import { LETTER_REFUSALS } from "./search-refusals";
import { NOTE_MAX, clearLetter, setLetter, type LetterRule } from "./search-service";
import { useSearchWrite } from "./use-search-console";

interface DialogProps {
  guard: GuardFn;
  onClose: () => void;
  onDone: (words: string) => void;
}

/**
 * L5B2 (Stage 5) — ADD OR CHANGE A LETTER RULE: the letter, the letter it is read as, and a note. The
 * script is read from the first letter itself (letter-script.ts), so nobody types it. A changed row
 * keeps its letter: another letter is another rule.
 */
export function LetterDialog({
  row,
  guard,
  onClose,
  onDone,
}: DialogProps & { row: LetterRule | null }) {
  const { t, tv } = useI18n();
  const save = useSearchWrite(setLetter);
  const gate = useFormGate();
  const [from, setFrom] = useState(row?.from ?? "");
  const [to, setTo] = useState(row?.to ?? "");
  const [note, setNote] = useState(row?.note ?? "");
  const testid = "search-letter-dialog";
  const mark = (field: string) => gate.marks.find((entry) => entry.field === field) ?? null;
  const read = { from: cleanLetter(from), to: cleanLetter(to) };

  return (
    <SearchDialog
      testid={testid}
      openedBy={row === null ? "add" : "row"}
      title={
        row === null
          ? t("admin.search.letters.add")
          : tv("admin.search.letters.changeTitle", { letter: row.from })
      }
      description={t("admin.search.letters.dialogBody")}
      submitLabel={t("common.save")}
      family={LETTER_REFUSALS}
      values={{ max: NOTE_MAX }}
      guard={guard}
      check={() => {
        if (!gate.try()) return false;
        const noted = parseText(note, { maxLength: NOTE_MAX });
        return isOneLetter(read.from) &&
          isOneLetter(read.to) &&
          read.from !== read.to &&
          noted.kind !== "invalid"
          ? null
          : "admin.search.letters.error.badValue";
      }}
      run={async () => {
        const noted = parseText(note, { maxLength: NOTE_MAX });
        await save.mutateAsync({
          ...read,
          script: scriptOf(read.from),
          note: noted.kind === "text" ? noted.value : null,
        });
        onDone(t("admin.search.letters.saved"));
      }}
      onClose={onClose}
    >
      <Field
        id={`${testid}-from`}
        field="from"
        label={t("admin.search.letters.col.from")}
        required
        gate={gate}
        blank={read.from === ""}
        refusal={mark("from")}
        family={LETTER_REFUSALS}
      >
        {(control) => (
          <Input
            {...control}
            data-testid={`${testid}-from`}
            autoComplete="off"
            value={from}
            readOnly={row !== null}
            onChange={(event) => setFrom(event.target.value)}
          />
        )}
      </Field>
      <Field
        id={`${testid}-to`}
        field="to"
        label={t("admin.search.letters.col.to")}
        required
        gate={gate}
        blank={read.to === ""}
        refusal={mark("to")}
        family={LETTER_REFUSALS}
      >
        {(control) => (
          <Input
            {...control}
            data-testid={`${testid}-to`}
            autoComplete="off"
            value={to}
            onChange={(event) => setTo(event.target.value)}
          />
        )}
      </Field>
      <Field
        id={`${testid}-note`}
        field="note"
        label={t("admin.search.letters.col.note")}
        required={false}
        refusal={null}
      >
        {(control) => (
          <Input
            {...control}
            data-testid={`${testid}-note`}
            maxLength={NOTE_MAX}
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        )}
      </Field>
    </SearchDialog>
  );
}

/** Take a letter rule away: the two letters are two letters again. */
export function LetterRemoveDialog({
  row,
  guard,
  onClose,
  onDone,
}: DialogProps & { row: LetterRule }) {
  const { t, tv } = useI18n();
  const remove = useSearchWrite(clearLetter);
  return (
    <SearchDialog
      testid="search-letter-remove"
      openedBy="row"
      title={t("admin.search.letters.removeTitle")}
      description={tv("admin.search.letters.removeBody", { from: row.from, to: row.to })}
      submitLabel={t("admin.search.remove")}
      danger
      family={LETTER_REFUSALS}
      guard={guard}
      run={async () => {
        await remove.mutateAsync({ from: row.from });
        onDone(t("admin.search.letters.removed"));
      }}
      onClose={onClose}
    />
  );
}
