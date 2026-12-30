import { noteFailure } from "@/components/shell/failure-reason";
import { LoadingState } from "@/components/ui/loading-state";
import { useTableFilters, filterValues } from "@/components/shell/table-filters";
import { Picture } from "@/components/ui/picture";
import { photoUrl } from "@/features/posting/photo-links";
import { usePhotoLinks } from "@/features/posting/use-photo-links";
import {
  PanelHeader,
  PanelBody,
  PanelFooter,
  PanelSubject,
} from "@/components/ui/dialog-parts-facade";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { ImageIcon, TriangleAlert } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { refreshAfterWrite } from "@/lib/refresh-after-write";
import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import {
  DataTable,
  DataTablePagination,
  type DataTableColumn,
} from "@/components/shell/data-table";
import { FilterChips, FiltersButton } from "@/components/shell/filter-chips";
import { useOpenMarkets } from "@/components/shell/location-data";
import { RowActions } from "@/components/shell/row-actions";
import { TableActions } from "@/components/shell/table-actions";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { useKeptPage } from "@/components/shell/use-kept-page";
import { SellerCell } from "@/components/shell/seller-cell";
import { useSellerFilter } from "@/components/shell/use-seller-filter";
import { useDebounced } from "@/hooks/use-debounced";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
} from "@/components/ui/alert-dialog";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAdminShell } from "@/features/admin/admin-context";
import { sectionById } from "@/features/admin/sections";
import { StepUpGate } from "@/features/auth/mfa/step-up-gate";
import { stepUpAbortKey } from "@/features/auth/mfa/use-step-up";
import { ListingPhotos } from "@/features/admin-listings/listing-photos";
import { levelLabel } from "@/features/admin-listings/tier-reasons";
import { useLevelRows } from "@/features/levels/use-level-rows";
import { nearestCategoryPicture, useCategoryTree } from "@/features/categories/category-tree";
import { heldWithAd } from "@/features/posting/posting-service";
import { PreviewSheet } from "@/features/posting/preview/preview-sheet";
import { fill } from "@/features/posting/refusal-text";
import { priceLine, storedUnitNoun } from "@/features/posting/price-line";
import { usePriceUnitLabels } from "@/features/posting/use-price-unit-labels";
import { useI18n, type MessageKey } from "@/i18n";
import { entityName } from "@/i18n/entity";

import { NameChecks } from "./name-checks";
import { ScreeningRejectDialog } from "./screening-reject-dialog";
import { PhotoChanges } from "./photo-changes";
import { PhotoReviews } from "./photo-reviews";
import { useWarnedListings } from "./use-photo-changes";
import {
  ADMIN_SCREENING_KEY,
  SCREENING_PAGE_SIZE,
  SCREENING_PAGE_SIZES,
  decideListing,
  decisionRefusalKey,
  type RejectWhy,
  readScreeningRow,
  revealContact,
  revealProblemKey,
  revealProblemText,
  type RevealProblem,
  useNameCheckSummary,
  useScreeningFacts,
  useScreeningPhotos,
  useScreeningQueue,
  useScreeningSchema,
  type ScreeningRow,
} from "./use-screening";
import { dateFormatter } from "@/lib/format";
import { catalogText } from "@/i18n/entity";
import { FailureNotice } from "@/components/shell/failure-notice";
import { useMayCall } from "@/features/permissions/use-may-call";
import { refusalCode } from "@/lib/refusal";
import { ReviewStateLine } from "./review-state-line";

/**
 * Bundle 10 E3a — ADMIN › SCREENING (D109); bundle 11 A2 — on the agreed blocks
 * (D118, D128).
 *
 * `listings:review` opens the section (the /admin layout's gate, DEC-163); the
 * queue's rows come from `admin_screening_queue` (`listings:review`, limited
 * to the caller's countries); the
 * decisions render only with `listings:review`, and the door
 * (`transition_listing`) re-checks `listings:review` and a fresh second factor
 * (F3). The outcome line is an inline live region: no <Toaster/> is mounted in
 * this app (the translations console's precedent).
 *
 * The table: the toolbar (search · Filters · Columns, chips under it), tick-boxes
 * for approving or rejecting several ads (D128 — a bulk action exists here), the
 * row's actions in its three-dots menu (RowActions), the footer's three zones.
 * "Preview as buyer" shows what a buyer will see (D120): the facts and their
 * options, the ad's country, the contact methods with "Show number" (logged by
 * the door, read in Admin › Audit) and the seller's public name.
 *
 * Bundle 11 A3: the market filter reads the ad's place (INC-537); every button
 * that rejects or confirms a rejection is drawn destructive, as the menu's
 * Reject is; "Show number" asks for no second factor (D129 — the door keeps
 * listings:review, its dial and its log) and a refusal is said under that
 * method's own row; the seller box is organised (D130, in ListingDetail).
 *
 * Bundle 17 turn 2 (D194) — the preview's Edit opens the ad in the posting
 * wizard's edit mode (`/admin/listings/<id>/edit?from=screening`), the same
 * Review page as the seller's; Done brings the reviewer back here with the
 * preview re-opened on the ad as the edit left it (`?open=<id>`, read fresh),
 * Approve and Reject at hand again (D188). The edit boxes of turn E3 and the
 * at-once row patch of E3b are gone with the form they served.
 */

