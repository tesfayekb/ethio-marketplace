import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { CircleHelp } from "lucide-react";
import { useState } from "react";

import { controlClass } from "@/components/forms/control-class";
import { Field } from "@/components/forms/field";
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
import { useI18n } from "@/i18n";
import { dateFormatter } from "@/lib/format";
import { hasForeignLink } from "@/lib/links";
import { refusalText } from "@/lib/refusal";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import {
  APPEAL_REFUSALS,
  APPEAL_SENTENCE_MAX,
  askPerson,
  listingResultKey,
  sendAppeal,
  type AppealOutcome,
  type ListingResult,
} from "./listing-result";

const STATE_KEY = {
  open: "myListings.appeal.stateOpen",
  upheld: "myListings.appeal.stateUpheld",
  overturned: "myListings.appeal.stateOverturned",
} as const;

/**
 * Stage 2 part C (DEC-563, DEC-464) — THE SELLER'S APPEAL of a refusal, under the result's
 * reasons. An appeal on record says its state and offers no second one; otherwise, when the
 * result answers `may_appeal`, Appeal opens one sentence box. The send is `appeal_listing`;
 * after it the result is read again. A refusal says what happened with its one next step, and
 * keeps the sentence in the box. An appeal on record draws its state line; under it, only when the
 * result answers `may_ask_person`, Ask a person with its help opens the page's confirm dialog and
 * sends `appeal_to_person` (INC-1520). The asked level-2 appeal, open, says a person will decide.
 */
