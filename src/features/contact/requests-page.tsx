import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { Section } from "@/components/layout/section";
import { PageGuide, type BlockGuideSpec, type GuidePart } from "@/components/shell/page-guide";
import { useNoticePages } from "@/features/notices/use-notice-pages";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

import { NewRequestLink } from "./new-request-link";
import { REQUEST_LIST_KEY, readMyCases } from "./contact-service";
import { RequestList } from "./request-list";
import { RequestView } from "./request-view";

/** The page's Guide: a row and its mark, a request and its letters, writing again; texts under `accountRequests.guide.*`. */
const GUIDE: BlockGuideSpec = { prefix: "accountRequests", next: { to: "/help" } };
const GUIDE_PARTS: readonly GuidePart[] = [{ key: "row" }, { key: "request" }, { key: "write" }];

/**
 * lovable-lx2 part 2b; lovable-lx8 (DEC-747) — MY REQUESTS, under its own name, a page of Help
 * (Home › Help › My requests): "New request" at the top at every width, which opens Help, then
 * the person's own requests to the staff,
 * newest letter first, and the one the address names (`?r=`), as Messages opens `?c=`. On a phone
 * the request takes the list's place, with "All requests" back to the page without `r`; from
 * 768 px the two sit side by side, and without `r` the request's place asks to choose one.
 */
export function RequestsPage({ request }: { request: string | null }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const list = useNoticePages(REQUEST_LIST_KEY, readMyCases);
  // The request a letter to an old, closed one opened: said on that request alone.
  const [opened, setOpened] = useState<string | null>(null);
  const open = request !== null;
  return (
    <PageShell as="main" width="wide" data-testid="account-requests-page">
      <PageHeader
        title={t("nav.requests")}
        guide={
          <>
            <NewRequestLink />
            <PageGuide spec={GUIDE} title={t("nav.requests")} parts={GUIDE_PARTS} />
          </>
        }
      />
      <div className="mt-4 md:grid md:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] md:items-start md:gap-6">
        <Section
          testid="requests-list"
          aria-label={t("nav.requests")}
          className={cn("min-w-0", open && "hidden md:block")}
        >
          <RequestList
            items={list.items}
            next={list.next}
            loading={list.loading}
            error={list.error}
            onRetry={list.onRetry}
            onMore={list.onMore}
            moreLoading={list.moreLoading}
            current={request}
          />
        </Section>
        <Section testid="requests-one" className={cn("min-w-0", !open && "hidden md:block")}>
          {request === null ? (
            list.read && list.items.length === 0 ? null : (
              <p data-testid="requests-pick" className="text-sm text-muted-foreground">
                {t("requests.pick")}
              </p>
            )
          ) : (
            <>
              <Link
                to="/account/requests"
                data-testid="requests-back"
                className="mb-2 inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4 md:hidden"
              >
                {t("requests.back")}
              </Link>
              <RequestView
                key={request}
                id={request}
                opened={opened === request}
                onOpened={(next) => {
                  setOpened(next);
                  void navigate({ to: "/account/requests", search: { r: next } });
                }}
              />
            </>
          )}
        </Section>
      </div>
    </PageShell>
  );
}

export default RequestsPage;