type Next = "active" | "rejected";
type Decision = { ids: string[]; next: Next; subjects: ScreeningRow[] } | null;
type Notice = { key: MessageKey; tone: "ok" | "error" } | null;
type RevealChannel = "phone" | "phone2" | "whatsapp";

const TABLE_ID = "admin-screening";
const LOCKED = ["title"];

export function AdminScreeningPage({
  openId = null,
  decided = null,
}: {
  openId?: string | null;
  /** Bundle 17 turn 3 (D188) — a decision made on the Edit's Review: its outcome line. */
  decided?: "active" | "rejected" | null;
}) {
  const { t, tv, language, entities } = useI18n();
  const navigate = useNavigate();
  const { mayOpenSection } = useAdminShell();
  const { mayCall } = useMayCall();
  const mayReview = mayCall({ door: "admin_review_listing" });
  // INC-1310 — each control is switched by the door it calls (DEC-507).
  const mayAllowPhoto = mayCall({ door: "admin_allow_listing_photo" });
  // INC-1310 (DEC-507) — each photo section shows by its read door, its control by its own.
  const mayPhotoReviews = mayCall({ door: "admin_photo_reviews" });
  const mayPhotoChanges = mayCall({ door: "admin_photo_changes" });
  const mayMarkChange = mayCall({ door: "admin_review_photo_change" });
  const mayListingPhotos = mayCall({ door: "admin_listing_photos" });
  const mayRenamePerson = mayCall({ door: "admin_update_profile" });
  const mayReveal = mayCall({ door: "admin_reveal_listing_contact" });
  const mayReadEmail = mayCall({ door: "admin_list_users" });
  /** Bundle 13 turn 8 (D154 B4) — staff who may edit a listing see its photos with their marks. */
  const mayEnforce = mayCall({ door: "admin_edit_listing" });
  /** D169 — the preview links to the ad's own page in Admin › Listings, where Edit removes a photo. */
  const mayOpenListing = mayOpenSection("listings");
  // N1b-3c (INC-977) — the held names' queue and the re-check's line; each door re-checks (F3).
  const mayRename = mayCall({ door: "admin_name_check_clear" });
  const mayViewJob = mayCall({ door: "admin_job_health" });
  // PL2 — the seller-name queue and its count are another console's reads: each is drawn only
  // for a viewer who may call its door.
  const mayNameList = mayCall({ door: "admin_name_check_list" });
  const mayNameCount = mayCall({ door: "admin_name_check_summary" });
  const mayResumeJob = mayCall({ door: "admin_job_resume" });
  const section = sectionById("screening");
  const queryClient = useQueryClient();
  const markets = useOpenMarkets();

  const [search, setSearch] = useState("");
  const [seller, setSeller] = useState("");
  const debouncedSeller = useDebounced(seller);
  // P-1 W4 — the tier filter, as Admin › Listings has it (P-2 (c) c2a: the enabled level rows).
  const levels = useLevelRows({ looks: false });
  const tierLabel = (value: string) =>
    levelLabel(levels.rows, value, language) ?? t("admin.listings.level.unknown");
  // Bundle 11 C1 — the page and its size kept in this browser, one hook for every table.
  const {
    ready: keptReady,
    page,
    setPage,
    pageSize,
    setPageSize,
    pageSizeOptions,
  } = useKeptPage("ethio.admin.screening.pageSize", SCREENING_PAGE_SIZE, SCREENING_PAGE_SIZES);
  const [selected, setSelected] = useState<string[]>([]);
  const [decision, setDecision] = useState<Decision>(null);
  const [decisionProblem, setDecisionProblem] = useState<MessageKey | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  // B3 — an ad met here that is no longer in review (a decision's illegalTransition, or a reopen
  // address whose ad left the queue) is said once, with the queue read again.
  const [gone, setGone] = useState(false);
  const askDecision = (next: Pick<NonNullable<Decision>, "ids" | "next">) => {
    setDecisionProblem(null);
    setDecision({
      ...next,
      subjects: next.ids.flatMap((id) => {
        const held =
          previewRow?.id === id ? previewRow : query.data?.rows.find((row) => row.id === id);
        return held === undefined ? [] : [held];
      }),
    });
  };
  const [previewRow, setPreviewRow] = useState<ScreeningRow | null>(null);
  const [revealed, setRevealed] = useState<Partial<Record<RevealChannel, string>>>({});
  const [revealProblems, setRevealProblems] = useState<
    Partial<Record<RevealChannel, RevealProblem>>
  >({});
  const [revealing, setRevealing] = useState<RevealChannel | null>(null);
  // The ad the preview shows now: an answer that arrives after the preview has
  // closed or moved to another ad is dropped, never drawn under the wrong ad.
  const previewId = useRef<string | null>(null);
  useEffect(() => {
    previewId.current = previewRow?.id ?? null;
  }, [previewRow]);
  const [hidden, toggleColumn] = useHiddenColumns(TABLE_ID);
  // INC-525 — the preview draws the ad's category picture as the card does.
  const { tree } = useCategoryTree({ market: null });
  const unitLabels = usePriceUnitLabels(previewRow !== null && previewRow.priceUnit !== null);

  const marketName = (code: string) => {
    const market = markets.markets.find((m) => m.code === code);
    if (!market) return code;
    return market.anchorId === null
      ? market.nameEn
      : entityName(
          "location",
          { id: market.anchorId, nameEn: market.nameEn, nameAm: null },
          entities,
        );
  };
  const resetPaging = () => {
    setPage(0);
    setSelected([]);
  };
  const sellerFilter = useSellerFilter(
    "admin-screening-filter-seller",
    seller,
    setSeller,
    mayReadEmail,
  );
  const { filters: tableFilters, ready: filtersReady } = useTableFilters(
    "admin-screening",
    [
      {
        kind: "select",
        id: "admin-screening-filter-country",
        choices: {
          testid: "admin-screening-markets-error",
          ready: !markets.isLoading,
          failure: markets.failed ? markets.failure : null,
          retry: markets.retry,
        },
        chipKey: "country",
        name: t("location.country"),
        kept: true,
        multiple: true,
        options: markets.markets.map((market) => ({
          value: market.code,
          label: marketName(market.code),
        })),
      },
      sellerFilter,
      {
        kind: "select",
        id: "admin-screening-filter-tier",
        choices: {
          testid: "admin-screening-levels-error",
          ready: !levels.isLoading,
          failure: levels.error,
          retry: levels.retry,
        },
        chipKey: "tier",
        name: t("admin.listings.filter.level"),
        kept: true,
        options: levels.rows.map((row) => ({
          value: row.key,
          label: tierLabel(row.key),
        })),
      },
    ],
    { onAnyChange: resetPaging },
  );
  const country = filterValues(tableFilters, "admin-screening-filter-country");
  const tier = filterValues(tableFilters, "admin-screening-filter-tier")[0] ?? null;
  const query = useScreeningQueue(
    page,
    search,
    pageSize,
    { country, tier, seller: debouncedSeller },
    keptReady && filtersReady,
  );
  const photos = useScreeningPhotos(previewRow?.id ?? null);
  const decidingOne = decision?.ids.length === 1 ? decision.subjects[0] : undefined;
  const decisionPhotos = useScreeningPhotos(decidingOne?.id ?? null);
  const firstDecisionPhotos =
    decisionPhotos.error || decisionPhotos.isLoading ? [] : (decisionPhotos.data ?? []).slice(0, 3);
  const decisionLinks = usePhotoLinks(firstDecisionPhotos);
  // Bundle 16 turn 4b (D178) — only photos held while checking was off are approved with
  // the ad; a photo the check judged carries its own mark and Allow.
  const heldCount = (photos.data ?? []).filter(heldWithAd).length;
  const facts = useScreeningFacts(previewRow?.id ?? null);
  const schema = useScreeningSchema(previewRow?.categoryId ?? null);
  const nameChecks = useNameCheckSummary({ enabled: mayNameCount });
  // The audit page's day format (admin/audit/audit-page.tsx), for the oldest waiting name.
  const dayFmt = dateFormatter("dayMonth", language);

  const named = (value: ScreeningRow["category"]) =>
    value === null ? "—" : catalogText(value.name_en, value.name_am, language);

  const sentAt = (iso: string) => dateFormatter("dayTimeNumeric", language).format(new Date(iso));

  const allColumns: DataTableColumn<ScreeningRow>[] = [
    {
      key: "title",
      header: t("admin.screening.col.title"),
      card: "title",
      priority: "primary",
      size: "text",
      cell: (row) => (
        <span className="block min-w-0">
          <span className="break-words font-medium">{row.title}</span>
          {/* D154 B3 — the screen warned that a photo of this ad may not fit it. */}
          {warned.has(row.id) ? (
            <span
              className="mt-0.5 block text-xs font-normal text-foreground"
              data-testid={`admin-screening-row-${row.id}-photo-warning`}
            >
              {t("admin.screening.photoWarning")}
            </span>
          ) : null}
        </span>
      ),
    },
    {
      key: "seller",
      header: t("admin.listings.col.seller"),
      priority: "primary",
      size: "name",
      card: "sub",
      cell: (row) => <SellerCell {...row} />,
    },
    {
      key: "category",
      header: t("admin.screening.col.category"),
      card: "sub",
      priority: "secondary",
      size: "name",
      cell: (row) => <span className="text-sm">{named(row.category)}</span>,
    },
    {
      key: "place",
      header: t("admin.screening.col.place"),
      card: "sub",
      priority: "secondary",
      size: "name",
      cell: (row) => <span className="text-sm">{named(row.place)}</span>,
    },
    {
      key: "sent",
      header: t("admin.screening.col.sent"),
      card: "foot",
      priority: "detail",
      size: "date",
      cell: (row) => <span className="text-sm tabular-nums">{sentAt(row.updatedAt)}</span>,
    },
  ];
  const columns = visibleColumns(allColumns, hidden, LOCKED);

  const openPreview = (row: ScreeningRow) => {
    setRevealed({});
    setRevealProblems({});
    setPreviewRow(row);
  };
  const closePreview = () => setPreviewRow(null);
  /**
   * Turn 2 (D194) — back from the ad's Edit: the preview re-opens on the ad read
   * fresh, and the address drops `open` so a reload shows the queue. An ad no
   * longer in screening opens nothing. A read that fails leaves the queue as it
   * is — the row is still in the table.
   */
  const reopened = useRef<string | null>(null);
  useEffect(() => {
    if (openId === null || reopened.current === openId) return;
    reopened.current = openId;
    let cancelled = false;
    void (async () => {
      try {
        const row = await readScreeningRow(openId);
        if (cancelled) return;
        if (row !== null) openPreview(row);
        else setGone(true);
      } catch (error) {
        if (cancelled) return;
        noteFailure("[screening] open by address failed", error);
        setNotice({ key: decisionRefusalKey(error), tone: "error" });
      }
      // Turn 4 — the ad was edited on another page: the queue's rows are read again too.
      void refreshAfterWrite(queryClient, { queryKey: ADMIN_SCREENING_KEY });
      void navigate({ to: "/admin/screening", search: {}, replace: true });
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- openPreview and navigate are stable for one address.
  }, [openId]);
  /** Turn 3 — the outcome of a decision made on the Edit's Review, said here, once. */
  const toldDecided = useRef<string | null>(null);
  useEffect(() => {
    if (decided === null || toldDecided.current === decided) return;
    toldDecided.current = decided;
    setNotice({
      key: decided === "active" ? "admin.screening.approved" : "admin.screening.rejected",
      tone: "ok",
    });
    // Bundle 17 turn 4 (SC-26 on run 959) — the decision was made on another page: the queue
    // is read again here, as the page's own decisions re-read it, so the ad's row is gone.
    void refreshAfterWrite(queryClient, { queryKey: ADMIN_SCREENING_KEY });
    void navigate({ to: "/admin/screening", search: {}, replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- navigate is stable for one address.
  }, [decided]);
  /** Turn E3 — the preview follows the queue's fresh read of its ad (after an edit, the ad as it now stands). */
  const freshRows = query.data?.rows;
  useEffect(() => {
    if (freshRows === undefined) return;
    setPreviewRow((current) => {
      if (current === null) return current;
      const found = freshRows.find((row) => row.id === current.id);
      return found === undefined || found.updatedAt === current.updatedAt ? current : found;
    });
  }, [freshRows]);
  // D129 — no second factor: the door is called directly; a refusal is said
  // under the method's own row, never as a page-wide message.
  const reveal = async (row: ScreeningRow, channel: RevealChannel) => {
    setRevealing(channel);
    setRevealProblems((current) => ({ ...current, [channel]: undefined }));
    try {
      const answer = await revealContact(row.id, channel);
      if (previewId.current !== row.id) return;
      if (answer.ok) {
        setRevealed((current) => ({ ...current, [channel]: answer.value }));
      } else {
        setRevealProblems((current) => ({
          ...current,
          [channel]:
            answer.reason === "refused"
              ? { key: answer.key }
              : answer.reason === "rateLimited" && answer.until !== undefined
                ? { key: revealProblemKey(answer.reason), until: answer.until }
                : { key: revealProblemKey(answer.reason) },
        }));
      }
    } catch (error) {
      noteFailure("[screening] reveal failed", error);
      if (previewId.current !== row.id) return;
      setRevealProblems((current) => ({ ...current, [channel]: { key: "common.error" } }));
    } finally {
      setRevealing(null);
    }
  };

  const channelAction = (row: ScreeningRow) =>
    function action(channel: "phone" | "phone2" | "telegram" | "whatsapp") {
      if (channel === "telegram") return null;
      const value = revealed[channel];
      if (value !== undefined) {
        return (
          <span
            data-testid={`admin-screening-number-${channel}`}
            className="font-medium tabular-nums text-foreground"
          >
            {value}
          </span>
        );
      }
      if (!mayReveal) return null;
      const problem = revealProblems[channel];
      return (
        <>
          {problem?.key === "admin.screening.revealNotShown" ? null : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              data-testid={`admin-screening-show-${channel}`}
              disabled={revealing !== null}
              onClick={() => void reveal(row, channel)}
            >
              {t("admin.screening.showNumber")}
            </Button>
          )}
          {problem !== undefined ? (
            <p
              role="alert"
              data-testid={`admin-screening-reveal-problem-${channel}`}
              className="basis-full text-xs text-destructive"
            >
              {revealProblemText(problem, t, language)}
            </p>
          ) : null}
        </>
      );
    };

  const rowActions = (row: ScreeningRow) => (
    <RowActions
      testid={`admin-screening-actions-${row.id}`}
      name={row.title}
      more={[
        { key: "open", label: t("admin.screening.open"), onSelect: () => openPreview(row) },
        ...(mayReview
          ? [
              {
                key: "approve",
                label: t("admin.screening.approve"),
                onSelect: () => askDecision({ ids: [row.id], next: "active" }),
              },
              {
                key: "reject",
                label: t("admin.screening.reject"),
                tone: "danger" as const,
                onSelect: () => askDecision({ ids: [row.id], next: "rejected" }),
              },
            ]
          : []),
      ]}
    />
  );

  const data = query.data;
  const rows = data?.rows ?? [];
  // D154 B3 — the page's ads that hold a photo the screen warned about.
  const warnedRead = useWarnedListings(rows.map((row) => row.id));
  const warned = warnedRead.data ?? new Set<string>();

  const decisionSubject =
    decision === null ? null : decidingOne === undefined ? (
      <PanelSubject
        title={`${decision.ids.length} ${t("prim.table.selected")}`}
        lines={decision.subjects.slice(0, 3).map((row) => row.title)}
      />
    ) : (
      <>
        <PanelSubject
          title={decidingOne.title}
          lines={[
            priceLine(
              {
                mode: decidingOne.priceMode,
                amount: decidingOne.priceAmount,
                currency: decidingOne.priceCurrency,
                period: decidingOne.pricePeriod,
                bp: decidingOne.priceBp,
                unit: storedUnitNoun(
                  decidingOne.priceUnit,
                  decidingOne.priceUnitText,
                  unitLabels,
                  language,
                ),
              },
              { t, tv },
              "—",
              language,
            ),
            named(decidingOne.place),
          ]}
          picture={
            decisionPhotos.error ? undefined : decisionPhotos.isLoading ||
              decisionPhotos.data === undefined ? (
              <span />
            ) : (
              <Picture
                src={
                  (firstDecisionPhotos[0] === undefined
                    ? null
                    : photoUrl(
                        firstDecisionPhotos[0],
                        ["thumb", "card", "cover"],
                        decisionLinks,
                      )) ??
                  (firstDecisionPhotos.length === 0
                    ? nearestCategoryPicture(tree, decidingOne.categoryId)
                    : null)
                }
                fit="cover"
                width={160}
                height={160}
                className="h-full w-full"
              />
            )
          }
        />
        {firstDecisionPhotos.length < 2 ? null : (
          <div className="flex gap-2">
            {firstDecisionPhotos.slice(1).map((photo) => (
              <Picture
                key={photo.id}
                src={photoUrl(photo, ["thumb", "card", "cover"], decisionLinks)}
                fit="contain"
                width={160}
                height={160}
                className="aspect-square w-20 shrink-0"
              />
            ))}
          </div>
        )}
      </>
    );

  return (
    <StepUpGate>
      {(guard) => {
        // INC-1310 (DEC-507) — the preview's two staff blocks, each under its own switch.
        /* Bundle 13 turn 8 (D154 B4) — the ad's photos with their marks. D169
            (the operator, 2026-10-14) kept the preview view-only; D188 (2026-10-15)
            put Edit inside it; D194 (bundle 17 turn 2) opens the ad in the wizard's
            edit mode instead, and a photo's removal is on the ad's own page
            (`admin-screening-open-listing`), as D169 placed it. */
        const previewPhotos =
          previewRow !== null && mayListingPhotos ? (
            <div className="min-w-0">
              <ListingPhotos
                listingId={previewRow.id}
                mayRemove={false}
                mayAllow={mayAllowPhoto}
                guard={guard}
                testid="admin-screening-photos"
                onRemoved={(key) => setNotice({ key, tone: "ok" })}
              />
            </div>
          ) : null;
        /* D158 (bundle 13 turn 6) — photos held while photo screening was
            off: approving the ad approves them (the operator's answer). */
        const previewHeld =
          mayReview && heldCount > 0 ? (
            <p
              className="text-sm text-muted-foreground"
              data-testid="admin-screening-preview-unscreened"
            >
              {tv("admin.screening.unscreenedNote", { count: heldCount })}
            </p>
          ) : null;
        const decide = async (why: RejectWhy | null = null) => {
          if (decision === null) return;
          const { ids, next } = decision;
          setBusy(true);
          setNotice(null);
          setGone(false);
          setDecisionProblem(null);
          // Confirmed prefix: retries and selection contain only the undecided suffix.
          let decidedCount = 0;
          try {
            // One step-up for the whole set; the door judges each ad on its own.
            await guard(async () => {
              for (const id of ids) {
                await decideListing(id, next, why);
                decidedCount += 1;
              }
            });
            setDecision(null);
            setSelected([]);
            setNotice({
              key: next === "active" ? "admin.screening.approved" : "admin.screening.rejected",
              tone: "ok",
            });
          } catch (error) {
            const abort = stepUpAbortKey(error);
            const remaining = ids.slice(decidedCount);
            setDecision({
              ids: remaining,
              next,
              subjects: decision.subjects.filter((row) => remaining.includes(row.id)),
            });
            setSelected((current) =>
              current.filter((id) => !ids.slice(0, decidedCount).includes(id)),
            );
            if (abort === null) return;
            noteFailure("[screening] decision failed", error);
            if (abort === undefined && refusalCode(error) === "illegalTransition") {
              setDecision(null);
              setGone(true);
              return;
            }
            setDecisionProblem(abort ?? decisionRefusalKey(error));
          } finally {
            setBusy(false);
            await refreshAfterWrite(queryClient, { queryKey: ADMIN_SCREENING_KEY });
          }
        };

        const previewFacts = facts.data ?? null;
        const contactPref = previewFacts
          ? Object.fromEntries(
              Object.entries(previewFacts.channels).map(([channel, show]) => [channel, { show }]),
            )
          : {};

        return (
          <div data-testid="admin-section-screening" className="min-w-0 space-y-4">
            <div className="space-y-1">
              <TableActions testid="admin-screening-header" title={t(section.titleKey)} />
              <p className="text-sm text-muted-foreground">{t(section.bodyKey)}</p>
              {/* N1a (INC-977) — the names waiting for the seller-name check; a failed read says so, never 0. */}
              {!mayNameCount || nameChecks.isLoading ? null : nameChecks.error !== null ||
                nameChecks.data === undefined ? (
                <FailureNotice
                  error={nameChecks.error}
                  testid="admin-screening-name-checks"
                  size="line"
                  subject={t("admin.screening.nameChecks.error")}
                  onRetry={() => void nameChecks.refetch()}
                />
              ) : (
                <p data-testid="admin-screening-name-checks" className="text-sm">
                  {nameChecks.data.unchecked === 0 || nameChecks.data.oldestSince === null
                    ? t("admin.screening.nameChecks.none")
                    : tv("admin.screening.nameChecks.waiting", {
                        n: nameChecks.data.unchecked,
                        date: dayFmt.format(new Date(nameChecks.data.oldestSince)),
                      })}
                </p>
              )}
            </div>

            {/* INC-570 — the outcome of a decision comes into view wherever the row was. */}
            <ActionMessage
              persistent
              role="status"
              testid="admin-screening-notice"
              tone={notice?.tone === "error" ? "error" : "done"}
              text={notice === null ? null : t(notice.key)}
              className={notice?.tone === "error" ? undefined : "text-foreground"}
            />
            {gone ? (
              <ReviewStateLine
                state="gone"
                testid="admin-screening-not-in-review"
                after="admin.screening.queueReread"
              />
            ) : null}

            {/* D36 — a failed warned-photos read is said, never a silent missing mark. */}
            {warnedRead.error ? (
              <FailureNotice
                error={warnedRead.error}
                testid="admin-screening-warned-failed"
                size="line"
                onRetry={() => void warnedRead.refetch()}
              />
            ) : null}
            <DataTable<ScreeningRow>
              guide={{
                prefix: "admin.screening",
                next: { section: "screening", block: "admin-screening-names" },
              }}
              columns={columns}
              serverPage={{
                rows: query.data?.rows,
                busy: query.isFetching || query.isPlaceholderData,
                first: page === 0,
                onFirst: resetPaging,
              }}
              rowKey={(row) => row.id}
              rowTestId={(row) => `admin-screening-row-${row.id}`}
              caption={t(section.titleKey)}
              cardUntil="lg"
              cardLead={() => <ImageIcon />}
              loading={query.isLoading || !keptReady}
              loadingState={<LoadingState label={t("common.loading")} className="text-sm" />}
              error={query.error}
              retry={() => void query.refetch()}
              errorState={<span>{t(decisionRefusalKey(query.error))}</span>}
              emptyState={
                <p data-testid="admin-screening-empty" className="text-sm text-muted-foreground">
                  {t("admin.screening.empty")}
                </p>
              }
              toolbar={
                <TableToolbar
                  testid="admin-screening-toolbar"
                  search={
                    <Input
                      data-testid="admin-screening-search"
                      aria-label={t("admin.screening.search")}
                      placeholder={t("admin.screening.search")}
                      value={search}
                      onChange={(event) => {
                        setSearch(event.target.value);
                        resetPaging();
                      }}
                    />
                  }
                  filters={
                    <FiltersButton testid={"admin-screening-filters"} filters={tableFilters} />
                  }
                  columns={
                    <ColumnsButton
                      testid="admin-screening-columns"
                      columns={allColumns.map((column) => ({
                        key: column.key,
                        label: String(column.header),
                        locked: LOCKED.includes(column.key),
                      }))}
                      hidden={hidden}
                      onToggle={toggleColumn}
                    />
                  }
                  chips={<FilterChips testid={"admin-screening-chips"} filters={tableFilters} />}
                />
              }
              selection={
                mayReview
                  ? {
                      selectedKeys: selected,
                      onToggleRow: (row, on) =>
                        setSelected((current) =>
                          on
                            ? [...new Set([...current, row.id])]
                            : current.filter((id) => id !== row.id),
                        ),
                      onToggleAll: (on) => setSelected(on ? rows.map((row) => row.id) : []),
                    }
                  : undefined
              }
              selectionActions={
                mayReview && selected.length > 0 ? (
                  <>
                    <Button
                      type="button"
                      size="sm"
                      data-testid="admin-screening-bulk-approve"
                      onClick={() => askDecision({ ids: selected, next: "active" })}
                    >
                      {t("admin.screening.approve")}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      data-testid="admin-screening-bulk-reject"
                      onClick={() => askDecision({ ids: selected, next: "rejected" })}
                    >
                      {t("admin.screening.reject")}
                    </Button>
                  </>
                ) : undefined
              }
              rowActions={rowActions}
              pagination={
                <DataTablePagination
                  testid="admin-screening-pagination"
                  offset={page * pageSize}
                  pageSize={pageSize}
                  total={query.isSuccess ? data?.total : undefined}
                  onPrevious={() => {
                    setPage((current) => Math.max(0, current - 1));
                    setSelected([]);
                  }}
                  onNext={() => {
                    setPage((current) => current + 1);
                    setSelected([]);
                  }}
                  onPage={(index) => {
                    setPage(index);
                    setSelected([]);
                  }}
                  pageSizeOptions={pageSizeOptions}
                  onPageSize={(size) => {
                    setPageSize(size);
                    resetPaging();
                  }}
                />
              }
            />

            {/* Bundle 16 turn 4b (D178) — the photos kept hidden for a person. */}
            <PhotoReviews mayRead={mayPhotoReviews} mayAllow={mayAllowPhoto} guard={guard} />

            {/* N1b-3c (INC-977) — the seller names held for review. */}
            <NameChecks
              mayList={mayNameList}
              mayClear={mayRename}
              mayRename={mayRenamePerson}
              mayViewJob={mayViewJob}
              mayResumeJob={mayResumeJob}
              guard={guard}
            />

            {/* D154 B5 (bundle 13 turn 10) — the photo changes sellers made on live ads. */}
            <PhotoChanges mayRead={mayPhotoChanges} mayMark={mayMarkChange} guard={guard} />

            <AlertDialog
              open={decision?.next === "active"}
              onOpenChange={(open) => {
                if (!open && !busy) setDecision(null);
              }}
            >
              <AlertDialogContent data-testid="admin-screening-confirm" bands size="narrow">
                <PanelHeader tone="confirm" icon={<TriangleAlert />}>
                  <AlertDialogTitle>
                    {decision !== null && decision.ids.length > 1
                      ? tv("admin.screening.confirm.titleApproveMany", {
                          count: decision.ids.length,
                        })
                      : t("admin.screening.confirm.titleApprove")}
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    {t(
                      decision !== null && decision.ids.length > 1
                        ? "admin.screening.confirm.descriptionApproveMany"
                        : "admin.screening.confirm.descriptionApprove",
                    )}
                  </AlertDialogDescription>
                </PanelHeader>
                <PanelBody>
                  {decisionSubject}
                  <ActionMessage
                    tone="error"
                    testid="admin-screening-confirm-problem"
                    text={decisionProblem === null ? null : t(decisionProblem)}
                  />
                </PanelBody>
                <PanelFooter>
                  <AlertDialogCancel disabled={busy}>{t("common.cancel")}</AlertDialogCancel>
                  <Button
                    type="button"
                    className="min-h-11"
                    data-testid="admin-screening-confirm-go"
                    disabled={busy}
                    onClick={() => void decide()}
                  >
                    {t("admin.screening.approve")}
                  </Button>
                </PanelFooter>
              </AlertDialogContent>
            </AlertDialog>

            {/* DEC-469 — a Reject asks for the reason (the Remove list's) and a note first. */}
            <ScreeningRejectDialog
              testid="admin-screening-confirm"
              open={decision?.next === "rejected"}
              count={decision?.ids.length ?? 0}
              busy={busy}
              refusal={decisionProblem}
              subject={decisionSubject}
              onCancel={() => setDecision(null)}
              onConfirm={(reason, note) => void decide({ reason, note })}
            />

            {previewRow !== null ? (
              <PreviewSheet
                onClose={closePreview}
                staff={
                  previewPhotos !== null || previewHeld !== null ? (
                    <>
                      {previewPhotos}
                      {previewHeld}
                    </>
                  ) : undefined
                }
                footer={
                  mayReview || mayEnforce ? (
                    <>
                      {mayEnforce ? (
                        <Button
                          type="button"
                          variant="outline"
                          className="min-h-11"
                          data-testid="admin-screening-preview-edit"
                          disabled={busy || query.isFetching}
                          onClick={() =>
                            void navigate({
                              to: "/admin/listings/$listingId/edit",
                              params: { listingId: previewRow.id },
                              search: { from: "screening" },
                            })
                          }
                        >
                          {t("admin.listings.action.edit")}
                        </Button>
                      ) : null}
                      {mayOpenListing ? (
                        <Link
                          to="/admin/listings/$listingId"
                          params={{ listingId: previewRow.id }}
                          data-testid="admin-screening-open-listing"
                          className="inline-flex min-h-11 items-center text-sm text-primary underline underline-offset-4"
                        >
                          {t("admin.screening.openListing")}
                        </Link>
                      ) : null}
                      {mayReview ? (
                        <>
                          <Button
                            type="button"
                            className="min-h-11"
                            data-testid="admin-screening-preview-approve"
                            onClick={() => {
                              askDecision({ ids: [previewRow.id], next: "active" });
                              closePreview();
                            }}
                          >
                            {t("admin.screening.approve")}
                          </Button>
                          <Button
                            type="button"
                            variant="destructive"
                            className="min-h-11"
                            data-testid="admin-screening-preview-reject"
                            onClick={() => {
                              askDecision({ ids: [previewRow.id], next: "rejected" });
                              closePreview();
                            }}
                          >
                            {t("admin.screening.reject")}
                          </Button>
                        </>
                      ) : null}
                    </>
                  ) : undefined
                }
                body={
                  // INC-1356 — a failed schema read is said in the listing's place, with Retry.
                  schema.error ? (
                    <FailureNotice
                      error={schema.error}
                      testid="admin-screening-schema-error"
                      onRetry={() => void schema.refetch()}
                    />
                  ) : undefined
                }
                view={{
                  actor: "staff",
                  title: previewRow.title,
                  description: previewRow.description,
                  priceMode: previewRow.priceMode,
                  priceAmount: previewRow.priceAmount,
                  priceCurrency: previewRow.priceCurrency,
                  pricePeriod: previewRow.pricePeriod,
                  priceBp: previewRow.priceBp,
                  priceNegotiable: previewRow.priceNegotiable,
                  // INC-553 — the price prints with its unit, as the card does.
                  basisLabel: storedUnitNoun(
                    previewRow.priceUnit,
                    previewRow.priceUnitText,
                    unitLabels,
                    language,
                  ),
                  attributes: previewRow.attributes,
                  definitions: schema.data?.definitions ?? [],
                  attributeOptions: schema.data?.attributeOptions ?? {},
                  photos: photos.data ?? [],
                  markUnscreened: true,
                  illustrationUrl: nearestCategoryPicture(tree, previewRow.categoryId),
                  photosSoon: previewRow.photosSoon,
                  tier: previewRow.tier,
                  coverage: previewRow.locationId === null ? [] : [previewRow.locationId],
                  country: previewFacts?.country ?? null,
                  contactPref,
                  sellerAlias: previewFacts?.alias ?? null,
                  sellerBusinessName: previewFacts?.businessName ?? null,
                  channelAction: channelAction(previewRow),
                }}
              />
            ) : null}
          </div>
        );
      }}
    </StepUpGate>
  );
}

export default AdminScreeningPage;
