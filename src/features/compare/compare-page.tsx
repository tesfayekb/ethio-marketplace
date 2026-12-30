import { Link, useNavigate } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Pin, Share2, X } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, type TouchEvent } from "react";

import { Field } from "@/components/forms/field";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { ListingPicture } from "@/components/marketplace/listing-picture";
import { FailureNotice } from "@/components/shell/failure-notice";
import { rateReading } from "@/components/shell/failure-reason";
import { PageCard } from "@/components/shell/page-card";
import { PageGuide, type BlockGuideSpec, type GuidePart } from "@/components/shell/page-guide";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { CutText } from "@/components/ui/cut-text";
import { Switch } from "@/components/ui/switch";
import { ApproxPrice } from "@/features/ad-page/approx-price";
import type { PublicListingDoc } from "@/features/ad-page/public-listing";
import { nearestCategoryPicture, useCategoryTree } from "@/features/categories/category-tree";
import { useCatalogScope } from "@/features/posting/catalog-scope";
import { CARD_FIRST, photoUrl, type PhotoLinks } from "@/features/posting/photo-links";
import { HeartButton } from "@/features/saved/heart-button";
import { useI18n, type MessageKey } from "@/i18n";
import { loadOnce } from "@/lib/load-once";
import { reportOnDemandFailure } from "@/lib/on-demand-failure";
import { safeReturnPath } from "@/lib/return-path";
import { cn } from "@/lib/utils";

import {
  compareAds,
  compareHref,
  COMPARE_MOST,
  dropAd,
  resumeChoosing,
  useCompareList,
} from "./compare-list";
import { compareRows, differs, shownDoc, type CompareGroup } from "./compare-rows";

/** One ad of the comparison as the server answered it: the ad page's own public read. */
export type ComparedAd =
  | {
      id: string;
      kind: "ad";
      doc: PublicListingDoc;
      canonical: string;
      photoLinks: PhotoLinks | null;
    }
  | { id: string; kind: "gone" }
  | { id: string; kind: "rate" };

/** The page's Guide: the heads, Only differences, sharing; texts under `compare.guide.*`. */
const GUIDE: BlockGuideSpec = { prefix: "compare", next: { to: "/" } };
const GUIDE_PARTS: readonly GuidePart[] = [
  { key: "heads" },
  { key: "differences" },
  { key: "share" },
];

/** The top bands' edge, fetched where the heads are drawn, as the ad page does (CF-AREA-1). */
const VISIBLE_AREA = loadOnce(() => import("@/lib/visible-area"));

const GROUP_NAME: Record<CompareGroup, MessageKey> = {
  price: "compare.group.price",
  facts: "compare.group.facts",
  more: "compare.group.more",
  seller: "compare.group.seller",
};
/** The table's columns: two ads on a phone; from md every ad beside the rows' names. */
const COLUMNS = [
  "grid-cols-1 md:grid-cols-[10rem_minmax(0,1fr)]",
  "grid-cols-2 md:grid-cols-[10rem_repeat(2,minmax(0,1fr))]",
  "grid-cols-2 md:grid-cols-[10rem_repeat(3,minmax(0,1fr))]",
  "grid-cols-2 md:grid-cols-[10rem_repeat(4,minmax(0,1fr))]",
] as const;
/** A head's own controls, on the picture's corners as the card's heart is. */
const CORNER = "absolute z-10 flex size-11 items-center justify-center text-foreground";
const DISC =
  "flex size-7 items-center justify-center rounded-full border border-card-rule bg-card/90";
const ACTION = "h-11 md:pointer-fine:h-9";
/** How far a finger moves sideways, in pixels, before it turns the pair. */
const SWIPE = 48;

/**
 * STAGE 5, LANE L5K — THE COMPARISON (DEC-949): up to four ads side by side, their heads kept in
 * view, their rows in groups, and a switch that leaves only the rows that differ. A phone draws
 * two ads: a swipe or the arrows bring the others, and one ad can be kept beside them. The address
 * holds the ads, so the page is shared and reopened as it is; it marks no ad as the best. An ad no
 * longer public keeps its column and says so.
 */