export function AppealBox({ listingId, result }: { listingId: string; result: ListingResult }) {
  const { t, tv, language } = useI18n();
  const client = useQueryClient();
  const [open, setOpen] = useState(false);
  const [sentence, setSentence] = useState("");
  const [sending, setSending] = useState(false);
  const [refusal, setRefusal] = useState<Extract<AppealOutcome, { ok: false }> | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [asking, setAsking] = useState(false);
  const [askRefusal, setAskRefusal] = useState<Extract<AppealOutcome, { ok: false }> | null>(null);

  const readAgain = () => void refreshAfterWrite(client, { queryKey: listingResultKey(listingId) });

  if (result.appeal !== null) {
    const appeal = result.appeal;
    const asked = appeal.level === 2 && appeal.state === "open";
    const ask = async () => {
      setAsking(true);
      setAskRefusal(null);
      const outcome = await askPerson(appeal.id);
      setAsking(false);
      setConfirming(false);
      if (outcome.ok) {
        readAgain();
        return;
      }
      setAskRefusal(outcome);
    };
    return (
      <div className="min-w-0 space-y-3">
        <p
          data-testid="my-listing-appeal-state"
          data-state={appeal.state}
          className="text-sm text-foreground"
        >
          {t(asked ? "myListings.ask.done" : STATE_KEY[appeal.state])}
        </p>
        {result.mayAskPerson ? (
          <div className="min-w-0 space-y-2">
            <p data-testid="my-listing-ask-help" className="text-sm text-muted-foreground">
              {t("myListings.ask.help")}
            </p>
            <Button
              type="button"
              variant="outline"
              data-testid="my-listing-ask-open"
              className="min-h-11"
              disabled={asking}
              onClick={() => {
                setAskRefusal(null);
                setConfirming(true);
              }}
            >
              {t("myListings.ask.open")}
            </Button>
            {askRefusal !== null ? (
              <div data-testid="my-listing-ask-refusal" className="space-y-2">
                <p role="alert" className="text-sm text-destructive">
                  {refusalText(askRefusal.read, t, undefined, language)}
                </p>
                {askRefusal.next === "readAgain" ? (
                  <Button
                    type="button"
                    variant="outline"
                    data-testid="my-listing-ask-read-again"
                    className="min-h-11"
                    onClick={readAgain}
                  >
                    {t("myListings.appeal.readAgain")}
                  </Button>
                ) : null}
              </div>
            ) : null}
            <AlertDialog
              open={confirming}
              onOpenChange={(next) => {
                if (!next && !asking) setConfirming(false);
              }}
            >
              {confirming ? (
                <AlertDialogContent bands size="narrow" data-testid="my-listing-ask-confirm">
                  <PanelHeader tone="confirm" icon={<CircleHelp />}>
                    <AlertDialogTitle>{t("myListings.ask.confirmTitle")}</AlertDialogTitle>
                    <AlertDialogDescription>
                      {t("myListings.ask.confirmBody")}
                    </AlertDialogDescription>
                  </PanelHeader>
                  <PanelFooter>
                    <AlertDialogCancel data-testid="my-listing-ask-cancel" disabled={asking}>
                      {t("common.cancel")}
                    </AlertDialogCancel>
                    <AlertDialogAction
                      data-testid="my-listing-ask-yes"
                      disabled={asking}
                      onClick={(event) => {
                        event.preventDefault();
                        void ask();
                      }}
                    >
                      {t("myListings.ask.confirm")}
                    </AlertDialogAction>
                  </PanelFooter>
                </AlertDialogContent>
              ) : null}
            </AlertDialog>
          </div>
        ) : null}
      </div>
    );
  }
  if (!result.mayAppeal) return null;

  if (!open)
    return (
      <Button
        type="button"
        variant="outline"
        data-testid="my-listing-appeal-open"
        className="min-h-11"
        onClick={() => setOpen(true)}
      >
        {t("myListings.appeal.open")}
      </Button>
    );

  const length = sentence.trim().length;
  const over = length > APPEAL_SENTENCE_MAX;
  const linked = hasForeignLink(sentence);
  const boxRefusal =
    linked && !over
      ? { field: "sentence", reason: "linkNotAllowed" }
      : over || refusal?.next === "box"
        ? { field: "sentence", reason: "badValue" }
        : null;
  const lastDay =
    result.appealLastDay === null
      ? null
      : dateFormatter("day", language).format(new Date(result.appealLastDay));

  const send = async () => {
    setSending(true);
    setRefusal(null);
    const outcome = await sendAppeal(listingId, sentence.trim());
    setSending(false);
    if (outcome.ok) {
      setSentence("");
      setOpen(false);
      readAgain();
      return;
    }
    setRefusal(outcome);
  };

  return (
    <div data-testid="my-listing-appeal" className="min-w-0 space-y-3">
      <Field
        id="my-listing-appeal-sentence"
        label={t("myListings.appeal.label")}
        required
        refusal={boxRefusal}
        family={
          linked && !over
            ? { words: { linkNotAllowed: "messages.refused.linkNotAllowed" } }
            : APPEAL_REFUSALS
        }
        hint={
          <div className="space-y-1 text-xs text-muted-foreground">
            <p>{t("myListings.appeal.help")}</p>
            {lastDay !== null ? (
              <p data-testid="my-listing-appeal-last-day">
                {tv("myListings.appeal.lastDay", { date: lastDay })}
              </p>
            ) : null}
            <p data-testid="my-listing-appeal-count" data-over={over ? "true" : undefined}>
              {tv("myListings.appeal.count", { count: length, max: APPEAL_SENTENCE_MAX })}
            </p>
          </div>
        }
      >
        {(control) => (
          <textarea
            {...control}
            data-testid="my-listing-appeal-sentence"
            rows={3}
            className={controlClass(boxRefusal !== null, length === 0)}
            value={sentence}
            onChange={(event) => setSentence(event.target.value)}
          />
        )}
      </Field>
      {refusal !== null && refusal.next !== "box" ? (
        <div data-testid="my-listing-appeal-refusal" className="space-y-2">
          <p role="alert" className="text-sm text-destructive">
            {refusalText(refusal.read, t, undefined, language)}
          </p>
          {refusal.next === "readAgain" ? (
            <Button
              type="button"
              variant="outline"
              data-testid="my-listing-appeal-read-again"
              className="min-h-11"
              onClick={readAgain}
            >
              {t("myListings.appeal.readAgain")}
            </Button>
          ) : null}
          {refusal.next === "editAd" ? (
            <Link
              to="/my-listings/$listingId/edit"
              params={{ listingId }}
              data-testid="my-listing-appeal-edit"
              className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              {t("myListings.appeal.editAd")}
            </Link>
          ) : null}
        </div>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          data-testid="my-listing-appeal-send"
          className="min-h-11"
          disabled={sending || length === 0 || over || linked}
          onClick={() => void send()}
        >
          {t(sending ? "myListings.appeal.sending" : "myListings.appeal.send")}
        </Button>
        <Button
          type="button"
          variant="ghost"
          data-testid="my-listing-appeal-cancel"
          className="min-h-11"
          disabled={sending}
          onClick={() => {
            setOpen(false);
            setRefusal(null);
          }}
        >
          {t("common.cancel")}
        </Button>
      </div>
    </div>
  );
}
