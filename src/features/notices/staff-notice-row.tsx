import { Link } from "@tanstack/react-router";

import { RowMark } from "@/components/shell/row-mark";
import { useI18n } from "@/i18n";
import { formatDate } from "@/lib/format";

import type { StaffNotice } from "./notices-service";
import { NOTICE_LABELS, noticeLine } from "./notice-words";

/** Stage 2 — one staff screening notice: the sentence as its link, the action's word, the date. */
export function StaffNoticeRow({ notice }: { notice: StaffNotice }) {
  const { t, language } = useI18n();
  const line = noticeLine(notice);
  const sentence = <span className="min-w-0">{t(line.key)}</span>;
  return (
    <li
      data-testid="staff-notice-row"
      data-seen={notice.seen ? "true" : "false"}
      className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 py-3"
    >
      <div className="min-w-0">
        {line.link === undefined ? (
          <p className="text-sm">{sentence}</p>
        ) : (
          <Link
            {...line.link}
            data-testid="staff-notice-row-open"
            className="inline-flex min-h-11 max-w-full items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            {sentence}
          </Link>
        )}
        {line.second === undefined ? null : (
          <p className="text-sm text-muted-foreground">{t(line.second)}</p>
        )}
        <p className="text-xs text-muted-foreground">
          {formatDate("dayTime", notice.created_at, language)}
        </p>
      </div>
      {notice.seen ? null : (
        <span data-testid="staff-notice-row-unseen" className="relative mt-1.5 h-2 w-2 shrink-0">
          <RowMark alert />
          <span className="sr-only">{t(NOTICE_LABELS.unseen)}</span>
        </span>
      )}
    </li>
  );
}

export default StaffNoticeRow;
