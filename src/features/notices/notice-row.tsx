import { Link } from "@tanstack/react-router";

import { RowMark } from "@/components/shell/row-mark";
import { useI18n } from "@/i18n";
import { formatDate } from "@/lib/format";

import type { MemberNotice } from "./notices-service";
import { NOTICE_LABELS, noticeLine } from "./notice-words";

const ROW_LINK =
  "mt-1 inline-flex min-h-11 max-w-full items-center text-sm font-medium text-primary underline-offset-4 hover:underline";

/**
 * Stage 2 — one member notice: our sentence, the ad's title as its link, the date, the unseen mark.
 * lovable-lx2 part 1 — a row with no ad's title may lead somewhere by the place's own words
 * (`place`): the questions to answer, the ad a published answer stands under.
 */
export function NoticeRow({ notice }: { notice: MemberNotice }) {
  const { t, language } = useI18n();
  const line = noticeLine(notice);
  return (
    <li
      data-testid="notice-row"
      data-seen={notice.seen ? "true" : "false"}
      className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 py-3"
    >
      <div className="min-w-0">
        <p className="text-sm">{t(line.key)}</p>
        {notice.listing !== null && line.link !== undefined ? (
          <Link {...line.link} data-testid="notice-row-ad" className={ROW_LINK}>
            <span className="truncate">{notice.listing.title}</span>
          </Link>
        ) : line.place !== undefined ? (
          <Link
            {...(line.place.to === "/l/$slug"
              ? { to: line.place.to, params: line.place.params }
              : { to: line.place.to, search: line.place.search })}
            data-testid="notice-row-place"
            className={ROW_LINK}
          >
            <span className="truncate">{t(line.place.label)}</span>
          </Link>
        ) : null}
        <p className="text-xs text-muted-foreground">
          {formatDate("day", notice.created_at, language)}
        </p>
      </div>
      {notice.seen ? null : (
        <span data-testid="notice-row-unseen" className="relative mt-1.5 h-2 w-2 shrink-0">
          <RowMark alert />
          <span className="sr-only">{t(NOTICE_LABELS.unseen)}</span>
        </span>
      )}
    </li>
  );
}

export default NoticeRow;
