import { noteFailure } from "@/components/shell/failure-reason";
import { LoadingState } from "@/components/ui/loading-state";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { refreshAfterWrite } from "@/lib/refresh-after-write";
import { PageCard } from "@/components/shell/page-card";
import { Button } from "@/components/ui/button";
import { Picture } from "@/components/ui/picture";
import { ListingPhotos } from "@/features/admin-listings/listing-photos";
import { stepUpAbortKey, type GuardFn } from "@/features/auth/mfa/use-step-up";
import { photoUrl } from "@/features/posting/photo-links";
import { usePhotoLinks } from "@/features/posting/use-photo-links";
import { SectionNotice } from "@/components/ui/section-notice";
import { useSectionNotice } from "@/components/ui/section-notice-state";
import { useI18n, type MessageKey } from "@/i18n";

import {
  photoChangeErrorKey,
  reviewPhotoChange,
  usePhotoChanges,
  type PhotoChange,
  type PhotoChangeKind,
} from "./use-photo-changes";
import { ADMIN_SCREENING_KEY } from "./use-screening";
import { dateFormatter } from "@/lib/format";
import { FailureNotice } from "@/components/shell/failure-notice";

const KIND_LABEL: Record<PhotoChangeKind, MessageKey> = {
  added: "admin.screening.changes.added",
  edited: "admin.screening.changes.edited",
  removed: "admin.screening.changes.removed",
};

/**
 * Bundle 13 turn 10 — D154 B5: THE PHOTO CHANGES ON LIVE ADS.
 *
 * Every photo a seller adds, edits or removes while the ad is live is already
 * screened (an addition or an edit at upload; nothing waits for staff). Staff
 * see each change here with its warnings, oldest first: the photo (none for a
 * removal), what happened and when, and the ad (its page in Admin › Listings).
 * "Mark reviewed" (listings:review) takes the change off the list through the
 * door, which audits it; "Show photos" opens the ad's photos with their marks.
 * D169 (bundle 14 turn 1): Remove is in Edit on the ad's own page, which the ad's
 * title links to — no photo is removed from Screening.
 */
export function PhotoChanges({
  mayRead,
  mayMark,
  guard,
}: {
  /** INC-1310 — the read door `admin_photo_changes` may be called. */
  mayRead: boolean;
  /** INC-1310 — Mark reviewed's own door `admin_review_photo_change` may be called. */
  mayMark: boolean;
  guard: GuardFn;
}) {
  // INC-995 — this section's outcomes are shown beside its own table (INC-570).
  const { notice, say: onNotice } = useSectionNotice();
  const { t, language } = useI18n();
  const queryClient = useQueryClient();
  const changes = usePhotoChanges(mayRead);
  const rows = changes.data ?? [];
  const links = usePhotoLinks(
    rows.filter((row) => row.kind !== "removed").map((row) => ({ id: row.photoId })),
  );
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  if (!mayRead) return null;

  const when = (iso: string) => dateFormatter("dayTimeNumeric", language).format(new Date(iso));

  const review = async (row: PhotoChange) => {
    setBusy(row.id);
    try {
      // DEC-401: the review asks the reviewer's second factor, as the other review doors do.
      await guard(() => reviewPhotoChange(row.id));
    } catch (error) {
      const abort = stepUpAbortKey(error);
      // A cancelled second factor changes nothing and says nothing.
      if (abort !== null) {
        noteFailure("[screening] review of a photo change failed", error);
        onNotice(abort ?? photoChangeErrorKey(error), "error");
      }
    } finally {
      setBusy(null);
      await refreshAfterWrite(queryClient, { queryKey: ADMIN_SCREENING_KEY });
    }
  };

  return (
    <PageCard testid="admin-photo-changes" className="min-w-0 space-y-3">
      <SectionNotice notice={notice} testid="admin-photo-changes-notice" />
      <div className="space-y-1">
        <h2 className="text-sm font-semibold text-foreground">
          {t("admin.screening.changes.title")}
          {rows.length > 0 ? (
            <span
              className="ms-2 tabular-nums text-muted-foreground"
              data-testid="admin-photo-changes-count"
            >
              {rows.length}
            </span>
          ) : null}
        </h2>
        <p className="text-xs text-muted-foreground">{t("admin.screening.changes.hint")}</p>
      </div>

      {changes.isLoading ? <LoadingState label={t("common.loading")} className="text-sm" /> : null}
      {changes.error ? (
        <FailureNotice
          error={changes.error}
          testid="admin-photo-changes-error"
          onRetry={() => void changes.refetch()}
        />
      ) : null}
      {!changes.isLoading && !changes.error && rows.length === 0 ? (
        <p className="text-sm text-muted-foreground" data-testid="admin-photo-changes-empty">
          {t("admin.screening.changes.empty")}
        </p>
      ) : null}

      <ul className="min-w-0 divide-y divide-border">
        {rows.map((row) => {
          const link =
            row.kind === "removed" ? null : photoUrl({ id: row.photoId }, ["thumb", "card"], links);
          const opened = open === row.id;
          return (
            <li
              key={row.id}
              data-testid="admin-photo-change"
              data-change-id={row.id}
              data-listing-id={row.listing?.id ?? ""}
              data-kind={row.kind}
              className="min-w-0 space-y-2 py-3"
            >
              <div className="flex min-w-0 flex-wrap items-start gap-3">
                <div className="h-12 w-16 shrink-0 overflow-hidden rounded-md bg-muted">
                  {link !== null ? (
                    <Picture
                      src={link}
                      fit="cover"
                      width={64}
                      height={48}
                      loading="lazy"
                      className="h-full w-full"
                    />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="text-sm text-foreground">
                    <span className="font-medium" data-testid="admin-photo-change-kind">
                      {t(KIND_LABEL[row.kind])}
                    </span>
                    <span className="text-muted-foreground"> · {when(row.createdAt)}</span>
                  </p>
                  {row.listing !== null ? (
                    <Link
                      to="/admin/listings/$listingId"
                      params={{ listingId: row.listing.id }}
                      className="block min-w-0 break-words text-sm text-foreground underline-offset-4 hover:underline"
                      data-testid="admin-photo-change-ad"
                    >
                      {row.listing.title}
                    </Link>
                  ) : null}
                  {row.codes.includes("not_relevant") ? (
                    <p className="text-xs text-foreground" data-testid="admin-photo-change-warning">
                      {t("admin.listings.photos.notRelevant")}
                    </p>
                  ) : null}
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  {row.listing !== null ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="touch"
                      aria-expanded={opened}
                      data-testid="admin-photo-change-photos"
                      onClick={() => setOpen(opened ? null : row.id)}
                    >
                      {t("admin.screening.changes.photos")}
                    </Button>
                  ) : null}
                  {mayMark ? (
                    <Button
                      type="button"
                      size="touch"
                      disabled={busy !== null}
                      data-testid="admin-photo-change-review"
                      onClick={() => void review(row)}
                    >
                      {t("admin.screening.changes.review")}
                    </Button>
                  ) : null}
                </div>
              </div>
              {/* D169 — the ad's photos are shown here; a photo is removed in Edit on the
                  ad's own page (the title above links to it). */}
              {opened && row.listing !== null ? (
                <ListingPhotos
                  listingId={row.listing.id}
                  mayRemove={false}
                  mayAllow
                  guard={guard}
                  onRemoved={(key) => onNotice(key, "ok")}
                  testid="admin-photo-change-ad-photos"
                />
              ) : null}
            </li>
          );
        })}
      </ul>
    </PageCard>
  );
}

export default PhotoChanges;
