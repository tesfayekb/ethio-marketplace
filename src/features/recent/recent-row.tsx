import { useEffect, useRef, useState } from "react";

import { ListingCard } from "@/components/marketplace/listing-card";
import { PageCard } from "@/components/shell/page-card";
import { Button } from "@/components/ui/button";
import { levelsOf, parseCard, type FeedListing } from "@/features/feed/feed-page";
import { useCardPhotos } from "@/features/feed/use-card-photos";
import { seedLevelRows } from "@/features/levels/levels-store";
import { useI18n } from "@/i18n";
import { callRoute, routeFailure } from "@/lib/route-client";
import { useNearViewport } from "@/lib/use-near-viewport";

import { forgetAds, recentAds } from "./recent-store";

/** What the row draws; the list behind it is longer, so gone ads leave no hole. */
const SHOWN = 10;

/** The remembered ads a visitor may still see, in the order asked. */
async function recentCards(ids: readonly string[]): Promise<FeedListing[]> {
  const answer = await callRoute(`/api/feed/cards?ids=${ids.join(",")}`, { auth: "none" });
  if (answer.kind !== "answered" || !answer.ok) throw await routeFailure(answer);
  const body = (answer.payload ?? {}) as { cards?: unknown; levels?: unknown };
  const levels = levelsOf(body.levels);
  if (levels === null || !Array.isArray(body.cards))
    throw new Error("recent ads: malformed answer");
  seedLevelRows(levels);
  return body.cards.flatMap((card) => parseCard(card, 1, levels) ?? []);
}

/**
 * STAGE 5, LANE L5C — RECENTLY VIEWED: the ads this device opened, under a list's end and under an
 * ad. It reads once its place nears the screen, and draws nothing when there is none, or when the
 * read fails (one console line): it is a shortcut, never a page's own content.
 */
export function RecentRow({ except }: { except?: string }) {
  const { t } = useI18n();
  const [cards, setCards] = useState<FeedListing[]>([]);
  const anchor = useRef<HTMLDivElement | null>(null);
  const near = useNearViewport(anchor);
  useEffect(() => {
    if (!near) return;
    const ids = recentAds().filter((id) => id !== except);
    if (ids.length === 0) return;
    let active = true;
    recentCards(ids).then(
      (found) => {
        if (active) setCards(found.slice(0, SHOWN));
      },
      (error: unknown) => console.error("[recent-ads] cards", error),
    );
    return () => {
      active = false;
    };
  }, [near, except]);
  const coverOf = useCardPhotos(cards);
  return (
    <>
      <div ref={anchor} aria-hidden="true" className="h-px" data-testid="recent-anchor" />
      {cards.length === 0 ? null : (
        <PageCard className="mt-6 min-w-0">
          <section data-testid="recent-ads" aria-labelledby="recent-ads-title">
            <div className="mb-3 flex min-w-0 flex-wrap items-center justify-between gap-2">
              <h2 id="recent-ads-title" className="text-base font-semibold text-foreground">
                {t("feed.recent")}
              </h2>
              <Button
                type="button"
                variant="ghost"
                size="touch"
                data-testid="recent-clear"
                onClick={() => {
                  forgetAds();
                  setCards([]);
                }}
              >
                {t("feed.recent.clear")}
              </Button>
            </div>
            <ul className="grid auto-rows-fr grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-4 lg:grid-cols-5">
              {cards.map((listing, index) => (
                <li
                  key={listing.id}
                  className={
                    index >= 8 ? "hidden lg:block" : index >= 6 ? "hidden sm:block" : undefined
                  }
                >
                  <ListingCard listing={listing} photoUrl={coverOf(listing.coverPhotoId)} />
                </li>
              ))}
            </ul>
          </section>
        </PageCard>
      )}
    </>
  );
}
