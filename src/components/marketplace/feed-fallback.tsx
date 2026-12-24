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

/** The height of the find bar's row of two buttons (find-buttons.tsx reads it for both). */
export const FIND_ROW_HEIGHT = "h-11 md:pointer-fine:h-9";
/** The feed's heading row (feed.tsx): its tallest part is the Guide's touch-size button. */
const HEADING_ROW = "h-11";
/** The chips' row of the find bar's on-demand part: Clear all's height, under the bar's gap. */
const CHIPS_ROW = `mt-2 ${FIND_ROW_HEIGHT}`;
/**
 * The area line (area-line.tsx) as measured with its English sentence and a one-word place: two
 * lines of its text on a phone, one from md. The sentence wraps by the place's name and the
 * language, so this is the usual box, not a promise.
 */
const AREA_ROW = "mt-2 h-10 md:h-5";

/**
 * INC-945 — the feed's place while its first page streams: the first row of cards in the
 * cards' own shape (listing-card.tsx's size classes), so nothing below moves when they land.
 * Screen readers hear the spinner's words (`feed.loading`).
 *
 * L5A2 (ruling 3) — above the cards it holds the feed's heading row and the find bar's row as two
 * plain empty boxes of those rows' heights. `part="find"` is the place of the find bar's
 * on-demand part instead (feed-find-bar.tsx): empty boxes for the rows that part will draw — the
 * chips' when the find narrows the list, the area line's when a place is chosen — and nothing
 * when it will draw neither. `part="line"` is one line of the caller's own text, empty: the place
 * of a line that arrives at a press (the ad's approximate price, listing-detail.tsx).
 */
export function FeedFallback({
  part = "feed",
  chips = false,
  area = false,
}: {
  part?: "feed" | "find" | "line";
  chips?: boolean;
  area?: boolean;
}) {
  const { t } = useI18n();
  if (part === "line") {
    return <div data-testid="held-line" aria-hidden="true" className="h-[1lh] min-w-0" />;
  }
  if (part === "find") {
    return (
      <>
        {chips ? (
          <div data-testid="find-rest-chips" aria-hidden="true" className={CHIPS_ROW} />
        ) : null}
        {area ? <div data-testid="find-rest-area" aria-hidden="true" className={AREA_ROW} /> : null}
      </>
    );
  }
  return (
    <section data-testid="feed-fallback" role="status" className="mt-6 first:mt-0">
      <span className="sr-only">{t("feed.loading")}</span>
      <div data-testid="feed-fallback-heading" aria-hidden="true" className={HEADING_ROW} />
      <div
        data-testid="feed-fallback-find"
        aria-hidden="true"
        className={`mt-3 ${FIND_ROW_HEIGHT}`}
      />
      <div className="mt-4">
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
      </div>
    </section>
  );
}
