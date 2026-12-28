import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Suspense, useState } from "react";

import { Section } from "@/components/layout/section";
import { Button } from "@/components/ui/button";
import { STANDING_KEY } from "@/features/messages/message-keys";
import { readStanding, type MinorPause } from "@/features/messages/messages-service";
import { useI18n, type MessageKey } from "@/i18n";
import { formatDate } from "@/lib/format";
import { ownValue } from "@/lib/own-key";
import { LazyMinorAppealDialog } from "./minor-appeal-dialog-lazy";

const STEP_LINK =
  "inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4";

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
 * lovable-lx2 part 3, item 17 — the appeal's words and last day stay here; its box, composer and call arrive only
 * after Appeal is pressed. The dialog is mounted afresh each time and closes after a sent appeal.
 */
export function PausedSection() {
  const standing = useQuery({ queryKey: STANDING_KEY, queryFn: readStanding, retry: false });
  const minor = standing.data?.minor ?? null;
  return minor === null ? null : <PausedAccount minor={minor} />;
}

function PausedAccount({ minor }: { minor: MinorPause }) {
  const { t, tv, language } = useI18n();
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(0);
  // The appeal this page just sent, until the standing read again says the same.
  const [sentAs, setSentAs] = useState<string | null>(null);
  const appeal = minor.appeal ?? sentAs;
  const by = ownValue(BY, minor.by);
  const state = appeal === null ? undefined : ownValue(APPEAL, appeal);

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
          <div className="space-y-2">
            <p>{t("paused.appeal.label")}</p>
            <p data-testid="account-paused-last-day" className="text-sm text-muted-foreground">
              {tv("paused.appeal.lastDay", { date: formatDate("day", minor.lastDay, language) })}
            </p>
            <Button
              type="button"
              size="touch"
              data-testid="account-paused-appeal-open"
              onClick={() => {
                setOpened((n) => n + 1);
                setOpen(true);
              }}
            >
              {t("standing.appeal.open")}
            </Button>
          </div>
        ) : (
          <div data-testid="account-paused-over" className="space-y-1">
            <p>{t("paused.appeal.over")}</p>
            <Link to="/help/contact" data-testid="account-paused-contact" className={STEP_LINK}>
              {t("nav.contact")}
            </Link>
          </div>
        )}
      </div>
      {opened === 0 || appeal !== null || !minor.canAppeal ? null : (
        <Suspense fallback={null}>
          <LazyMinorAppealDialog
            key={opened}
            open={open}
            onOpenChange={setOpen}
            onSent={setSentAs}
          />
        </Suspense>
      )}
    </Section>
  );
}

export default PausedSection;
