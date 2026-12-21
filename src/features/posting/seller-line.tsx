import { replySpeedKey } from "@/features/messages/reply-speed";
import { useI18n } from "@/i18n";
import { fill } from "./refusal-text";
import { dateFormatter } from "@/lib/format";

/**
 * Bundle 3 step 20 — THE SELLER LINE, drawn in one place.
 *
 * Who is selling: a business by its business name (with the public name under
 * it), a person by the public name. For 365 days after a change it adds
 * "previously <old name>"; it always adds "Member since <month year>". The facts
 * come from `my_seller_line()` (`readSellerLine`); this component only draws.
 * Used by the review summary and the buyer's-eye preview. LX1 part 3: under "Member since",
 * the seller's usual reply time in its band (reply-speed.ts), only where the ad page gives one.
 */
export interface SellerLineProps {
  alias: string | null;
  businessName: string | null;
  previousAlias: string | null;
  /** ISO timestamp from the door; null while unknown. */
  memberSince: string | null;
  /** Test id prefix, so each surface keeps its own markers. */
  testId: string;
  /** The seller's usual reply time in minutes, from the public read; absent or null draws no line. */
  replyMinutes?: number | null;
}

export function SellerLine({
  alias,
  businessName,
  previousAlias,
  memberSince,
  testId,
  replyMinutes = null,
}: SellerLineProps) {
  const { t, tv, language } = useI18n();
  const business = businessName !== null && businessName !== "" ? businessName : null;
  const shownAlias = alias !== null && alias !== "" ? alias : null;
  const since = memberSince === null ? null : new Date(memberSince);
  const sinceText =
    since === null || Number.isNaN(since.getTime())
      ? null
      : dateFormatter("monthYear", language).format(since);
  const replyKey = replySpeedKey(replyMinutes);
  return (
    <>
      {/* N1b-2c (INC-977, SPA-8) — a name missing from the data (held, or never given)
          draws the neutral label, never "Not given" or an empty line. */}
      <p className="text-sm font-medium text-foreground" data-testid={`${testId}-name`}>
        {business ?? shownAlias ?? t("post.seller.neutral")}
      </p>
      {business !== null && alias !== null && alias !== "" && (
        <p className="text-xs text-muted-foreground" data-testid={`${testId}-alias`}>
          {alias}
        </p>
      )}
      {previousAlias !== null && previousAlias !== "" && (
        <p className="text-xs text-muted-foreground" data-testid={`${testId}-previous`}>
          {tv("post.seller.previously", { name: previousAlias })}
        </p>
      )}
      {sinceText !== null && (
        <p className="text-xs text-muted-foreground" data-testid={`${testId}-since`}>
          {tv("post.seller.memberSince", { date: sinceText })}
        </p>
      )}
      {replyKey !== null && (
        <p className="text-xs text-muted-foreground" data-testid={`${testId}-reply`}>
          {t(replyKey)}
        </p>
      )}
    </>
  );
}
