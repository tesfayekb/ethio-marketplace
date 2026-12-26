import { TriangleAlert } from "lucide-react";
import { noteFailure } from "@/components/shell/failure-reason";
import { PanelHeader, PanelBody, PanelFooter } from "@/components/ui/dialog-parts-facade";
import { pageHead } from "@/lib/page-head";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { ScreeningRejectDialog } from "@/features/admin-screening/screening-reject-dialog";
import {
  decideListing,
  decisionRefusalKey,
  type RejectWhy,
} from "@/features/admin-screening/use-screening";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import { StepUpGate } from "@/features/auth/mfa/step-up-gate";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { ReasonNote } from "@/features/admin-listings/reason-note";
import { useAdminListing } from "@/features/admin-listings/use-admin-listing";
import { ReviewStateLine, type ReviewState } from "@/features/admin-screening/review-state-line";
import { EditWizard } from "@/features/posting/wizard";
import { useI18n, type MessageKey } from "@/i18n";
import { useMayCall } from "@/features/permissions/use-may-call";

/**
 * Bundle 17 turn 2 (D194) — `/admin/listings/<id>/edit`: the staff's Edit is the
 * same wizard in edit mode (the operator: "same review page as the first and
 * gateway"), `actor: "admin"`. The Review opens with the reason box (DEC-173,
 * asked once for the sitting, sent with every step's save) above the sections;
 * the answers, the price and the words have their Edit links — the Category,
 * the Photos, the Place and the Contact do not (the staff door takes none of
 * them; a photo's removal stays on the listing page and in Screening's preview).
 * Every save goes through `admin_edit_listing` under the step-up gate, as the
 * console's Edit did.
 *
 * `?from=screening` remembers where the reviewer came from: Done returns to the
 * queue with the ad's preview re-opened (`/admin/screening?open=<id>`), so
 * Approve and Reject are at hand again (D188); otherwise to the listing's page.
 * The /admin layout owns the permission gate and the shell; the door decides
 * whether this account may edit (listings:enforce), never the address.
 *
 * Bundle 17 turn 3 (D188: "after the edit we can approve or reject") — from
 * Screening, for listings:review, the Review carries Approve and Reject beside
 * Done. Each asks first (the queue's own words), decides through
 * `admin_review_listing` under the step-up gate (one ad), and returns to the queue
 * with the outcome line (`/admin/screening?decided=active|rejected`). A cancelled
 * second factor leaves the Review as it was; a refusal is said under the actions.
 */
export const Route = createFileRoute("/admin/listings_/$listingId_/edit")({
  head: () => ({
    meta: [
      ...pageHead(
        "head.admin.pattern.title",
        "head.admin.pattern.description",
        "head.admin.editListing.title",
        null,
        "Edit listing — ethio.com Admin",
        "Edit listing in the ethio.com staff panel.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): { from?: "screening" } =>
    search.from === "screening" ? { from: "screening" } : {},
  staticData: { acts: [{ door: "admin_edit_listing" }] },
  component: AdminListingEditRoute,
});

type Next = "active" | "rejected";

function AdminListingEditRoute() {
  const { listingId } = Route.useParams();
  const { from } = Route.useSearch();
  const { t } = useI18n();
  const { mayCall } = useMayCall();
  const navigate = useNavigate();
  // INC-1292 — the shell's crumb reads the page's cache only (cursor bundle 6, decision 7); the wizard's
  // own read of the ad fills that key (EditWizard → adminListingKey), so the page reads it once.
  const mayReview = from === "screening" && mayCall({ door: "admin_review_listing" });
  // B3 — the ad's state from the entry the wizard's own read fills (no second read): the decision
  // only for an ad in review; held and refused point to Exceptions; any other state is the
  // queue's "no longer in review". Nothing is drawn until the entry holds the ad.
  const status = useAdminListing(listingId, { cacheOnly: true }).data?.listing.status;
  const inReview = status === "screening";
  const line: ReviewState | null =
    !mayReview || status === undefined || inReview
      ? null
      : status === "held"
        ? "held"
        : status === "rejected"
          ? "refused"
          : "gone";
  const [asking, setAsking] = useState<Next | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<MessageKey | null>(null);
  const done = () =>
    void (from === "screening"
      ? navigate({ to: "/admin/screening", search: { open: listingId } })
      : navigate({ to: "/admin/listings/$listingId", params: { listingId } }));
  const decide = async (guard: GuardFn, why: RejectWhy | null = null) => {
    if (asking === null) return;
    const next = asking;
    setBusy(true);
    setProblem(null);
    try {
      await guard(() => decideListing(listingId, next, why));
    } catch (error) {
      setBusy(false);
      setAsking(null);
      const abort = stepUpAbortKey(error);
      // Cancelled: nothing ran, nothing said. No factor: the hint. Else the door's refusal.
      if (abort === null) return;
      noteFailure("[screening] decision failed", error);
      setProblem(abort ?? decisionRefusalKey(error));
      return;
    }
    setBusy(false);
    setAsking(null);
    void navigate({ to: "/admin/screening", search: { decided: next } });
  };
  return (
    <StepUpGate>
      {(guard) => (
        <>
          <EditWizard
            listingId={listingId}
            actor="admin"
            guard={guard}
            onDone={done}
            onDecide={mayReview && inReview ? (next) => setAsking(next) : null}
            reasonNote={ReasonNote}
          />
          {line !== null ? (
            <div className="mx-auto max-w-3xl px-3 md:px-6">
              <ReviewStateLine state={line} testid="post-edit-review-state" />
            </div>
          ) : null}
          {problem !== null ? (
            <p
              role="alert"
              data-testid="post-edit-decide-problem"
              className="mx-auto max-w-3xl px-3 text-sm text-destructive md:px-6"
            >
              {t(problem)}
            </p>
          ) : null}
          <AlertDialog
            open={asking === "active"}
            onOpenChange={(open) => {
              if (!open && !busy) setAsking(null);
            }}
          >
            <AlertDialogContent data-testid="post-edit-confirm" bands size="narrow">
              <PanelHeader tone="confirm" icon={<TriangleAlert />}>
                <AlertDialogTitle>{t("admin.screening.confirm.titleApprove")}</AlertDialogTitle>
                <AlertDialogDescription>
                  {t("admin.screening.confirm.descriptionApprove")}
                </AlertDialogDescription>
              </PanelHeader>
              <PanelBody>{null}</PanelBody>
              <PanelFooter>
                <AlertDialogCancel disabled={busy}>{t("common.cancel")}</AlertDialogCancel>
                <Button
                  type="button"
                  className="min-h-11"
                  data-testid="post-edit-confirm-go"
                  disabled={busy}
                  onClick={() => void decide(guard)}
                >
                  {t("admin.screening.approve")}
                </Button>
              </PanelFooter>
            </AlertDialogContent>
          </AlertDialog>
          {/* DEC-469 — a Reject asks for the reason and a note first, as Screening's own does. */}
          <ScreeningRejectDialog
            testid="post-edit-confirm"
            open={asking === "rejected"}
            count={1}
            busy={busy}
            refusal={null}
            onCancel={() => setAsking(null)}
            onConfirm={(reason, note) => void decide(guard, { reason, note })}
          />
        </>
      )}
    </StepUpGate>
  );
}
