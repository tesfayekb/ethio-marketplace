import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import { FailureNotice } from "@/components/shell/failure-notice";
import { LoadFailedHere } from "@/components/shell/on-demand-notice";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { canonicalSegment } from "@/features/ad-page/address";
import type { SavedCard } from "@/features/ad-page/save";
import { priceLine, storedUnitNoun } from "@/features/posting/price-line";
import { usePriceUnitLabels } from "@/features/posting/use-price-unit-labels";
import { useI18n } from "@/i18n";
import { loadOnce } from "@/lib/load-once";
import { logOnDemandFailure } from "@/lib/on-demand-failure";
import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";

/** How many saved ads the Account overview's card shows: the newest ones. */
export const NEWEST_SAVED = 3;
export const NEWEST_SAVED_KEY = [AUTH_DERIVED_ROOT, "my-saved-newest"] as const;

/**
 * The saved-ads read (the door the Saved page reads, with the feed's card parser behind it) is
 * fetched when the card asks, so it never rides the Account page's first download (D234).
 */
const SAVED_READ = loadOnce(() => import("@/features/ad-page/save"));

/** What the card knows: the newest saved ads, or that the read's code could not be downloaded. */
type Newest = { kind: "read"; cards: SavedCard[] } | { kind: "noCode" };

async function readNewest(): Promise<Newest> {
  let door: Awaited<ReturnType<typeof SAVED_READ.load>>;
  try {
    door = await SAVED_READ.load();
  } catch (error) {
    // INC-911 — a failed download is answered in the card's own place, with Refresh.
    logOnDemandFailure("the saved ads of the account overview", error);
    return { kind: "noCode" };
  }
  return { kind: "read", cards: (await door.mySaved(null, NEWEST_SAVED)).cards };
}

/** One saved ad as a line: its name, which opens the ad, and its price by the one price line. */
function SavedLine({ card }: { card: Extract<SavedCard, { available: true }> }) {
  const { t, tv, language } = useI18n();
  // The unit words load only when this ad holds a unit, as on the ad's card.
  const unitLabels = usePriceUnitLabels(card.priceUnit !== null);
  const price = priceLine(
    {
      mode: card.priceMode,
      amount: card.priceAmount,
      currency: card.priceCurrency,
      period: card.pricePeriod,
      bp: card.priceBp,
      unit: storedUnitNoun(card.priceUnit, card.priceUnitText, unitLabels, language),
    },
    { t, tv },
    t("price.contact"),
    language,
  );
  return (
    <>
      {typeof card.publicId === "string" ? (
        <Link
          to="/l/$slug"
          params={{ slug: canonicalSegment(card.title, card.publicId) }}
          data-testid="account-saved-link"
          className="flex min-h-11 min-w-0 flex-1 items-center text-sm font-medium text-foreground underline-offset-2 hover:underline"
        >
          <span className="truncate">{card.title}</span>
        </Link>
      ) : (
        <span className="min-w-0 flex-1 truncate text-sm font-medium">{card.title}</span>
      )}
      <span data-testid="account-saved-price" className="shrink-0 text-sm text-muted-foreground">
        {price}
      </span>
    </>
  );
}

/**
 * The Account overview's Saved card (the design review of 2 Jan 2027, item 6): the newest
 * saved ads, read through the door the Saved page reads, with the card's own loading, its own
 * failure with Retry, its empty words, and the way to Saved, which is there in every state.
 * An ad is a line here (its name and price), never the ad card: the card and its photos stay
 * out of the Account page's first download (CF-TIER-3), and so does the read's own code, which
 * is fetched on demand; when that download fails the card says so with Refresh (INC-911). It
 * reads again each time the overview opens, so an ad saved a moment ago is there.
 */
export function SavedNewest() {
  const { t } = useI18n();
  const query = useQuery({
    queryKey: NEWEST_SAVED_KEY,
    queryFn: readNewest,
    retry: false,
    refetchOnMount: "always",
  });
  const cards = query.data?.kind === "read" ? query.data.cards : [];
  return (
    <>
      {query.isPending && (
        <LoadingState label={t("common.loading")} className="mt-3 text-sm text-muted-foreground" />
      )}
      {query.isError && (
        <FailureNotice
          error={query.error}
          testid="account-saved-failed"
          className="mt-3"
          subject={t("account.saved.failed")}
          onRetry={() => void query.refetch()}
        />
      )}
      {query.data?.kind === "noCode" && (
        <LoadFailedHere
          testid="account-saved-no-code"
          refreshTestid="account-saved-refresh"
          className="mt-3"
        />
      )}
      {query.data?.kind === "read" && cards.length === 0 && (
        <p data-testid="account-saved-empty" className="mt-3 text-sm text-muted-foreground">
          {t("account.overview.nothingSaved")}
        </p>
      )}
      {cards.length === 0 ? null : (
        <ul data-testid="account-saved-newest" className="mt-3 divide-y divide-border">
          {cards.map((card) => (
            <li
              key={card.id}
              data-testid="account-saved-item"
              data-available={String(card.available)}
              className="flex min-h-11 items-center gap-3"
            >
              {card.available ? (
                <SavedLine card={card} />
              ) : (
                <span
                  data-testid="account-saved-unavailable"
                  className="text-sm text-muted-foreground"
                >
                  {t("account.saved.unavailable")}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
      <Button asChild variant="outline" className="mt-4 min-h-11">
        <Link to="/account/saved" data-testid="account-open-saved">
          {t("nav.saved")}
        </Link>
      </Button>
    </>
  );
}
