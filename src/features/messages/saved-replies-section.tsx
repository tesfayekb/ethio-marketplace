import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useId, useState } from "react";

import { Field } from "@/components/forms/field";
import { Section } from "@/components/layout/section";
import { FailureNotice } from "@/components/shell/failure-notice";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { PanelBody, PanelFooter, PanelHeader } from "@/components/ui/dialog-parts-facade";
import { LoadingState } from "@/components/ui/loading-state";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/i18n";
import { formatNumber } from "@/lib/format";
import { hasForeignLink } from "@/lib/links";
import { MESSAGE_TEXT_MAX, messageLength } from "@/lib/message-limits";
import { readRefusal, refusalCode } from "@/lib/refusal";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { ActionFailure } from "./action-failure";
import { SELLER_TOOLS_KEY } from "./message-keys";
import { deleteReply, readSellerTools, saveReply, type SavedReply } from "./messages-service";
import { SAVED_REPLY_REFUSALS } from "./safety-refusals";

/** The reply being written: a new one (`reply` null) or one of the seller's own. */
type Draft = Readonly<{ reply: string | null; words: string }>;

/** The door's bad value names the reply when the id is no longer the seller's: that reply is gone. */
function goneReply(failure: unknown): boolean {
  return (
    refusalCode(failure) === "badValue" &&
    readRefusal(failure, SAVED_REPLY_REFUSALS).tail?.trim() === "reply"
  );
}

/**
 * LX1 part 3 — SELLER SETTINGS' SECTION "SAVED REPLIES": the seller's short answers, each with
 * Edit and Delete, and Add saved reply. One box at a time, bound by the message limit as the
 * composer is; Save reply saves it. The site's allowed number is the door's to say: Add is always
 * offered and the limit comes back as its refusal. A failed save keeps the words with Try again.
 */
