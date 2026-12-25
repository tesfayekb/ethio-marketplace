import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useRef, useState } from "react";

import { Section } from "@/components/layout/section";
import { minorAppealRefusal } from "@/features/contact/contact-refusals";
import { CONTACT_LIMITS, openMinorAppeal } from "@/features/contact/contact-service";
import {
  MessageComposer,
  type ComposerFailure,
  type ComposerLimit,
} from "@/features/messages/message-composer";
import { STANDING_KEY } from "@/features/messages/message-keys";
import { readStanding, type MinorPause } from "@/features/messages/messages-service";
import { SendStep } from "@/features/messages/send-step";
import { useI18n, type MessageKey } from "@/i18n";
import { formatDate } from "@/lib/format";
import { ownValue } from "@/lib/own-key";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

const STEP_LINK =
  "inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4";

const APPEAL_LIMIT: ComposerLimit = {
  min: CONTACT_LIMITS.appealMin,
  max: CONTACT_LIMITS.appealMax,
  sentence: "paused.appeal.limits",
};

/** Who decided, in our words; a code this build does not know says nothing. */
const BY = {
  ai: "paused.by.ai",
  person: "paused.by.person",
} as const satisfies Record<string, MessageKey>;

/** Where a sent appeal stands. */
const APPEAL = {
  reading: "paused.appeal.reading",
  person: "paused.appeal.person",
  kept: "paused.appeal.kept",
} as const satisfies Record<string, MessageKey>;

/**
 * lovable-lx2 part 2b (DEC-724, DEC-725) — "YOUR ACCOUNT IS PAUSED", first on Account and nowhere
 * else, for a person the under-18 rule paused (`my_standing`'s `minor`; nothing is drawn for
 * everyone else, nor while the standing is loading or failed: the standing card says that). It
 * says the rule in one sentence with no number, the person's own quoted words as plain text, who
 * decided, and what still works. No sentence says how the check works or which words start it.
 *
 * THE APPEAL, ONCE: a box of 10 to 500 characters in the one composer and "Send my appeal"
 * (`minor_appeal_open`), with the last day. After it: the automatic check reads it, a person reads
 * it, or it was read and the pause stays. Not appealed and past the last day: the time has passed,
 * with Contact us. A refusal that means the standing changed (already appealed, no longer paused,
 * the time passed) reads the standing again, so the section draws what is true; any other failure
 * keeps the words with its sentence and one next step.
 */
export function PausedSection() {
  const standing = useQuery({ queryKey: STANDING_KEY, queryFn: readStanding, retry: false });
  const minor = standing.data?.minor ?? null;
  return minor === null ? null : <PausedAccount minor={minor} />;
}

function PausedAccount({ minor }: { minor: MinorPause }) {
  const { t, tv, language } = useI18n();
  const client = useQueryClient();
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<unknown>(undefined);
  // The appeal this page just sent, until the standing read again says the same.
  const [sentAs, setSentAs] = useState<string | null>(null);
  const busy = useRef(false);
  const appeal = minor.appeal ?? sentAs;
  const by = ownValue(BY, minor.by);
  const state = appeal === null ? undefined : ownValue(APPEAL, appeal);

  const send = async (words: string): Promise<boolean> => {
    // A double tap sends once: the second finds the first still on its way.
    if (busy.current) return false;
    busy.current = true;
    setSending(true);
    setFailure(undefined);
    try {
      setSentAs(await openMinorAppeal(words.trim()));
      void refreshAfterWrite(client, { queryKey: STANDING_KEY });
      return true;
    } catch (error) {
      // The standing changed under the box: it reads again and the section draws what is true.
      if (minorAppealRefusal(error).step === "reload")
        void refreshAfterWrite(client, { queryKey: STANDING_KEY });
      else setFailure(error);
      return false;
    } finally {
      busy.current = false;
      setSending(false);
    }
  };

  const composerFailure = ((): ComposerFailure | null => {
    if (failure === undefined) return null;
    const refusal = minorAppealRefusal(failure);
    return {
      words: refusal.words(t, language),
      retry: refusal.step === "retry",
      step: <SendStep step={refusal.step} prefix="paused" />,
    };
  })();

  return (
    <Section
      title={t("paused.title")}
      testid="account-paused"
      className="mt-6"
      data-by={minor.by}
      data-appeal={appeal ?? "none"}
    >
      <div className="mt-3 min-w-0 space-y-3 text-sm text-foreground">
        <p>{t("paused.rule")}</p>
        <div className="min-w-0 space-y-1">
          <p>{t("paused.read")}</p>
          <blockquote
            data-testid="account-paused-quote"
            className="border-s-2 border-border ps-3 break-words whitespace-pre-wrap text-muted-foreground"
          >
            {minor.quote}
          </blockquote>
        </div>
        {by === undefined ? null : <p data-testid="account-paused-by">{t(by)}</p>}
        <p data-testid="account-paused-works">{t("paused.works")}</p>
        {appeal !== null ? (
          state === undefined ? null : (
            <p role="status" data-testid="account-paused-appeal-state" className="font-medium">
              {t(state)}
            </p>
          )
        ) : minor.canAppeal ? (
          <MessageComposer
            sending={sending}
            enterSends={false}
            failure={composerFailure}
            onSend={send}
            label={t("paused.appeal.label")}
            sendLabel={t("paused.appeal.send")}
            limit={APPEAL_LIMIT}
            under={
              <p data-testid="account-paused-last-day" className="text-sm text-muted-foreground">
                {tv("paused.appeal.lastDay", {
                  date: formatDate("day", minor.lastDay, language),
                })}
              </p>
            }
          />
        ) : (
          <div data-testid="account-paused-over" className="space-y-1">
            <p>{t("paused.appeal.over")}</p>
            <Link to="/contact" data-testid="account-paused-contact" className={STEP_LINK}>
              {t("contact.title")}
            </Link>
          </div>
        )}
      </div>
    </Section>
  );
}

export default PausedSection;