export function ComparePage({ ads }: { ads: readonly ComparedAd[] }) {
  const words = useI18n();
  const { t, tv, language } = words;
  const scope = useCatalogScope();
  const navigate = useNavigate();
  const { from } = useCompareList();
  const switchId = useId();
  const [onlyDifferent, setOnlyDifferent] = useState(false);
  const [copied, setCopied] = useState<"done" | "failed" | null>(null);

  const live = useMemo(
    () =>
      ads.flatMap((ad) => (ad.kind === "ad" ? [{ ...ad, doc: shownDoc(ad.doc, language) }] : [])),
    [ads, language],
  );
  const rows = useMemo(
    () =>
      compareRows(
        live.map((ad) => ad.doc),
        words,
        scope,
      ),
    [live, words, scope],
  );
  const drawn = onlyDifferent && live.length > 1 ? rows.filter(differs) : rows;
  const category = live[0]?.doc.category ?? null;
  const back = from ?? (category === null ? "/" : `/c/${category.slug}`);
  const ids = ads.map((ad) => ad.id);

  // The pair a phone shows: `kept` stays first, and the arrows move the other.
  const [kept, setKept] = useState<string | null>(null);
  const [first, setFirst] = useState(0);
  const keptAt = kept === null ? -1 : ids.indexOf(kept);
  const moving = ids.map((_, at) => at).filter((at) => at !== keptAt);
  const beside = keptAt === -1 ? 2 : 1;
  const start = Math.min(first, Math.max(0, moving.length - beside));
  const pair = new Set([
    ...(keptAt === -1 ? [] : [keptAt]),
    ...moving.slice(start, start + beside),
  ]);
  const turn = (by: number) =>
    setFirst(Math.min(Math.max(0, start + by), Math.max(0, moving.length - beside)));
  const touch = useRef<number | null>(null);
  // The heads stand under the page's own bands, however many rows those have now.
  const table = useRef<HTMLDivElement | null>(null);
  const drawsTable = ads.length > 0 && ads.every((ad) => ad.kind !== "rate");
  useEffect(() => {
    const held = table.current;
    if (!drawsTable || held === null) return;
    let stop: (() => void) | null = null;
    let active = true;
    VISIBLE_AREA.load().then(
      ({ watchChromeTop }) => {
        if (!active) return;
        stop = watchChromeTop((top) => held.style.setProperty("--compare-top", `${top}px`));
      },
      (error: unknown) => reportOnDemandFailure("the comparison's offset", error),
    );
    return () => {
      active = false;
      stop?.();
    };
  }, [drawsTable]);
  const onTouchEnd = (event: TouchEvent) => {
    const was = touch.current;
    touch.current = null;
    const now = event.changedTouches[0]?.clientX;
    if (was === null || now === undefined || Math.abs(now - was) < SWIPE) return;
    turn(now < was ? 1 : -1);
  };

  const remove = (id: string) => {
    dropAd(id);
    void navigate({
      href: safeReturnPath(compareHref(ids.filter((held) => held !== id))),
      replace: true,
    });
  };
  const share = async () => {
    setCopied(null);
    const url = window.location.origin + compareHref(ids);
    const title = t("compare.title");
    if (typeof navigator.share === "function") {
      // A closed share sheet is no failure.
      await navigator.share({ title, url }).catch(() => undefined);
      return;
    }
    await navigator.clipboard.writeText(url).then(
      () => setCopied("done"),
      () => setCopied("failed"),
    );
  };
  const more = () => {
    if (category !== null)
      compareAds(
        live.map((ad) => ad.id),
        category.id,
      );
    resumeChoosing();
    void navigate({ href: safeReturnPath(back) });
  };

  const header = (
    <PageHeader
      title={t("compare.title")}
      guide={<PageGuide spec={GUIDE} title={t("compare.title")} parts={GUIDE_PARTS} />}
    />
  );
  if (ads.some((ad) => ad.kind === "rate"))
    return (
      <PageShell as="main" width="wide" data-testid="compare-page">
        {header}
        <FailureNotice
          reading={rateReading(undefined)}
          testid="compare-failed"
          className="mt-4"
          onRetry={() => void navigate({ href: safeReturnPath(compareHref(ids)), replace: true })}
        />
      </PageShell>
    );
  if (ads.length === 0)
    return (
      <PageShell as="main" width="wide" data-testid="compare-page">
        {header}
        <p data-testid="compare-empty" className="mt-4 text-sm text-muted-foreground">
          {t("compare.empty")}
        </p>
        <Button asChild variant="outline" className={cn("mt-4", ACTION)}>
          <Link to="/" data-testid="compare-home">
            {t("adPage.gone.home")}
          </Link>
        </Button>
      </PageShell>
    );

  const columns = COLUMNS[ads.length - 1] ?? COLUMNS[3];
  const hidden = (at: number) => (pair.has(at) ? undefined : "max-md:hidden");
  /** The live ads' cells stand in the ads' order; a gone ad's cell is empty. */
  const cellOf = (cells: readonly (string | null)[], at: number) =>
    cells[live.findIndex((ad) => ad.id === ids[at])];
  const prices = rows.find((row) => row.key === "price")?.cells ?? [];
  let group: CompareGroup | null = null;

  return (
    <PageShell as="main" width="wide" data-testid="compare-page">
      {header}
      <div className="mt-4 flex min-w-0 flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          className={ACTION}
          data-testid="compare-back"
          onClick={() => void navigate({ href: safeReturnPath(back) })}
        >
          {t("compare.back")}
        </Button>
        {ads.length < COMPARE_MOST && category !== null ? (
          <Button
            type="button"
            variant="outline"
            className={ACTION}
            data-testid="compare-more"
            onClick={more}
          >
            {t("compare.more")}
          </Button>
        ) : null}
        <Button
          type="button"
          variant="outline"
          className={ACTION}
          data-testid="compare-share"
          onClick={() => void share()}
        >
          <Share2 aria-hidden="true" />
          {t("adPage.share.open")}
        </Button>
        {live.length < 2 ? null : (
          <Field
            id={switchId}
            label={t("compare.differences")}
            required={false}
            layout="inline"
            refusal={null}
          >
            {(control) => (
              <Switch
                {...control}
                data-testid="compare-differences"
                checked={onlyDifferent}
                onCheckedChange={setOnlyDifferent}
              />
            )}
          </Field>
        )}
      </div>
      <ActionMessage
        tone={copied === "failed" ? "error" : "done"}
        testid="compare-share-said"
        text={
          copied === null
            ? null
            : t(copied === "done" ? "adPage.share.copied" : "adPage.share.copyFailed")
        }
      />
      {ads.length < 3 ? null : (
        <div className="mt-2 flex items-center justify-between gap-2 md:hidden">
          <Button
            type="button"
            variant="outline"
            size="touch"
            aria-label={t("compare.earlier")}
            data-testid="compare-earlier"
            onClick={() => turn(-1)}
          >
            <ChevronLeft aria-hidden="true" />
          </Button>
          <p role="status" data-testid="compare-pair" className="text-sm text-muted-foreground">
            {tv("compare.pair", {
              first: Math.min(...pair) + 1,
              second: Math.max(...pair) + 1,
              count: ads.length,
            })}
          </p>
          <Button
            type="button"
            variant="outline"
            size="touch"
            aria-label={t("compare.later")}
            data-testid="compare-later"
            onClick={() => turn(1)}
          >
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      )}
      <PageCard className="mt-2 min-w-0">
        <div
          ref={table}
          role="table"
          aria-label={t("compare.title")}
          data-testid="compare-table"
          className="min-w-0 wrap-anywhere"
          onTouchStart={(event) => {
            touch.current = event.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={onTouchEnd}
        >
          <div
            role="row"
            data-testid="compare-heads"
            className={cn(
              "sticky top-[var(--compare-top,6rem)] z-10 grid gap-2 bg-card py-2",
              columns,
            )}
          >
            <span role="columnheader" className="max-md:hidden" />
            {ads.map((ad, at) => (
              <CompareHead
                key={ad.id}
                price={cellOf(prices, at) ?? null}
                ad={live.find((held) => held.id === ad.id) ?? null}
                className={hidden(at)}
                kept={ad.id === kept}
                onKeep={
                  ads.length < 3
                    ? undefined
                    : () => {
                        setFirst(0);
                        setKept((held) => (held === ad.id ? null : ad.id));
                      }
                }
                onRemove={() => remove(ad.id)}
              />
            ))}
          </div>
          {drawn.map((row) => {
            const opens = row.group !== group;
            group = row.group;
            return (
              <div key={`${row.group}-${row.key}`} role="rowgroup">
                {opens ? (
                  <h2
                    data-testid="compare-group"
                    data-group={row.group}
                    className="mt-4 text-sm font-semibold text-foreground"
                  >
                    {t(GROUP_NAME[row.group])}
                  </h2>
                ) : null}
                <div
                  role="row"
                  data-testid="compare-row"
                  data-key={row.key}
                  className={cn("grid gap-x-2 border-t border-card-rule py-2 text-sm", columns)}
                >
                  <span
                    role="rowheader"
                    className="col-span-full text-xs text-muted-foreground md:col-span-1 md:text-sm"
                  >
                    {row.label}
                  </span>
                  {ads.map((ad, at) => {
                    const cell = cellOf(row.cells, at);
                    const own = live.find((held) => held.id === ad.id);
                    const price = own?.doc.price;
                    return (
                      <div
                        key={ad.id}
                        role="cell"
                        data-testid="compare-cell"
                        className={cn("min-w-0 text-foreground", hidden(at))}
                      >
                        {cell === undefined ? null : cell === null ? (
                          <span className="text-muted-foreground">{t("compare.notStated")}</span>
                        ) : (
                          cell
                        )}
                        {row.key === "price" &&
                        row.group === "price" &&
                        price !== undefined &&
                        price.amount !== null &&
                        price.currency !== null ? (
                          <ApproxPrice amount={price.amount} currency={price.currency} />
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
          <div role="row" className={cn("grid gap-2 border-t border-card-rule pt-3", columns)}>
            <span role="rowheader" className="max-md:hidden" />
            {ads.map((ad, at) => (
              <div key={ad.id} role="cell" className={cn("min-w-0", hidden(at))}>
                {ad.kind === "ad" ? (
                  <Button asChild className={cn("w-full", ACTION)}>
                    <Link to={ad.canonical} hash="contact" data-testid="compare-contact">
                      {t("compare.contact")}
                    </Link>
                  </Button>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </PageCard>
    </PageShell>
  );
}

/** An ad's head: its picture, name, price and way out, or that it is no longer public. */
function CompareHead({
  ad,
  price,
  className,
  kept,
  onKeep,
  onRemove,
}: {
  ad: Extract<ComparedAd, { kind: "ad" }> | null;
  /** The price row's own words, in view while the rows pass under. */
  price: string | null;
  className: string | undefined;
  kept: boolean;
  /** Absent with two ads or fewer: a phone shows them all. */
  onKeep: (() => void) | undefined;
  onRemove: () => void;
}) {
  const { t, tv } = useI18n();
  const doc = ad?.doc ?? null;
  const { tree } = useCategoryTree({ named: [doc?.category?.id ?? null] });
  const cover = doc?.photos.find((photo) => photo.id === doc.cover_photo_id) ?? doc?.photos[0];
  const title = doc?.title ?? t("compare.gone");
  return (
    <div
      role="columnheader"
      data-testid="compare-head"
      data-available={doc !== null}
      className={cn("relative flex w-full min-w-0 max-w-48 flex-col gap-1", className)}
    >
      {ad === null || doc === null ? (
        <>
          <span aria-hidden="true" className="block aspect-4/3 rounded-md bg-muted" />
          <p data-testid="compare-gone" className="text-sm text-muted-foreground">
            {title}
          </p>
        </>
      ) : (
        <>
          <Link
            to={ad.canonical}
            data-testid="compare-head-link"
            className="flex min-w-0 flex-col gap-1 text-sm font-semibold text-foreground"
          >
            {/* the picture's own shape, a card's: a wide column never cuts it to a strip */}
            <span className="relative block">
              <ListingPicture
                photoUrl={
                  cover === undefined
                    ? null
                    : photoUrl(cover, CARD_FIRST, ad.photoLinks ?? undefined)
                }
                categoryUrl={
                  doc.category === null ? null : nearestCategoryPicture(tree, doc.category.id)
                }
                photosSoon={doc.photos_soon}
                boxTestId="compare-photo"
                fill
                crop
              />
            </span>
            <CutText text={title} />
          </Link>
          <p data-testid="compare-head-price" className="text-sm text-foreground">
            {price}
          </p>
          <HeartButton publicId={doc.public_id} title={title} />
        </>
      )}
      <Button
        type="button"
        bare
        aria-label={tv("compare.remove", { title })}
        data-testid="compare-remove"
        className={cn(CORNER, "start-0 top-0")}
        onClick={onRemove}
      >
        <span className={DISC}>
          <X aria-hidden="true" className="size-4" />
        </span>
      </Button>
      {onKeep === undefined ? null : (
        <Button
          type="button"
          bare
          aria-pressed={kept}
          aria-label={tv("compare.keep", { title })}
          data-testid="compare-keep"
          className={cn(CORNER, "start-0 top-11 md:hidden")}
          onClick={onKeep}
        >
          <span className={cn(DISC, kept && "border-primary bg-primary text-primary-foreground")}>
            <Pin aria-hidden="true" className="size-4" />
          </span>
        </Button>
      )}
    </div>
  );
}
