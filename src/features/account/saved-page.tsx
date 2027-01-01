import { LoadingState } from "@/components/ui/loading-state";
import { useInfiniteQuery, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { useState } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { PageHeader } from "@/components/layout/page-header";
import { PageGuide, type BlockGuideSpec, type GuidePart } from "@/components/shell/page-guide";
import { ListingCard } from "@/components/marketplace/listing-card";
import { Button } from "@/components/ui/button";
import { mySaved, unsaveListing } from "@/features/ad-page/save";
import { CompareOnListPlace } from "@/features/compare/compare-place";
import { useCardPhotos } from "@/features/feed/use-card-photos";
import { useI18n, type MessageKey } from "@/i18n";
import { FailureNotice } from "@/components/shell/failure-notice";

import { SavedKeep } from "./saved-keep";
import { savedRemoveKey } from "./saved-remove-refusals";
import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";

type SavedPageData = Awaited<ReturnType<typeof mySaved>>;
const KEY = [AUTH_DERIVED_ROOT, "my-saved-listings"] as const;

/**
 * P-1c turn (b) (D315) — the Saved page's Guide: one saved ad, Remove and the
 * unavailable mark; texts under `saved.guide.*` in the guide layer; next: all
 * listings.
 */
const GUIDE: BlockGuideSpec = { prefix: "saved", next: { to: "/" } };
const GUIDE_PARTS: readonly GuidePart[] = [
  { key: "item" },
  { key: "note" },
  { key: "remove" },
  { key: "unavailable" },
];

export function SavedPage() {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState<ReadonlySet<string>>(new Set());
  // INC-1280 (D27) — a refused Remove keeps its own words, by card.
  const [failed, setFailed] = useState<ReadonlyMap<string, MessageKey>>(new Map());
  const query = useInfiniteQuery({
    queryKey: KEY,
    initialPageParam: null as unknown | null,
    queryFn: ({ pageParam }) => mySaved(pageParam, 20),
    getNextPageParam: (page) => page.next ?? undefined,
    retry: false,
  });
  const cards = query.data?.pages.flatMap((page) => page.cards) ?? [];
  const availableCards = cards.filter((card) => card.available);
  const coverOf = useCardPhotos(availableCards);
  const held = availableCards.map((card) => card.categoryId);
  const compared = [...new Set(held.filter((id, at) => held.indexOf(id) !== at))];
  const keepNote = (id: string, note: string | null) =>
    queryClient.setQueryData<InfiniteData<SavedPageData>>(KEY, (current) =>
      current === undefined
        ? current
        : {
            ...current,
            pages: current.pages.map((page) => ({
              ...page,
              cards: page.cards.map((card) =>
                card.id === id && card.available ? { ...card, note } : card,
              ),
            })),
          },
    );
  const remove = async (id: string, publicId: string | null) => {
    if (busy.has(id)) return;
    setBusy((current) => new Set(current).add(id));
    setFailed((current) => {
      const next = new Map(current);
      next.delete(id);
      return next;
    });
    try {
      if (publicId === null) {
        setFailed((current) => new Map(current).set(id, savedRemoveKey(null)));
        return;
      }
      const answer = await unsaveListing(publicId);
      if (!answer.ok) {
        const words = savedRemoveKey(answer.reason);
        setFailed((current) => new Map(current).set(id, words));
        return;
      }
      queryClient.setQueryData<InfiniteData<SavedPageData>>(KEY, (current) =>
        current
          ? {
              ...current,
              pages: current.pages.map((page) => ({
                ...page,
                cards: page.cards.filter((card) => card.id !== id),
              })),
            }
          : current,
      );
    } finally {
      setBusy((current) => {
        const next = new Set(current);
        next.delete(id);
        return next;
      });
    }
  };
  return (
    <PageShell as="main" width="wide" data-testid="saved-page">
      <PageHeader
        title={t("nav.saved")}
        guide={<PageGuide spec={GUIDE} title={t("nav.saved")} parts={GUIDE_PARTS} />}
      />
      {query.isPending && (
        <LoadingState label={t("common.loading")} className="mt-4 text-sm text-muted-foreground" />
      )}
      {query.isError && (
        <FailureNotice
          error={query.error}
          testid="saved-failed"
          className="mt-4"
          subject={t("account.saved.failed")}
          onRetry={() => void query.refetch()}
        />
      )}
      {query.isSuccess && cards.length === 0 && (
        <p data-testid="saved-empty" className="mt-4 text-sm text-muted-foreground">
          {t("account.saved.empty")}
        </p>
      )}
      {/* L5K — for the categories two or more of the saved ads share. */}
      {compared.length === 0 ? null : (
        <div className="mt-4 flex">
          <CompareOnListPlace categories={compared} />
        </div>
      )}
      {/* L5K — the cards of a row share one height and what stands under them another, so a note
          being written never stretches the ad beside it. */}
      <ul className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-4 lg:grid-cols-5">
        {cards.map((card, index) => (
          <li
            key={card.id}
            data-testid="saved-item"
            data-public-id={card.publicId}
            data-available={String(card.available)}
            className="row-span-2 grid min-w-0 grid-rows-subgrid gap-y-2"
          >
            <div className="min-w-0">
              {card.available ? (
                <ListingCard
                  listing={card}
                  photoUrl={coverOf(card.coverPhotoId)}
                  priority={index < 6}
                />
              ) : (
                <div
                  data-testid="saved-unavailable"
                  className="flex h-full min-h-64 items-center justify-center rounded-md bg-muted p-4 text-center text-muted-foreground"
                >
                  {t("account.saved.unavailable")}
                </div>
              )}
            </div>
            <div className="flex min-w-0 flex-col gap-2">
              {card.available ? (
                <SavedKeep card={card} onNote={(note) => keepNote(card.id, note)} />
              ) : null}
              <Button
                variant="ghost"
                size="sm"
                className="min-h-11 self-start px-0 text-destructive hover:bg-transparent"
                data-testid="saved-remove"
                disabled={busy.has(card.id)}
                onClick={() => void remove(card.id, card.publicId)}
              >
                {t("account.saved.remove")}
              </Button>
              {failed.has(card.id) && (
                <p role="status" data-testid="saved-failed" className="text-sm text-destructive">
                  {t(failed.get(card.id) ?? "account.saved.removeFailed")}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
      {query.hasNextPage && (
        <Button
          className="mt-4 min-h-11"
          data-testid="saved-more"
          disabled={query.isFetchingNextPage}
          onClick={() => void query.fetchNextPage()}
        >
          {t("account.saved.more")}
        </Button>
      )}
    </PageShell>
  );
}
