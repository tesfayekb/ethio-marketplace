import { PostingHeldLink } from "@/features/posting/posting-held-link";
import { offered } from "@/i18n/read-with-values";
import { LoadingState } from "@/components/ui/loading-state";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, CircleHelp, Copy, Eye, EyeOff, Pencil, Trash2, TrendingUp } from "lucide-react";
import {
  PanelBody,
  PanelFooter,
  PanelHeader,
  PanelSubject,
} from "@/components/ui/dialog-parts-facade";
import { Suspense, useState, type ReactNode } from "react";

import { canonicalSegment, listingPath } from "@/features/ad-page/address";
import { ShareAd } from "@/features/ad-page/share-ad";
import { sharePriceText } from "@/features/ad-page/share-price-text";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { PageCard } from "@/components/shell/page-card";
import { PageGuide, type BlockGuideSpec, type GuidePart } from "@/components/shell/page-guide";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { FadingNotice } from "@/components/ui/fading-notice";
import { GROUP_LABEL as FIELD_WORD, groupsOf } from "@/features/admin-listings/history";
import { nearestCategoryPicture, useCategoryTree } from "@/features/categories/category-tree";
import { loadAttributeOptions, type AttrOption } from "@/features/posting/attribute-options";
import {
  readDraft,
  readPostingSchema,
  readSellerIdentity,
  readSellerLine,
  type AttrDef,
} from "@/features/posting/posting-service";
import { ribbonOf, SOLD_RIBBON } from "@/features/feed/feed-page";
import { storedUnitNoun } from "@/features/posting/price-line";
import { ListingDetail } from "@/features/posting/preview/listing-detail";
import { useLevelLook } from "@/features/levels/use-level-rows";
import { fill } from "@/features/posting/refusal-text";
import { usePriceUnitLabels } from "@/features/posting/use-price-unit-labels";
import { CertifyConfirm } from "@/features/legal/certify-confirm";
import { certifyRefusal } from "@/features/legal/certify-refusal";
import { useI18n, type MessageKey } from "@/i18n";
import { ownValue } from "@/lib/own-key";
import { authKey } from "@/lib/query-keys";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import {
  actionOutcomeText,
  actionKey,
  renewLabel,
  actionsFor,
  ASKS_FIRST,
  confirmKeys,
  copyable,
  copyMyListing,
  doneKey,
  EDITABLE_STATUSES,
  editMyListing,
  primaryAction,
  promotable,
  readHistory,
  readListingCounts,
  readMyListing,
  readSoldVisibleDays,
  runAction,
  sellerLines,
  STATUS_WORD,
  type HistoryLine,
  type ListingAction,
  type MyListing,
} from "./my-listing";
import { GROUP_LABEL, shareable } from "./my-listings";
import { LazyPromoteSheet } from "./promote-sheet-lazy";
import { REASON_WORD, SOLD_ON, SOLD_SHOWN_DAYS, stateLine, visibilityOf } from "./state-line";
import { dateFormatter } from "@/lib/format";
import { FailureNotice } from "@/components/shell/failure-notice";
import { ResultPanel } from "./result-panel";
import { goneReading } from "@/components/shell/failure-reason";

