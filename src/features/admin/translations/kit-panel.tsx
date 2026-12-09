import { useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";

import { Field } from "@/components/forms/field";
import { CARD_SURFACE } from "@/components/layout/surface";
import { FailureNotice } from "@/components/shell/failure-notice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoadingState } from "@/components/ui/loading-state";
import { Textarea } from "@/components/ui/textarea";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";
import type { MessageKey } from "@/i18n/types";
import { readRefusal, refusalCode, type Refusal } from "@/lib/refusal";

import {
  KIT_LIMITS,
  KIT_REFUSALS,
  addKitEntry,
  changeKitEntry,
  setKitEntryActive,
  setKitGuide,
  type KitEntry,
  type KitKind,
  type KitWriteResult,
} from "./kit-service";
import { translationRefusalKey } from "./translations-service";
import { kitQueryKey, useKit } from "./use-kit";

/**
 * LTR-1 (ACT-037) — THE KIT PANEL, the one-language page's third scope choice, loaded on demand
 * (`resilientLazy`, strings-page.tsx). Three lists (the language's terms, its keep words, the keep
 * words of every language) and the style guide. Readers who may call the reader door see them;
 * each writing control shows by `mayCall` for its own door. Every refusal is read by the one
 * reader with the kit's family; a field's refusal is drawn at its field. A term and a guide are
 * drawn as text, never as markup, in the language's own direction.
 */

type ListId = "term" | "keep" | "shared";
type Editing = { list: ListId; entry: KitEntry | null } | null;

const FIELD_REFUSALS = new Set(["required", "tooLong", "badValue"]);
const ENTRY_FIELDS = new Set(["source", "target", "note"]);

const LIST_WORDS: Record<ListId, { title: MessageKey; help: MessageKey; empty: MessageKey }> = {
  term: {
    title: "admin.translations.kit.term.title",
    help: "admin.translations.kit.term.help",
    empty: "admin.translations.kit.term.empty",
  },
  keep: {
    title: "admin.translations.kit.keep.title",
    help: "admin.translations.kit.keep.help",
    empty: "admin.translations.kit.keep.empty",
  },
  shared: {
    title: "admin.translations.kit.shared.title",
    help: "admin.translations.kit.shared.help",
    empty: "admin.translations.kit.shared.empty",
  },
};

const RESULT_WORDS: Record<KitWriteResult, MessageKey> = {
  added: "admin.translations.kit.added",
  changed: "admin.translations.kit.changed",
  unchanged: "admin.translations.kit.unchanged",
};

/** A refusal that names one of the given fields, for the Field that earned it; else null. */
function fieldRefusal(failure: unknown, fields: ReadonlySet<string>): Refusal | null {
  const code = refusalCode(failure);
  const tail = readRefusal(failure, KIT_REFUSALS).tail?.trim();
  if (code === null || !FIELD_REFUSALS.has(code) || tail === undefined || !fields.has(tail))
    return null;
  return { field: tail, reason: code };
}

export function KitPanel({ lang, rtl, guard }: { lang: string; rtl: boolean; guard: GuardFn }) {
  const { t } = useI18n();
  const { mayCall } = useMayCall();
  const mayRead = mayCall({ door: "admin_translation_kit" });
  const mayWrite = mayCall({ door: "admin_set_translation_term" });
  const mayStyle = mayCall({ door: "admin_set_translation_style" });
  const kit = useKit(lang, mayRead);
  const client = useQueryClient();
  const [editing, setEditing] = useState<Editing>(null);
  const [showRetired, setShowRetired] = useState(false);
  const [notice, setNotice] = useState<MessageKey | null>(null);
  const [errorKey, setErrorKey] = useState<MessageKey | null>(null);
  const [busy, setBusy] = useState(false);

  const reread = () => client.invalidateQueries({ queryKey: kitQueryKey(lang) });

  /** One call at a time; the kit is read again after every save and every refusal of a gone entry. */
  const run = async (action: () => Promise<KitWriteResult | void>, done?: MessageKey) => {
    setBusy(true);
    setNotice(null);
    setErrorKey(null);
    try {
      const result = await guard(action);
      // An action's own words (retired, restored) win, except that nothing saved is said as such.
      setNotice(
        result === "unchanged" || (result !== undefined && done === undefined)
          ? RESULT_WORDS[result]
          : (done ?? null),
      );
      await reread();
      return true;
    } catch (failure: unknown) {
      if (refusalCode(failure) === "unknownTerm") await reread();
      throw failure;
    } finally {
      setBusy(false);
    }
  };

  if (!mayRead) return null;
  if (kit.isPending)
    return (
      <LoadingState
        label={t("admin.translations.kit.loading")}
        className="text-sm text-muted-foreground"
      />
    );
  if (kit.isError)
    return (
      <FailureNotice
        testid="kit-read-error"
        subject={t("admin.translations.kit.readFailed")}
        error={kit.error}
        onRetry={() => void kit.refetch()}
      />
    );

  const entries = kit.data.entries.filter((entry) => showRetired || entry.active);
  const lists: ReadonlyArray<{ id: ListId; kind: KitKind; rows: KitEntry[] }> = [
    {
      id: "term",
      kind: "term",
      rows: entries.filter((entry) => entry.kind === "term" && entry.langCode === lang),
    },
    {
      id: "keep",
      kind: "keep",
      rows: entries.filter((entry) => entry.kind === "keep" && entry.langCode === lang),
    },
    {
      id: "shared",
      kind: "keep",
      rows: entries.filter((entry) => entry.kind === "keep" && entry.langCode === null),
    },
  ];

  const toggle = (entry: KitEntry, active: boolean) =>
    void run(
      () => setKitEntryActive(entry, active),
      active ? "admin.translations.kit.restoredDone" : "admin.translations.kit.retiredDone",
    ).catch((failure: unknown) => setErrorKey(translationRefusalKey(failure, KIT_REFUSALS)));

  return (
    <div className="min-w-0 space-y-4" data-testid="kit-panel">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          aria-pressed={showRetired}
          data-testid="kit-show-retired"
          onClick={() => setShowRetired((value) => !value)}
        >
          {t("admin.translations.kit.showRetired")}
        </Button>
      </div>
      {notice === null ? null : (
        <p role="status" className="text-sm text-muted-foreground" data-testid="kit-notice">
          {t(notice)}
        </p>
      )}
      {errorKey === null ? null : (
        <p role="alert" className="text-sm text-destructive" data-testid="kit-error">
          {t(errorKey)}
        </p>
      )}
      {lists.map((list) => (
        <section
          key={list.id}
          className={`${CARD_SURFACE} min-w-0 space-y-3 p-4`}
          data-testid={`kit-list-${list.id}`}
        >
          <div className="space-y-1">
            <h2 className="font-display text-base font-semibold">{t(LIST_WORDS[list.id].title)}</h2>
            <p className="text-sm text-muted-foreground">{t(LIST_WORDS[list.id].help)}</p>
          </div>
          {list.rows.length === 0 ? (
            <p className="text-sm text-muted-foreground" data-testid={`kit-empty-${list.id}`}>
              {t(LIST_WORDS[list.id].empty)}
            </p>
          ) : (
            <ul className="min-w-0 divide-y divide-border">
              {list.rows.map((entry) =>
                editing?.entry?.id === entry.id ? (
                  <li key={entry.id} className="py-2">
                    <EntryEditor
                      lang={lang}
                      rtl={rtl}
                      list={list.id}
                      kind={list.kind}
                      entry={entry}
                      busy={busy}
                      run={run}
                      onClose={() => setEditing(null)}
                    />
                  </li>
                ) : (
                  <li
                    key={entry.id}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2 py-2"
                    data-testid="kit-entry"
                    data-active={entry.active}
                  >
                    <div className="min-w-0 space-y-0.5 text-sm">
                      <p className="break-words font-medium" dir="ltr">
                        {entry.source}
                      </p>
                      {entry.target === null ? null : (
                        <p className="break-words" dir={rtl ? "rtl" : "ltr"}>
                          {entry.target}
                        </p>
                      )}
                      {entry.note === null ? null : (
                        <p className="break-words text-muted-foreground">{entry.note}</p>
                      )}
                      {entry.active ? null : (
                        <p className="text-muted-foreground" data-testid="kit-entry-retired">
                          {t("admin.translations.kit.retired")}
                        </p>
                      )}
                    </div>
                    {mayWrite ? (
                      <div className="flex shrink-0 flex-wrap justify-end gap-2">
                        {entry.active ? (
                          <Button
                            type="button"
                            variant="outline"
                            className="min-h-11"
                            disabled={busy}
                            data-testid="kit-entry-edit"
                            onClick={() => setEditing({ list: list.id, entry })}
                          >
                            {t("admin.translations.kit.edit")}
                          </Button>
                        ) : null}
                        <Button
                          type="button"
                          variant="outline"
                          className="min-h-11"
                          disabled={busy}
                          data-testid={entry.active ? "kit-entry-retire" : "kit-entry-restore"}
                          onClick={() => toggle(entry, !entry.active)}
                        >
                          {t(
                            entry.active
                              ? "admin.translations.kit.retire"
                              : "admin.translations.kit.restore",
                          )}
                        </Button>
                      </div>
                    ) : null}
                  </li>
                ),
              )}
            </ul>
          )}
          {mayWrite ? (
            editing !== null && editing.list === list.id && editing.entry === null ? (
              <EntryEditor
                lang={lang}
                rtl={rtl}
                list={list.id}
                kind={list.kind}
                entry={null}
                busy={busy}
                run={run}
                onClose={() => setEditing(null)}
              />
            ) : (
              <Button
                type="button"
                variant="outline"
                className="min-h-11"
                disabled={busy}
                data-testid={`kit-add-${list.id}`}
                onClick={() => setEditing({ list: list.id, entry: null })}
              >
                {t("admin.translations.kit.add")}
              </Button>
            )
          ) : null}
        </section>
      ))}
      <GuideEditor
        lang={lang}
        rtl={rtl}
        guide={kit.data.guide}
        mayStyle={mayStyle}
        busy={busy}
        run={run}
      />
    </div>
  );
}

type Run = (action: () => Promise<KitWriteResult | void>, done?: MessageKey) => Promise<boolean>;

function EntryEditor({
  lang,
  rtl,
  list,
  kind,
  entry,
  busy,
  run,
  onClose,
}: {
  lang: string;
  rtl: boolean;
  list: ListId;
  kind: KitKind;
  entry: KitEntry | null;
  busy: boolean;
  run: Run;
  onClose: () => void;
}) {
  const { t, tv } = useI18n();
  const [source, setSource] = useState(entry?.source ?? "");
  const [target, setTarget] = useState(entry?.target ?? "");
  const [note, setNote] = useState(entry?.note ?? "");
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  const [errorKey, setErrorKey] = useState<MessageKey | null>(null);
  const shared = list === "shared";
  const prefix = `kit-${list}-${entry?.id ?? "new"}`;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setRefusal(null);
    setErrorKey(null);
    const input = {
      lang: shared ? null : lang,
      kind,
      source: source.trim(),
      target: kind === "term" ? target.trim() || null : null,
      note: note.trim() || null,
    };
    void run(() => (entry === null ? addKitEntry(input) : changeKitEntry(entry.id, input)))
      .then(onClose)
      .catch((failure: unknown) => {
        const own = fieldRefusal(failure, ENTRY_FIELDS);
        if (own !== null) setRefusal(own);
        else setErrorKey(translationRefusalKey(failure, KIT_REFUSALS));
      });
  };

  const limit = (value: string, max: number) => (
    <p className="text-xs text-muted-foreground">
      {tv("admin.translations.kit.limit", { count: value.length, max })}
    </p>
  );
  const refusalOf = (field: string) => (refusal?.field === field ? refusal : null);

  return (
    <form className="min-w-0 space-y-3" onSubmit={submit} data-testid="kit-editor" noValidate>
      {shared ? (
        <p className="text-sm text-muted-foreground" data-testid="kit-shared-note">
          {t("admin.translations.kit.shared.note")}
        </p>
      ) : null}
      <Field
        id={`${prefix}-source`}
        field="source"
        label={t("admin.translations.kit.source")}
        required
        hint={limit(source, KIT_LIMITS.source)}
        refusal={refusalOf("source")}
        family={KIT_REFUSALS}
      >
        {(control) => (
          <Input
            {...control}
            dir="ltr"
            value={source}
            maxLength={KIT_LIMITS.source}
            data-testid="kit-source"
            onChange={(event) => setSource(event.target.value)}
          />
        )}
      </Field>
      {kind === "term" ? (
        <Field
          id={`${prefix}-target`}
          field="target"
          label={t("admin.translations.kit.target")}
          required
          hint={limit(target, KIT_LIMITS.target)}
          refusal={refusalOf("target")}
          family={KIT_REFUSALS}
        >
          {(control) => (
            <Input
              {...control}
              dir={rtl ? "rtl" : "ltr"}
              value={target}
              maxLength={KIT_LIMITS.target}
              data-testid="kit-target"
              onChange={(event) => setTarget(event.target.value)}
            />
          )}
        </Field>
      ) : null}
      <Field
        id={`${prefix}-note`}
        field="note"
        label={t("admin.translations.kit.note")}
        required={false}
        hint={limit(note, KIT_LIMITS.note)}
        refusal={refusalOf("note")}
        family={KIT_REFUSALS}
      >
        {(control) => (
          <Input
            {...control}
            value={note}
            maxLength={KIT_LIMITS.note}
            data-testid="kit-note"
            onChange={(event) => setNote(event.target.value)}
          />
        )}
      </Field>
      {errorKey === null ? null : (
        <p role="alert" className="text-sm text-destructive" data-testid="kit-editor-error">
          {t(errorKey)}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" className="min-h-11" disabled={busy} data-testid="kit-save">
          {t("admin.translations.kit.save")}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          disabled={busy}
          data-testid="kit-cancel"
          onClick={onClose}
        >
          {t("common.cancel")}
        </Button>
      </div>
    </form>
  );
}

function GuideEditor({
  lang,
  rtl,
  guide,
  mayStyle,
  busy,
  run,
}: {
  lang: string;
  rtl: boolean;
  guide: string | null;
  mayStyle: boolean;
  busy: boolean;
  run: Run;
}) {
  const { t, tv } = useI18n();
  const [text, setText] = useState(guide ?? "");
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  const [errorKey, setErrorKey] = useState<MessageKey | null>(null);
  const removing = text.trim() === "" && guide !== null;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setRefusal(null);
    setErrorKey(null);
    void run(
      () => setKitGuide(lang, text),
      removing ? "admin.translations.kit.guide.removed" : "admin.translations.kit.guide.saved",
    ).catch((failure: unknown) => {
      const own = fieldRefusal(failure, new Set(["guide"]));
      if (own !== null) setRefusal(own);
      else setErrorKey(translationRefusalKey(failure, KIT_REFUSALS));
    });
  };

  return (
    <section className={`${CARD_SURFACE} min-w-0 space-y-3 p-4`} data-testid="kit-guide">
      <div className="space-y-1">
        <h2 className="font-display text-base font-semibold">
          {t("admin.translations.kit.guide.title")}
        </h2>
        <p className="text-sm text-muted-foreground">{t("admin.translations.kit.guide.help")}</p>
      </div>
      {mayStyle ? (
        <form className="min-w-0 space-y-3" onSubmit={submit} noValidate>
          <Field
            id={`kit-guide-${lang}`}
            field="guide"
            label={t("admin.translations.kit.guide.title")}
            required={false}
            hint={
              <p className="text-xs text-muted-foreground" data-testid="kit-guide-count">
                {tv("admin.translations.kit.limit", { count: text.length, max: KIT_LIMITS.guide })}
              </p>
            }
            refusal={refusal}
            family={KIT_REFUSALS}
          >
            {(control) => (
              <Textarea
                {...control}
                dir={rtl ? "rtl" : "ltr"}
                rows={6}
                value={text}
                maxLength={KIT_LIMITS.guide}
                data-testid="kit-guide-text"
                onChange={(event) => setText(event.target.value)}
              />
            )}
          </Field>
          {removing ? (
            <p className="text-sm text-muted-foreground" data-testid="kit-guide-remove-note">
              {t("admin.translations.kit.guide.removeNote")}
            </p>
          ) : null}
          {errorKey === null ? null : (
            <p role="alert" className="text-sm text-destructive" data-testid="kit-guide-error">
              {t(errorKey)}
            </p>
          )}
          <Button type="submit" className="min-h-11" disabled={busy} data-testid="kit-guide-save">
            {t("admin.translations.kit.guide.save")}
          </Button>
        </form>
      ) : guide === null ? (
        <p className="text-sm text-muted-foreground" data-testid="kit-guide-empty">
          {t("admin.translations.kit.guide.empty")}
        </p>
      ) : (
        <p className="whitespace-pre-wrap break-words text-sm" dir={rtl ? "rtl" : "ltr"}>
          {guide}
        </p>
      )}
    </section>
  );
}