export function SavedRepliesSection() {
  const { t, tv, language } = useI18n();
  /** The limit's number as the reader's language writes it, the same in the hint and the refusal. */
  const max = formatNumber(MESSAGE_TEXT_MAX, language);
  const id = useId();
  const client = useQueryClient();
  const tools = useQuery({ queryKey: SELLER_TOOLS_KEY, queryFn: readSellerTools, retry: false });
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<unknown>(undefined);
  const [removing, setRemoving] = useState<SavedReply | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteFailure, setDeleteFailure] = useState<unknown>(undefined);

  const reread = () => refreshAfterWrite(client, { queryKey: SELLER_TOOLS_KEY });
  const blank = draft === null || draft.words.trim() === "";
  const tooLong = draft !== null && messageLength(draft.words) > MESSAGE_TEXT_MAX;
  const linked = draft !== null && hasForeignLink(draft.words);
  const save = async () => {
    if (draft === null || saving || blank || tooLong || linked) return;
    setSaving(true);
    setFailure(undefined);
    try {
      await saveReply(draft.reply, draft.words);
    } catch (error) {
      setFailure(error);
      setSaving(false);
      return;
    }
    setSaving(false);
    setDraft(null);
    await reread();
  };
  const remove = async () => {
    if (removing === null) return;
    setDeleting(true);
    setDeleteFailure(undefined);
    try {
      await deleteReply(removing.reply);
    } catch (error) {
      setDeleteFailure(error);
      setDeleting(false);
      return;
    }
    setDeleting(false);
    setRemoving(null);
    await reread();
  };
  const start = (next: Draft) => {
    setFailure(undefined);
    setDraft(next);
  };
  /** A reply that is no longer there: the box closes and the list reads again. */
  const closeGone = () => {
    setFailure(undefined);
    setDraft(null);
    void reread();
  };

  const box =
    draft === null ? null : (
      <form
        data-testid="saved-reply-form"
        noValidate
        className="space-y-2"
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <Field
          id={`${id}-words`}
          field="text"
          label={t("savedReplies.label")}
          required={true}
          marked={false}
          // INC-1744 — the limit is the box's own refusal.
          refusal={
            tooLong
              ? { field: "text", reason: "badValue" }
              : linked
                ? { field: "text", reason: "linkNotAllowed" }
                : null
          }
          family={{
            words: {
              badValue: "savedReplies.refused.badText",
              linkNotAllowed: "messages.refused.linkNotAllowed",
            },
          }}
          refusalValues={{ max }}
          refusalTestId="saved-reply-too-long"
        >
          {(field) => (
            <Textarea
              {...field}
              data-testid="saved-reply-words"
              rows={3}
              value={draft.words}
              disabled={saving}
              onChange={(event) => setDraft({ reply: draft.reply, words: event.target.value })}
            />
          )}
        </Field>
        {failure === undefined ? null : goneReply(failure) ? (
          <div
            role="alert"
            data-testid="saved-reply-failed"
            data-code="badValue"
            className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-destructive"
          >
            <span className="min-w-0">{t("savedReplies.refused.gone")}</span>
            <Button
              type="button"
              variant="outline"
              size="touch"
              data-testid="saved-reply-gone-close"
              onClick={closeGone}
            >
              {t("common.close")}
            </Button>
          </div>
        ) : (
          <ActionFailure
            failure={failure}
            family={SAVED_REPLY_REFUSALS}
            values={{ max }}
            testid="saved-reply-failed"
            onRetry={() => void save()}
          />
        )}
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="touch"
            data-testid="saved-reply-cancel"
            disabled={saving}
            onClick={() => {
              setFailure(undefined);
              setDraft(null);
            }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            size="touch"
            data-testid="saved-reply-save"
            disabled={saving || blank || tooLong || linked}
          >
            {t(saving ? "savedReplies.saving" : "savedReplies.save")}
          </Button>
        </div>
      </form>
    );

  const replies = tools.data?.replies ?? [];
  return (
    <Section
      title={t("savedReplies.title")}
      description={t("savedReplies.intro")}
      testid="saved-replies-section"
    >
      <div className="mt-4 min-w-0 space-y-3">
        {tools.isPending ? (
          <LoadingState label={t("common.loading")} shape="rows" testid="saved-replies-loading" />
        ) : tools.isError ? (
          <FailureNotice
            error={tools.error}
            onRetry={() => void tools.refetch()}
            subject={t("savedReplies.loadError")}
            testid="saved-replies-failed"
          />
        ) : (
          <>
            {replies.length === 0 ? (
              <p data-testid="saved-replies-empty" className="text-sm text-muted-foreground">
                {t("savedReplies.empty")}
              </p>
            ) : (
              <ul data-testid="saved-replies-list" className="flex min-w-0 flex-col gap-3">
                {replies.map((reply) => (
                  <li
                    key={reply.reply}
                    data-testid="saved-reply"
                    className="min-w-0 border-b border-border pb-3 last:border-b-0 last:pb-0"
                  >
                    {draft !== null && draft.reply === reply.reply ? (
                      box
                    ) : (
                      <div className="grid min-w-0 gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
                        <p className="min-w-0 text-sm break-words whitespace-pre-wrap text-foreground">
                          {reply.text}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="touch"
                            data-testid="saved-reply-edit"
                            disabled={saving}
                            onClick={() => start({ reply: reply.reply, words: reply.text })}
                          >
                            {t("savedReplies.edit")}
                          </Button>
                          <Button
                            type="button"
                            variant="destructiveOutline"
                            size="touch"
                            data-testid="saved-reply-delete"
                            disabled={saving}
                            onClick={() => {
                              setDeleteFailure(undefined);
                              setRemoving(reply);
                            }}
                          >
                            {t("savedReplies.delete")}
                          </Button>
                        </div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {draft !== null && draft.reply === null ? (
              box
            ) : (
              <Button
                type="button"
                variant="outline"
                size="touch"
                data-testid="saved-reply-add"
                disabled={draft !== null}
                onClick={() => start({ reply: null, words: "" })}
              >
                {t("savedReplies.add")}
              </Button>
            )}
          </>
        )}
      </div>
      <AlertDialog
        open={removing !== null}
        onOpenChange={(next) => {
          if (!next && !deleting) setRemoving(null);
        }}
      >
        {removing === null ? null : (
          <AlertDialogContent bands size="narrow" data-testid="saved-reply-delete-confirm">
            <PanelHeader tone="confirm" icon={<Trash2 />}>
              <AlertDialogTitle>{t("savedReplies.deleteTitle")}</AlertDialogTitle>
              <AlertDialogDescription className="line-clamp-4 break-words whitespace-pre-wrap">
                {removing.text}
              </AlertDialogDescription>
            </PanelHeader>
            {deleteFailure === undefined ? null : (
              <PanelBody>
                <ActionFailure
                  failure={deleteFailure}
                  family={SAVED_REPLY_REFUSALS}
                  values={{ max }}
                  testid="saved-reply-delete-failed"
                  onRetry={() => void remove()}
                  steps={{
                    nothingChanged: (
                      <Button
                        type="button"
                        variant="outline"
                        size="touch"
                        data-testid="saved-reply-delete-close"
                        onClick={() => {
                          setRemoving(null);
                          void reread();
                        }}
                      >
                        {t("common.close")}
                      </Button>
                    ),
                  }}
                />
              </PanelBody>
            )}
            <PanelFooter>
              <AlertDialogCancel data-testid="saved-reply-delete-cancel" disabled={deleting}>
                {t("common.cancel")}
              </AlertDialogCancel>
              <AlertDialogAction
                tone="destructive"
                data-testid="saved-reply-delete-yes"
                disabled={deleting}
                onClick={(event) => {
                  event.preventDefault();
                  void remove();
                }}
              >
                {t("savedReplies.delete")}
              </AlertDialogAction>
            </PanelFooter>
          </AlertDialogContent>
        )}
      </AlertDialog>
    </Section>
  );
}

export default SavedRepliesSection;
