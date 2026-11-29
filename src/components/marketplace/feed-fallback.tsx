import { CARD_SURFACE } from "@/components/layout/surface";
import {
  CARD_BODY,
  CARD_PICTURE_FRAME,
  CARD_PLACE_LINE,
  CARD_PRICE_LINE,
  CARD_TITLE_LINE,
} from "@/components/marketplace/listing-card";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

/** The feed's own grid (feed.tsx): three cards a row, four from 640 px, five from 1024 px (D123). */
export const FEED_FALLBACK_GRID =
  "grid auto-rows-fr grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-4 lg:grid-cols-5";

/** One row at every width: the fourth card shows from sm, the fifth from lg. */
const SLOTS = ["", "", "", "hidden sm:block", "hidden lg:block"] as const;

/**
 * INC-945 — the feed's place while its first page streams: the first row of cards in the
 * cards' own shape (listing-card.tsx's size classes), so nothing below moves when they land.
 * Screen readers hear the spinner's words (`feed.loading`).
 */
export function FeedFallback() {
  const { t } = useI18n();
  return (
    <section data-testid="feed-fallback" role="status" className="mt-6 first:mt-0">
      <span className="sr-only">{t("feed.loading")}</span>
      <ul aria-hidden="true" className={FEED_FALLBACK_GRID}>
        {SLOTS.map((slot, index) => (
          <li key={index} className={slot}>
            <div
              data-testid="feed-fallback-card"
              className={cn(CARD_SURFACE, "@container flex h-full flex-col")}
            >
              <div className={CARD_PICTURE_FRAME}>
                <div className="aspect-4/3 w-full rounded-t-card bg-photo-empty" />
              </div>
              <div className={CARD_BODY}>
                <p className={CARD_TITLE_LINE}>
                  <span className="inline-block h-[1lh] w-3/4 rounded-sm bg-muted" />
                </p>
                <p className={CARD_PRICE_LINE}>
                  <span className="inline-block h-[1lh] w-1/2 rounded-sm bg-muted" />
                </p>
                <p className={cn(CARD_PLACE_LINE, "border-card-rule")} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
