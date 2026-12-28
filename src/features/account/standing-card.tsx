import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Suspense, useState } from "react";

import { Section } from "@/components/layout/section";
import { FailureNotice } from "@/components/shell/failure-notice";
import { HelpLink } from "@/components/shell/help-link";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { STANDING_KEY } from "@/features/messages/message-keys";
import {
  readStanding,
  type StandingTrack,
  type Strike,
} from "@/features/messages/messages-service";
import { useI18n, type MessageKey } from "@/i18n";
import { offered } from "@/i18n/read-with-values";
import { formatDate } from "@/lib/format";
import { ownValue } from "@/lib/own-key";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { LazyStrikeAppealDialog } from "./strike-appeal-dialog-lazy";
import { strikeReason } from "./strike-reason";

const TRACK_LABEL: Readonly<Record<StandingTrack, MessageKey>> = {
  posting: "standing.track.posting",
  messaging: "standing.track.messaging",
};
const LIMIT_WORDS: Readonly<Record<StandingTrack, MessageKey>> = {
  posting: "standing.limit.posting",
  messaging: "standing.limit.messaging",
};
const TRACKS: readonly StandingTrack[] = ["posting", "messaging"];

/**
 * LX1 part 3 — "YOUR ACCOUNT STANDING", on Account under the profile: the caller's own strikes
 * (`my_standing`), each with its track, its rule and its date; each track's limit with its end;
 * and the freeze. A Messages strike that is not severe offers Appeal (one sentence, fetched when
 * opened); a Posting strike is appealed from its ad, in My listings.
 *
 * LX1 part 2 (INC-1704) — a strike's row carries the state of its appeal: `open` reads "Appeal
 * sent" and `upheld` that the strike stands, on both tracks, with no Appeal button (an appeal of a
 * Messages strike is one per strike); a Posting strike's link then reads "See the ad in My
 * listings". Any other state leaves the row without its Appeal button and says nothing.
 */
const APPEAL_LINE: Readonly<Partial<Record<string, MessageKey>>> = {
  open: "standing.appeal.sent",
  upheld: "standing.appeal.upheld",
};
export function StandingCard() {
  const { t, tv, language } = useI18n();
  const client = useQueryClient();
  const standing = useQuery({ queryKey: STANDING_KEY, queryFn: readStanding, retry: false });
  const [appealing, setAppealing] = useState<Readonly<{ strike: Strike; n: number }> | null>(null);
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState<readonly string[]>([]);
  const data = standing.data;
  const limits =
    data === undefined
      ? []
      : TRACKS.flatMap((track) => {
          const ends = data[track].limitEnds;
          return ends === null ? [] : [{ track, ends }];
        });
  // lovable-lx2 part 2b (decision F) — while the under-18 rule's pause stands, its own section
  // (paused-section.tsx, first on the page) says it: the freeze line is not drawn here, and a
  // card with nothing else to say is not drawn at all.
  const paused = data !== undefined && data.minor !== null;
  const frozen = data !== undefined && data.frozen && !paused;
  const nothing = data !== undefined && data.list.length === 0 && limits.length === 0 && !frozen;
  const clear = nothing && !paused;
  if (nothing && paused) return null;
  return (
    <Section title={t("standing.title")} testid="account-standing-card">
      <div className="mt-3 min-w-0 space-y-3 text-sm">
        {standing.isPending ? (
          <LoadingState
            label={t("common.loading")}
            shape="rows"
            testid="account-standing-loading"
          />
        ) : standing.isError || data === undefined ? (
          <FailureNotice
            error={standing.error}
            onRetry={() => void standing.refetch()}
            subject={t("standing.loadError")}
            testid="account-standing-failed"
          />
        ) : clear ? (
          <p data-testid="account-standing-clear" className="text-muted-foreground">
            {t("standing.clear")}
          </p>
        ) : (
          <>
            {frozen ? (
              <p data-testid="account-standing-frozen" className="font-medium text-foreground">
                {t("standing.frozen")}
              </p>
            ) : null}
            {limits.map(({ track, ends }) => (
              <p
                key={track}
                data-testid="account-standing-limit"
                data-track={track}
                className="text-foreground"
              >
                {tv(LIMIT_WORDS[track], offered({ date: formatDate("day", ends, language) }))}
              </p>
            ))}
            {frozen || limits.length > 0 ? (
              <HelpLink place="limited" testid="account-standing-help" className="px-0">
                {t("help.place.limited")}
              </HelpLink>
            ) : null}
            {data.list.length === 0 ? null : (
              <ul data-testid="account-standing-strikes" className="flex min-w-0 flex-col gap-3">
                {data.list.map((strike) => {
                  const appealLine =
                    strike.appeal === undefined ? undefined : ownValue(APPEAL_LINE, strike.appeal);
                  const state =
                    appealLine === undefined ? null : (
                      <p
                        role="status"
                        data-testid="account-standing-appeal-state"
                        data-state={strike.appeal}
                        className="mt-1"
                      >
                        {t(appealLine)}
                      </p>
                    );
                  return (
                    <li
                      key={strike.id}
                      data-testid="account-standing-strike"
                      data-track={strike.track}
                      className="min-w-0 border-b border-border pb-3 last:border-b-0 last:pb-0"
                    >
                      <p className="min-w-0 text-foreground">
                        <span className="font-medium">{t(TRACK_LABEL[strike.track])}</span>
                        {" · "}
                        <span className="break-words">{t(strikeReason(strike.code))}</span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        <time dateTime={strike.at}>{formatDate("day", strike.at, language)}</time>
                      </p>
                      {strike.track === "posting" ? (
                        <>
                          {state}
                          <Link
                            to="/my-listings"
                            data-testid="account-standing-ad-appeal"
                            className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4"
                          >
                            {t(
                              strike.appeal === undefined
                                ? "standing.adAppeal"
                                : "standing.adInMyListings",
                            )}
                          </Link>
                        </>
                      ) : strike.appeal !== undefined ? (
                        state
                      ) : strike.severe ? null : sent.includes(strike.id) ? (
                        <p
                          role="status"
                          data-testid="account-standing-appeal-sent"
                          className="mt-1"
                        >
                          {t("standing.appeal.sent")}
                        </p>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="touch"
                          className="mt-1"
                          aria-haspopup="dialog"
                          data-testid="account-standing-appeal"
                          onClick={() => {
                            setAppealing((now) => ({ strike, n: (now?.n ?? 0) + 1 }));
                            setOpen(true);
                          }}
                        >
                          {t("standing.appeal.open")}
                        </Button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </div>
      {appealing === null ? null : (
        <Suspense fallback={null}>
          <LazyStrikeAppealDialog
            key={appealing.n}
            strike={appealing.strike.id}
            rule={t(strikeReason(appealing.strike.code))}
            open={open}
            onOpenChange={setOpen}
            onSent={() => setSent((now) => [...now, appealing.strike.id])}
            onReread={() => void refreshAfterWrite(client, { queryKey: STANDING_KEY })}
          />
        </Suspense>
      )}
    </Section>
  );
}

export default StandingCard;
