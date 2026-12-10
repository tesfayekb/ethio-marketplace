import { useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";

import { CARD_SURFACE } from "@/components/layout/surface";
import { FailureNotice } from "@/components/shell/failure-notice";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";
import type { MessageKey } from "@/i18n/types";
import { refreshAfterWrite } from "@/lib/refresh-after-write";
import { refusalCode } from "@/lib/refusal";

import {
  KIT_REFUSALS,
  setKitEntryActive,
  type KitEntry,
  type KitKind,
  type KitWriteResult,
} from "./kit-service";
import { translationRefusalKey } from "./translations-service";
import { kitQueryKey, useKit } from "./use-kit";
import type { ListId } from "./kit-fields";
import { KitTermEditor } from "./kit-term-editor";
import { KitStyleEditor } from "./kit-style-editor";
import { KitImport } from "./kit-import";

/**
 * LTR-1 (ACT-037) — THE KIT PANEL, the one-language page's third scope choice, loaded on demand
 * (`loadOnce`, kit-scope.tsx). Three lists (the language's terms, its keep words, the keep
 * words of every language) and the style guide. Readers who may call the reader door see them;
 * each writing control shows by `mayCall` for its own door. Every refusal is read by the one
 * reader with the kit's family; a field's refusal is drawn at its field. A term and a guide are
 * drawn as text, never as markup, in the language's own direction.
 */

type Editing = { list: ListId; entry: KitEntry | null } | null;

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

export function KitPanel({ lang, rtl, guard }: { lang: string; rtl: boolean; guard: GuardFn }) {
  const { t } = useI18n();
  const { mayCall, error: permissionError, loading: permissionLoading } = useMayCall();
  const mayRead = mayCall({ door: "admin_translation_kit" });
  const mayWrite = mayCall({ door: "admin_set_translation_term" });
  const mayStyle = mayCall({ door: "admin_set_translation_style" });
  const mayImport = mayCall({ door: "admin_import_translation_terms" });
  const kit = useKit(lang, mayRead);
  const client = useQueryClient();
  const [editing, setEditing] = useState<Editing>(null);
  const [showRetired, setShowRetired] = useState(false);
  const [notice, setNotice] = useState<MessageKey | null>(null);
  const [errorKey, setErrorKey] = useState<MessageKey | null>(null);
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);

  const reread = () => refreshAfterWrite(client, { queryKey: kitQueryKey(lang) });

  /** One call at a time; the kit is read again after every save and every refusal of a gone entry. */
  const run = async (action: () => Promise<KitWriteResult | void>, done?: MessageKey) => {
    if (inFlight.current) return false;
    inFlight.current = true;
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
      inFlight.current = false;
      setBusy(false);
    }
  };

  if (permissionError !== null)
    return <FailureNotice testid="kit-permission-error" error={permissionError} />;
  if (permissionLoading) return <LoadingState label={t("admin.translations.kit.loading")} />;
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
      {mayImport ? (
        <KitImport lang={lang} guard={guard} disabled={busy} onWritten={reread} />
      ) : null}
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
                    <KitTermEditor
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
                      <p
                        className="break-words font-medium"
                        dir={entry.kind === "keep" && rtl ? "rtl" : "ltr"}
                      >
                        {entry.source}
                      </p>
                      {entry.target === null ? null : (
                        <p className="break-words" dir={rtl ? "rtl" : "ltr"}>
                          {entry.target}
                        </p>
                      )}
                      {entry.note === null ? null : (
                        <p className="break-words text-muted-foreground" dir={rtl ? "rtl" : "ltr"}>
                          {entry.note}
                        </p>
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
              <KitTermEditor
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
      <KitStyleEditor
        key={kit.data.guide}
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