/**
 * Bundle 16 turn 3 — ONE OF THE SELLER'S ADS (/my-listings/<id>; D138; D173–D176;
 * docs/features/my-listings.md, "One ad's page").
 *
 * From the top: the way back to My listings; the title; the status card — the
 * ad's group, its Reserved and "Price reduced" marks, its state in the same words
 * as the list (`stateLine`), and its dates: first posted, renewed (D175 3), ends,
 * sold; the actions card — the one-tap actions this ad offers (`actionsFor`), Mark
 * as sold (rented, filled — turn 3b, call H) and Delete (turn 3b, call F) behind a
 * confirm because they cannot be undone; the ad as buyers see it
 * (the same `ListingDetail` the posting preview and the admin page draw); and its
 * history (`listing_history`: you, staff or the system, never a staff member's
 * name, with staff's reason and note).
 *
 * Every action goes to its own door, which re-checks everything (F3). Whatever the
 * answer, the ad, its history and the list are read again, so the page never
 * shows a state the database does not hold (F4); a refusal is said in words.
 *
 * Bundle 16 turn R1 (D181) — the actions are one bar under the title, as on the
 * admin's listing page: one row of buttons that wraps (each button full width on a
 * phone), the ad's main next step filled — Reopen on a closed ad, Renew on an
 * expired one, Mark as sold on a live one — the others outlined, Delete red and
 * last; the status card, the ad as buyers see it and its history follow. The
 * bar's container keeps its testid (`my-listing-actions`); it has no heading.
 *
 * Testids: the page `my-listing-page`; back `my-listing-back`; status
 * `my-listing-status`, its group `my-listing-group`, its state `my-listing-state`,
 * Reserved `my-listing-reserved`, "Price reduced" `my-listing-price-reduced`, the
 * dates `my-listing-first-posted`, `my-listing-renewed`, `my-listing-ends`,
 * `my-listing-sold`; actions `my-listing-actions`, each button
 * `my-listing-action-<reserve|unreserve|sell|close|reopen|renew>`, Continue on a
 * draft `my-listing-continue`, the done line `my-listing-notice` (D192: shown for a
 * few seconds, then faded — bundle 17 turn 3), the refusal
 * `my-listing-problem`, the words for no action `my-listing-no-action` (a removed
 * ad), the line on why an action is not there `my-listing-info` (in review; renew
 * switched off); the
 * confirm `my-listing-confirm` with `my-listing-confirm-cancel` and
 * `my-listing-confirm-yes`; the ad `my-listing-as-seen`; history
 * `my-listing-history`, each line `my-listing-history-line`; the refusal to read
 * `my-listing-not-found`, a failed read `my-listing-error`.
 *
 * Bundle 16 turn R2 (D172, D177, D182 4) — EDIT IN BOXES AND POST A SIMILAR AD.
 * Edit (`my-listing-edit`, outlined, first in the bar) is on a live, closed or
 * refused ad (`EDITABLE_STATUSES`); it opens the edit panel in the place of the ad
 * as buyers see it — the heading `my-listing-edit-heading` and the admin's edit
 * form in its seller form (`ListingEditForm variant="seller"`): the photos and the
 * video link first (the posting form's own photo tools — a photo is added, moved
 * or removed at once, as in the posting form), then the title and description,
 * the specifications and the price, and Save. Save sends the changed fields to
 * `edit_my_listing`: amounts and picked answers apply at once
 * (`myListings.editBox.done`); words go to review (`myListings.editBox.doneReview`);
 * a refusal lands under its field and nothing closes (F4). The list's row Edit
 * opens this page with the panel open (`?edit=1`). "Post a similar ad"
 * (`my-listing-copy`, before Delete) copies the ad into a new draft
 * (`copy_my_listing`) and opens it in the posting form.
 *
 * Bundle 16 turn E2b (D187) — the edit is complete and in the posting form's
 * order: Specifications → Photos → Title and description (with the writing
 * helper) → Price → Place → Contact → Save. The page hands the form the ad's
 * places, channels, text lines and pin (`readDraft`), its id and its first three
 * photo ids. Places, the pin and the channels apply at once; a changed directions
 * or street line goes to review with the words (edit_my_listing, turn E2a).
 *
 * Bundle 17 turn 2 (D194) — THE EDIT IS THE WIZARD. Edit opens the posting form
 * in its edit mode at the ad's own edit address (`/my-listings/<id>/edit`): the
 * Review first, every section with its Edit link but the Category, each step
 * saving on Next through `edit_my_listing`, Done coming back here. The panel of
 * turns R2 and E2b (`my-listing-edit-panel`, the stacked boxes) is gone, and the
 * page shows the ad as buyers see it in every state; `?edit=1` is no more.
 */

const adKey = (listingId: string) => authKey("my-listing", listingId);
const historyKey = (listingId: string) => authKey("my-listing-history", listingId);
const countsKey = (listingId: string) => authKey("my-listing-counts", listingId);
const contentKey = (listingId: string) => authKey("my-listing-content", listingId);

function BackLink() {
  const { t } = useI18n();
  return (
    <Link
      to="/my-listings"
      data-testid="my-listing-back"
      className="inline-flex min-h-11 items-center gap-1 text-sm text-muted-foreground underline underline-offset-4"
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      {t("nav.myListings")}
    </Link>
  );
}

function Mark({ testid, children }: { testid: string; children: ReactNode }) {
  return (
    <span
      data-testid={testid}
      className="inline-flex items-center rounded-full bg-gold px-2 py-0.5 text-xs font-semibold text-gold-foreground"
    >
      {children}
    </span>
  );
}

