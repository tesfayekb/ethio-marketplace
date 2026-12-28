import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import { FailureNotice } from "@/components/shell/failure-notice";
import { HelpLink } from "@/components/shell/help-link";
import { LoadingState } from "@/components/ui/loading-state";
import { isEditBox } from "@/features/posting/edit-box-search";
import { GENERAL_REASON, sellerWords } from "@/features/screening/seller-words";
import type { MessageKey } from "@/i18n";
import { useI18n } from "@/i18n";

import { AppealBox } from "./appeal-box";
import { listingResultKey, readListingResult, type ResultCode } from "./listing-result";

/**
 * Stage 2 part C (DEC-440, DEC-454) — THE SCREENING RESULT on the seller's own ad page: one
 * read of `my_listing_result`. Held: a person reviews the ad, with no code. Refused or reduced:
 * each reason as our sentence with its fix line, who decided, and Fix it where the reason's box
 * is one the edit form has. No decision (or pass): nothing beyond the state line.
 *
 * Stage 2 refusal fixes (lane LPRICE; DEC-642 (4), (5)): a refusal whose every reason is one the seller
 * can fix (kind `fixable`) is headed "needs a fix", never "was not published"; a refusal that carries no
 * code still names a reason, the general sentence, so the list under the headline is never empty.
 */
export function ResultPanel({ listingId }: { listingId: string }) {
  const { t } = useI18n();
  const query = useQuery({
    queryKey: listingResultKey(listingId),
    queryFn: () => readListingResult(listingId),
  });
  if (query.isPending)
    return (
      <LoadingState
        label={t("common.loading")}
        testid="my-listing-result-loading"
        className="text-sm text-muted-foreground"
      />
    );
  if (query.isError)
    return (
      <FailureNotice
        error={query.error}
        testid="my-listing-result-error"
        subject={t("myListings.ad.loadError")}
        onRetry={() => void query.refetch()}
      />
    );
  const result = query.data;
  if (result.decision === "hold")
    return (
      <p data-testid="my-listing-result-held" className="text-sm text-foreground">
        {t("myListings.result.held")}
      </p>
    );
  if (result.decision !== "refuse" && result.decision !== "reduce") return null;
  return (
    <div
      data-testid="my-listing-result"
      data-decision={result.decision}
      className="min-w-0 space-y-2"
    >
      <p data-testid="my-listing-result-headline" className="text-sm font-medium text-foreground">
        {t(headlineKey(result.decision, result.codes))}
      </p>
      <ul className="space-y-3">
        {result.codes.length === 0 ? (
          <li data-testid="my-listing-reason" className="min-w-0 space-y-1">
            <p className="text-sm text-foreground">{t(GENERAL_REASON)}</p>
          </li>
        ) : (
          result.codes.map((code, index) => (
            <Reason key={`${code.code}-${index}`} code={code} listingId={listingId} />
          ))
        )}
      </ul>
      <p data-testid="my-listing-result-by" className="text-xs text-muted-foreground">
        {t(result.by === "person" ? "myListings.result.byPerson" : "myListings.result.byAutomatic")}
      </p>
      <Link
        to="/why-refused"
        data-testid="my-listing-result-why-refused"
        className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
      >
        {t("myListings.result.whyRefused")}
      </Link>
      {result.decision === "refuse" ? (
        <HelpLink place="adRefused" testid="my-listing-result-help" className="px-0">
          {t("help.place.adRefused")}
        </HelpLink>
      ) : null}
      {result.decision === "refuse" ? <AppealBox listingId={listingId} result={result} /> : null}
    </div>
  );
}

/** The headline over the reasons: reduced, refused, or "needs a fix" when every reason is one the seller can fix. */
function headlineKey(decision: "refuse" | "reduce", codes: readonly ResultCode[]): MessageKey {
  if (decision === "reduce") return "myListings.result.reduced";
  return codes.length > 0 && codes.every((code) => code.kind === "fixable")
    ? "myListings.result.needsFix"
    : "myListings.result.refused";
}

function Reason({ code, listingId }: { code: ResultCode; listingId: string }) {
  const { t } = useI18n();
  // A severe code is never named to the seller (DEC-454); a code with no words gets the general sentence.
  const words = code.kind === "severe" ? null : sellerWords(code.code);
  const box = code.box;
  return (
    <li data-testid="my-listing-reason" data-code={code.code} className="min-w-0 space-y-1">
      <p className="text-sm text-foreground">{t(words?.reason ?? GENERAL_REASON)}</p>
      {words !== null ? <p className="text-sm text-muted-foreground">{t(words.fix)}</p> : null}
      {isEditBox(box) ? (
        <Link
          to="/my-listings/$listingId/edit"
          params={{ listingId }}
          search={{ box }}
          data-testid="my-listing-fix-it"
          className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          {t("myListings.result.fixIt")}
        </Link>
      ) : null}
    </li>
  );
}