/**
 * P-1c turn (b) (D315) — the page's Guide: its parts in reading order (the
 * actions, the status card's state and dates, the problem line, the history),
 * its texts under `myListing.guide.*` in the guide layer; next: My listings.
 */
const GUIDE: BlockGuideSpec = { prefix: "myListing", next: { to: "/my-listings" } };
const GUIDE_PARTS: readonly GuidePart[] = [
  { key: "actions" },
  { key: "state" },
  { key: "dates" },
  { key: "problem" },
  { key: "history" },
];

export function MyListingPage({ listingId }: { listingId: string }) {
  const { t, tv, language } = useI18n();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [notice, setNoticeText] = useState<string | null>(null);
  /** D192 — each new line re-shows the notice, the same words included. */
  const [noticeNonce, setNoticeNonce] = useState(0);
  const setNotice = (text: string | null) => {
    setNoticeText(text);
    if (text !== null) setNoticeNonce((n) => n + 1);
  };
  const [postingHeld, setPostingHeld] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<"sell" | "delete" | null>(null);
  // Bundle 22 turn 4 — Renew passes through the publishing statement's confirmation (CertifyConfirm).
  const [renewing, setRenewing] = useState(false);
  // P-2 (b) — the Promote sheet, mounted on the first tap (its code arrives then).
  const [promoting, setPromoting] = useState(false);
  const navigate = useNavigate();

  const query = useQuery({
    queryKey: adKey(listingId),
    queryFn: () => readMyListing(listingId),
  });
  const ad: MyListing | null =
    query.data !== undefined && query.data !== "notYours" ? query.data : null;
  const row = ad?.listing ?? null;

  // INC-1278 — asked for a sold ad alone (no other ad's line names the days), and its failure is said.
  const soldDaysQuery = useQuery({
    queryKey: ["sold-visible-days"],
    queryFn: readSoldVisibleDays,
    staleTime: 600_000,
    enabled: row?.status === "sold",
  });
  const soldDays = soldDaysQuery.data ?? null;

  // The ad as buyers see it: its content (the owner's own read, as the posting form reads it), its category's
  // questions and answers, the seller's public line, and the unit words when its price has a unit.
  const content = useQuery({
    queryKey: contentKey(listingId),
    queryFn: () => readDraft(listingId),
    enabled: ad !== null,
  });
  // P-2 (c) c2a — the preview's level look: the level row's base look, from the store.
  const previewLook = useLevelLook(content.data?.draft.tier ?? null);
  const categoryId = row?.categoryId ?? null;
  const { tree } = useCategoryTree({ named: [categoryId] });
  const schema = useQuery({
    queryKey: ["my-listing-schema", categoryId],
    enabled: categoryId !== null,
    queryFn: async (): Promise<{
      definitions: AttrDef[];
      attributeOptions: Record<string, AttrOption[]>;
    }> => {
      const definitions = (await readPostingSchema(categoryId as string)).attributes;
      const entries = await Promise.all(
        definitions
          .filter((definition) => ["single_select", "multi_select"].includes(definition.attrType))
          .map(async (definition) => {
            // INC-1356 — a failed choices read fails the schema read: said, never an empty list.
            const read = await loadAttributeOptions(definition.attributeId);
            if (!read.ok) throw read.failure;
            return [definition.attrKey, read.options] as const;
          }),
      );
      return {
        definitions,
        attributeOptions: Object.fromEntries(entries),
      };
    },
  });
  const identity = useQuery({
    queryKey: authKey("seller-identity"),
    queryFn: readSellerIdentity,
    enabled: ad !== null,
  });
  const line = useQuery({
    queryKey: authKey("seller-line"),
    queryFn: readSellerLine,
    enabled: ad !== null,
  });
  const history = useQuery({
    queryKey: historyKey(listingId),
    queryFn: () => readHistory(listingId),
    enabled: ad !== null,
  });
  const counts = useQuery({
    queryKey: countsKey(listingId),
    queryFn: () => readListingCounts(listingId),
    enabled: ad !== null && row !== null && row.publishedFirstAt !== null,
  });
  const unitLabels = usePriceUnitLabels(row !== null && row.priceUnit !== null);

  const day = (iso: string | null) =>
    iso === null ? "" : dateFormatter("day", language).format(new Date(iso));
  const moment = (iso: string) => dateFormatter("dayTime", language).format(new Date(iso));

  const reload = async () => {
    await refreshAfterWrite(queryClient, { queryKey: adKey(listingId) });
    await refreshAfterWrite(queryClient, { queryKey: historyKey(listingId) });
    await refreshAfterWrite(queryClient, { queryKey: contentKey(listingId) });
    await refreshAfterWrite(queryClient, { queryKey: authKey("my-listings") });
  };

  const act = async (
    action: ListingAction,
    certification?: { certified: string[]; language: string },
  ) => {
    if (ad === null || busy) return;
    setBusy(true);
    setNotice(null);
    setProblem(null);
    setPostingHeld(false);
    try {
      const outcome = await runAction(ad, action, certification);
      if (!outcome.ok) {
        // Bundle 22 turn 4 — a legal refusal goes through certifyRefusal; the others as before.
        if (outcome.reason === undefined || !certifyRefusal(outcome.reason, navigate)) {
          setProblem(actionOutcomeText(outcome, t, language));
          setPostingHeld(outcome.key === "post.refusal.postingHeld");
        }
      } else if (action === "delete") {
        // Turn 3b (call F) — a deleted ad has no page: back to My listings, read again.
        await reload();
        void navigate({ to: "/my-listings" });
        return;
      } else setNotice(t(doneKey(action, ad.listing.soldWord)));
    } catch {
      setProblem(t("myListings.error.failed"));
    } finally {
      await reload();
      setBusy(false);
    }
  };

  /** P-2 (b) — the sheet set a level (c3: or a reach): its end in the sheet's words, the ad read again. */
  const promoted = async (until: string, doneKey: MessageKey) => {
    setProblem(null);
    setPostingHeld(false);
    setNotice(tv(doneKey, offered({ date: day(until) })));
    await reload();
  };

  /** D182 4 — Post a similar ad: a new draft with this ad's details, opened in the posting form. */
  const runCopy = async () => {
    if (busy) return;
    setBusy(true);
    setNotice(null);
    setProblem(null);
    setPostingHeld(false);
    try {
      const outcome = await copyMyListing(listingId);
      if (outcome.ok) {
        await refreshAfterWrite(queryClient, { queryKey: authKey("my-listings") });
        void navigate({ to: "/post/$listingId", params: { listingId: outcome.listingId } });
        return;
      }
      setProblem(actionOutcomeText(outcome, t, language));
      setPostingHeld(outcome.key === "post.refusal.postingHeld");
    } catch {
      setProblem(t("myListings.error.failed"));
    }
    setBusy(false);
  };

  if (query.isLoading) {
    return (
      <PageShell as="main" width="wide" data-testid="my-listing-page">
        <BackLink />
        <LoadingState label={t("common.loading")} className="mt-4 text-sm text-muted-foreground" />
      </PageShell>
    );
  }
  if (query.isError) {
    return (
      <PageShell as="main" width="wide" data-testid="my-listing-page">
        <BackLink />
        <FailureNotice
          error={query.error}
          testid="my-listing-error"
          className="mt-4"
          subject={t("myListings.ad.loadError")}
          onRetry={() => void query.refetch()}
        />
      </PageShell>
    );
  }
  if (ad === null || row === null) {
    return (
      <PageShell as="main" width="wide" data-testid="my-listing-page">
        <BackLink />
        <p data-testid="my-listing-not-found" className="mt-4 text-sm text-muted-foreground">
          {t("myListings.ad.notFound")}
        </p>
      </PageShell>
    );
  }

  const actions = actionsFor(ad);
  const primary = primaryAction(actions);
  // Turn R2 — Edit on a live, closed or refused ad; Post a similar ad on any but a draft, a removed or a refused one.
  const mayEdit = EDITABLE_STATUSES.has(row.status);
  const mayCopy = copyable(row.status);
  const mayPromote = promotable(row.status);
  const steps = actions.filter((action) => action !== "delete");
  const mayDelete = actions.includes("delete");
  const live = row.status === "active" || row.status === "reduced";
  // D180 — the marks, the picture's ribbon (the first mark) and what buyers see of the ad.
  const sold = row.status === "sold";
  const soldKey = ownValue(SOLD_RIBBON, row.soldWord);
  const reduced = row.priceWas !== null && !sold;
  const ribbonKey = ribbonOf({
    soldWord: sold ? row.soldWord : null,
    closed: row.status === "closed",
    reserved: row.reserved,
    priceReduced: reduced,
  })[0];
  /** L11c — the days a sold ad stays seen: the one value the line is chosen by and draws. */
  const shownDays = soldDays ?? SOLD_SHOWN_DAYS;
  const seen =
    soldDays === null && row.status === "sold" ? null : visibilityOf(row, Date.now(), shownDays);

  // Why an action is not there: an ad in review waits for its answer (call G); renewing may be switched off.
  const info =
    ad.group === "review"
      ? t("myListings.ad.waiting")
      : row.status === "expired" && !ad.renewAllowed
        ? t("myListings.renewOff")
        : null;

  const historyWhat = (entry: HistoryLine): string => {
    const word = (status: string | null) => {
      const key = status === null ? undefined : ownValue(STATUS_WORD, status);
      return key === undefined ? (status ?? "") : t(key);
    };
    if (entry.kind === "create") return t("admin.listings.history.created");
    if (entry.fields.includes("renewed_count")) return t("admin.listings.history.renewed");
    if (entry.reserved !== null)
      return t(entry.reserved ? "myListings.history.reserved" : "myListings.history.unreserved");
    if (entry.to !== null)
      return tv("admin.listings.history.status", { from: word(entry.from), to: word(entry.to) });
    return tv("admin.listings.history.edited", {
      fields: groupsOf(entry.fields)
        .map((group) => t(FIELD_WORD[group]))
        .join(", "),
    });
  };
  const historyWho = (entry: HistoryLine): string =>
    entry.by === "you"
      ? t("myListings.history.you")
      : entry.by === "staff"
        ? t("admin.listings.history.by.staff")
        : t("admin.listings.history.by.system");

  const draft = content.data ?? null;
  const lines = history.data === undefined ? undefined : sellerLines(history.data);
  return (
    <PageShell as="main" width="wide" data-testid="my-listing-page">
      <BackLink />
      <PageHeader
        className="mt-2"
        title={<span className="break-words">{row.title ?? t("myListings.untitled")}</span>}
        guide={
          <PageGuide
            spec={GUIDE}
            title={row.title ?? t("myListings.untitled")}
            parts={GUIDE_PARTS}
          />
        }
      />
      <div data-testid="my-listing-actions" className="mt-3 min-w-0 space-y-2">
        {typeof row.publicId === "string" && (row.status === "active" || row.status === "sold") ? (
          <Button asChild variant="outline" size="touch">
            <Link
              to="/l/$slug"
              params={{ slug: canonicalSegment(row.title ?? "", row.publicId) }}
              target="_blank"
              rel="noopener"
              data-testid="my-listing-open-public"
            >
              <Eye aria-hidden="true" />
              {t("myListings.ad.openPublic")}
            </Link>
          </Button>
        ) : null}
        {info !== null ? (
          <p data-testid="my-listing-info" className="text-sm text-muted-foreground">
            {info}
          </p>
        ) : null}
        {actions.length === 0 && !mayEdit && !mayCopy && !mayPromote && row.status !== "draft" ? (
          <p data-testid="my-listing-no-action" className="text-sm text-muted-foreground">
            {t("myListings.ad.none")}
          </p>
        ) : (
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            {/* D194 — Edit first: the posting form in its edit mode, on its Review. */}
            {mayEdit ? (
              <Button
                type="button"
                size="touch"
                variant="outline"
                data-testid="my-listing-edit"
                disabled={busy}
                onClick={() =>
                  void navigate({ to: "/my-listings/$listingId/edit", params: { listingId } })
                }
              >
                <Pencil aria-hidden="true" />
                {t("myListings.edit")}
              </Button>
            ) : null}
            {/* A draft's next step is the posting form. */}
            {row.status === "draft" ? (
              <Button asChild variant="default" size="touch">
                <Link
                  to="/post/$listingId"
                  params={{ listingId: row.id }}
                  data-testid="my-listing-continue"
                >
                  {t("myListings.continue")}
                </Link>
              </Button>
            ) : null}
            {steps.map((action) => (
              <Button
                key={action}
                type="button"
                size="touch"
                variant={action === primary ? "default" : "outline"}
                data-testid={`my-listing-action-${action}`}
                disabled={busy}
                onClick={() => {
                  if (action === "sell") setConfirming(action);
                  else if (action === "renew") setRenewing(true);
                  else void act(action);
                }}
              >
                {action === "renew"
                  ? renewLabel({ t, tv }, ad.renewDays ?? null)
                  : t(actionKey(action, row.soldWord))}
              </Button>
            ))}
            {/* P-2 (b) — the level sheet, the list's row menu's own (`promotable`). */}
            {mayPromote ? (
              <Button
                type="button"
                size="touch"
                variant="outline"
                data-testid="my-listing-promote"
                disabled={busy}
                onClick={() => setPromoting(true)}
              >
                <TrendingUp aria-hidden="true" />
                {t("myListings.action.promote")}
              </Button>
            ) : null}
            {/* D182 4 — a new draft with this ad's details; Delete stays last. */}
            {mayCopy ? (
              <Button
                type="button"
                size="touch"
                variant="outline"
                data-testid="my-listing-copy"
                disabled={busy}
                onClick={() => void runCopy()}
              >
                <Copy aria-hidden="true" />
                {t("myListings.action.copy")}
              </Button>
            ) : null}
            {mayDelete ? (
              <Button
                type="button"
                size="touch"
                variant="destructiveOutline"
                data-testid="my-listing-action-delete"
                disabled={busy}
                onClick={() => setConfirming("delete")}
              >
                {t(actionKey("delete", row.soldWord))}
              </Button>
            ) : null}
          </div>
        )}
        {/* D192 (bundle 17 turn 3) — the done line shows for a few seconds and fades. */}
        <FadingNotice testid="my-listing-notice" nonce={noticeNonce} text={notice} />
        {problem !== null ? (
          <p role="alert" data-testid="my-listing-problem" className="text-sm text-destructive">
            {problem}
            <PostingHeldLink held={postingHeld} testid="my-listing-open-account" />
          </p>
        ) : null}
      </div>
      <div className="mt-4 min-w-0 space-y-4">
        <PageCard testid="my-listing-status" className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span data-testid="my-listing-group" className="text-sm font-semibold text-foreground">
              {t(GROUP_LABEL[ad.group])}
            </span>
            {sold ? (
              <Mark testid="my-listing-sold-mark">{t(SOLD_RIBBON[row.soldWord])}</Mark>
            ) : null}
            {row.status === "closed" ? (
              <Mark testid="my-listing-closed-mark">{t("feed.ribbon.closed")}</Mark>
            ) : null}
            {row.reserved ? (
              <Mark testid="my-listing-reserved">{t("myListings.reserved")}</Mark>
            ) : null}
            {reduced ? (
              <Mark testid="my-listing-price-reduced">{t("myListings.priceReduced")}</Mark>
            ) : null}
          </div>
          <p data-testid="my-listing-state" className="text-sm text-muted-foreground">
            {stateLine(row, { t, tv }, day)}
          </p>
          <ResultPanel listingId={listingId} />
          {row.status === "paused" ? (
            <p data-testid="my-listing-paused-help" className="text-sm text-muted-foreground">
              {t("myListings.pausedHelp")}
            </p>
          ) : null}
          {seen !== null ? (
            <p
              data-testid="my-listing-visibility"
              data-visible={seen}
              className="flex items-start gap-1.5 text-sm font-medium text-foreground"
            >
              {seen === "hidden" ? (
                <EyeOff className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <Eye className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>
                {seen === "seen"
                  ? t("myListings.ad.seen")
                  : seen === "soldSeen"
                    ? tv("myListings.ad.soldSeenDays", {
                        word: t(SOLD_RIBBON[row.soldWord]),
                        count: shownDays,
                      })
                    : t("myListings.ad.hidden")}
              </span>
            </p>
          ) : soldDaysQuery.isError ? (
            <FailureNotice
              error={soldDaysQuery.error}
              testid="my-listing-sold-days-error"
              subject={t("myListings.ad.soldDaysError")}
              size="line"
              onRetry={() => void soldDaysQuery.refetch()}
            />
          ) : null}
          <ul className="space-y-0.5 text-sm text-muted-foreground">
            {row.publishedFirstAt !== null ? (
              <li data-testid="my-listing-first-posted">
                {tv("myListings.ad.firstPosted", { date: day(row.publishedFirstAt) })}
              </li>
            ) : null}
            {row.renewedAt !== null ? (
              <li data-testid="my-listing-renewed">
                {tv("myListings.ad.renewed", { date: day(row.renewedAt) })}
              </li>
            ) : null}
            {live && row.expiresAt !== null ? (
              <li data-testid="my-listing-ends">
                {tv("myListings.ad.ends", { date: day(row.expiresAt) })}
              </li>
            ) : null}
            {row.soldAt !== null ? (
              <li data-testid="my-listing-sold">
                {tv(SOLD_ON[row.soldWord], offered({ date: day(row.soldAt) }))}
              </li>
            ) : null}
          </ul>
        </PageCard>

        <PageCard testid="my-listing-as-seen" className="min-w-0 space-y-3">
          <h2 className="text-sm font-semibold text-foreground">{t("post.preview.title")}</h2>
          {identity.error ? (
            <FailureNotice
              error={identity.error}
              testid="my-listing-identity-error"
              subject={t("myListings.ad.loadError")}
              onRetry={() => void identity.refetch()}
            />
          ) : line.error ? (
            <FailureNotice
              error={line.error}
              testid="my-listing-seller-line-error"
              subject={t("post.review.sellerLineError")}
              size="line"
              onRetry={() => void line.refetch()}
            />
          ) : null}
          {draft === null ? (
            content.isError ? (
              <FailureNotice
                error={content.error}
                testid="my-listing-content-error"
                subject={t("myListings.ad.loadError")}
                onRetry={() => void content.refetch()}
              />
            ) : content.isSuccess ? (
              // readDraft answers null for an ad that is not the caller's: a refusal, never a wait.
              <FailureNotice
                reading={goneReading()}
                testid="my-listing-draft-gone"
                subject={t("myListings.ad.loadError")}
              />
            ) : (
              <LoadingState label={t("common.loading")} className="text-sm text-muted-foreground" />
            )
          ) : (
            <ListingDetail
              actor="owner"
              soldBadge={sold && soldKey !== undefined ? t(soldKey) : null}
              tier={draft.draft.tier}
              look={previewLook}
              counts={
                row.publishedFirstAt === null
                  ? undefined
                  : counts.isError
                    ? null
                    : counts.data === undefined
                      ? undefined
                      : {
                          views: counts.data.views,
                          shares: counts.data.shares,
                          contacts: counts.data.contacts,
                          saves: counts.data.saves,
                        }
              }
              title={draft.draft.title ?? ""}
              description={draft.draft.description ?? ""}
              priceMode={draft.draft.priceMode ?? "contact"}
              priceAmount={draft.draft.priceAmount}
              priceCurrency={draft.draft.priceCurrency}
              pricePeriod={draft.draft.pricePeriod}
              priceBp={draft.draft.priceBp}
              priceNegotiable={draft.draft.priceNegotiable}
              basisLabel={storedUnitNoun(row.priceUnit, row.priceUnitText, unitLabels, language)}
              attributes={draft.draft.attributes}
              definitions={schema.data?.definitions ?? []}
              attributeOptions={schema.data?.attributeOptions ?? {}}
              photos={draft.photos}
              illustrationUrl={
                categoryId === null ? null : nearestCategoryPicture(tree, categoryId)
              }
              photosSoon={draft.draft.photosSoon}
              ribbon={ribbonKey === undefined ? null : t(ribbonKey)}
              coverage={draft.coverage}
              country={ad.countryCode}
              contactPref={draft.draft.contactPref}
              sellerAlias={identity.data?.alias ?? null}
              sellerBusinessName={
                identity.data?.sellerType === "business"
                  ? (identity.data.businessName ?? null)
                  : null
              }
              sellerPreviousAlias={line.data?.previousAlias ?? null}
              sellerMemberSince={line.data?.memberSince ?? null}
              sellerUnderReview={line.data?.underReview === true}
              pin={draft.draft.pin}
              pinZoom={draft.draft.pinZoom}
              directions={draft.draft.directions}
              streetAddress={draft.draft.streetAddress}
              share={
                row.publicId !== null && shareable(row) ? (
                  <ShareAd
                    publicId={row.publicId}
                    canonicalPath={listingPath(row.title ?? "", row.publicId)}
                    title={row.title ?? ""}
                    priceText={sharePriceText(
                      {
                        mode: draft.draft.priceMode ?? "contact",
                        amount: draft.draft.priceAmount,
                        currency: draft.draft.priceCurrency,
                        period: draft.draft.pricePeriod,
                        bp: draft.draft.priceBp,
                        unit: storedUnitNoun(
                          row.priceUnit,
                          row.priceUnitText,
                          unitLabels,
                          language,
                        ),
                      },
                      { t, tv },
                      language,
                    )}
                  />
                ) : undefined
              }
            />
          )}
          {schema.error ? (
            <FailureNotice
              error={schema.error}
              testid="my-listing-schema-error"
              size="line"
              onRetry={() => void schema.refetch()}
            />
          ) : null}
        </PageCard>

        <PageCard testid="my-listing-history" className="min-w-0 space-y-3">
          <h2 className="text-sm font-semibold text-foreground">
            {t("admin.listings.detail.history")}
          </h2>
          {lines === undefined ? (
            history.isError ? (
              <FailureNotice
                error={history.error}
                testid="my-listing-history-error"
                subject={t("myListings.ad.loadError")}
                onRetry={() => void history.refetch()}
              />
            ) : (
              <LoadingState label={t("common.loading")} className="text-sm text-muted-foreground" />
            )
          ) : lines.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("myListings.history.empty")}</p>
          ) : (
            <ol className="min-w-0 space-y-3">
              {lines.map((entry, index) => {
                const reason =
                  entry.reason === null ? undefined : ownValue(REASON_WORD, entry.reason);
                return (
                  <li
                    key={`${entry.at}-${index}`}
                    data-testid="my-listing-history-line"
                    className="min-w-0 space-y-0.5 border-b border-border pb-2 text-sm last:border-b-0"
                  >
                    <p className="text-xs text-muted-foreground">
                      {moment(entry.at)} · {historyWho(entry)}
                    </p>
                    <p className="break-words text-foreground">{historyWhat(entry)}</p>
                    {reason !== undefined ? (
                      <p className="text-muted-foreground">
                        {tv("admin.listings.history.reason", { reason: t(reason) })}
                      </p>
                    ) : null}
                    {entry.note !== null ? (
                      <p className="break-words text-muted-foreground">
                        {tv("admin.listings.history.note", { note: entry.note })}
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          )}
        </PageCard>
      </div>

      <AlertDialog
        open={confirming !== null}
        onOpenChange={(open) => {
          if (!open) setConfirming(null);
        }}
      >
        {confirming !== null ? (
          <AlertDialogContent bands size="narrow" data-testid="my-listing-confirm">
            <PanelHeader
              tone={confirming === "delete" ? "danger" : "confirm"}
              icon={confirming === "delete" ? <Trash2 /> : <CircleHelp />}
            >
              <AlertDialogTitle>{t(confirmKeys(confirming, row.soldWord).title)}</AlertDialogTitle>
              <AlertDialogDescription>
                {t(confirmKeys(confirming, row.soldWord).body)}
              </AlertDialogDescription>
            </PanelHeader>
            <PanelBody>
              <PanelSubject title={row.title ?? t("myListings.untitled")} />
            </PanelBody>
            <PanelFooter>
              <AlertDialogCancel data-testid="my-listing-confirm-cancel">
                {t("common.cancel")}
              </AlertDialogCancel>
              <AlertDialogAction
                tone={confirming === "delete" ? "destructive" : "default"}
                data-testid="my-listing-confirm-yes"
                onClick={() => {
                  const action = confirming;
                  setConfirming(null);
                  if (ASKS_FIRST.has(action)) void act(action);
                }}
              >
                {t(confirmKeys(confirming, row.soldWord).yes)}
              </AlertDialogAction>
            </PanelFooter>
          </AlertDialogContent>
        ) : null}
      </AlertDialog>
      {renewing ? (
        <CertifyConfirm
          listingId={listingId}
          subjectTitle={row.title ?? t("myListings.untitled")}
          title={renewLabel({ t, tv }, ad.renewDays ?? null)}
          yes={renewLabel({ t, tv }, ad.renewDays ?? null)}
          onCancel={() => setRenewing(false)}
          onConfirm={(certification) => {
            setRenewing(false);
            void act("renew", certification);
          }}
        />
      ) : null}
      {promoting ? (
        <Suspense fallback={null}>
          <LazyPromoteSheet
            listingId={listingId}
            subjectTitle={row.title ?? t("myListings.untitled")}
            open
            onOpenChange={setPromoting}
            onDone={(until, doneKey) => void promoted(until, doneKey)}
          />
        </Suspense>
      ) : null}
    </PageShell>
  );
}

export default MyListingPage;
