import { Link } from "@tanstack/react-router";

import { BAND_SEGMENT_CURRENT } from "@/components/shell/band-row";
import { TableActions } from "@/components/shell/table-actions";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useMayCall } from "@/features/permissions/use-may-call";
import { VIEW_LINK_ACTIVE } from "@/components/shell/menu-current";
import { useI18n, type MessageKey } from "@/i18n";
import type { DecisionView, DecisionsSearch } from "@/lib/inbox-search";
import { cn } from "@/lib/utils";

import { DecisionsMessages } from "./decisions-messages";
import { DecisionsPeople } from "./decisions-people";
import { InboxFrame } from "./inbox-frame";

type Props = { search: DecisionsSearch; onSearch: (next: DecisionsSearch) => void };
type View = "people" | DecisionView;

const VIEW_WORDS = {
  people: "admin.inbox.decisions.view.people",
  messages: "admin.inbox.decisions.view.messages",
  ads: "admin.inbox.decisions.view.ads",
} as const satisfies Record<View, MessageKey>;

/**
 * lovable-lx2 part 2a (DEC-725) — AI DECISIONS: what the AI decided by itself, in three views kept
 * in the address. People (the page's own door), Messages (drawn only for a person its door
 * admits), and Ads, which leads to the two pages that exist and has no list of its own.
 */
export function DecisionsPage(props: Props) {
  const { t } = useI18n();
  const permissions = useMayCall();
  const mayRead = !permissions.loading && permissions.mayCall({ door: "admin_account_decisions" });
  return (
    <div data-testid="admin-section-inboxDecisions" className="min-w-0 space-y-4">
      <InboxFrame
        section="inboxDecisions"
        tab="decisions"
        mayRead={mayRead}
        permissionsError={permissions.error}
        header={
          <TableActions
            testid="inboxDecisions-header"
            title={t("admin.section.inboxDecisions.title")}
          />
        }
      >
        {(guard) => <DecisionsBody {...props} guard={guard} />}
      </InboxFrame>
    </div>
  );
}

function DecisionsBody({ search, onSearch, guard }: Props & { guard: GuardFn }) {
  const { t } = useI18n();
  const { mayCall } = useMayCall();
  const mayMessages = mayCall({ door: "admin_message_decisions" });
  const views: View[] = ["people", ...(mayMessages ? (["messages"] as const) : []), "ads"];
  // A view the address names and the reader may not see is People.
  const view: View = views.find((one) => one === search.view) ?? "people";
  return (
    <>
      <nav aria-label={t("admin.inbox.decisions.views")} data-testid="inbox-decisions-views">
        <ul className="flex min-w-0 flex-nowrap gap-2 overflow-x-auto pb-1">
          {views.map((one) => (
            <li key={one} className="shrink-0">
              <Link
                to="/admin/inbox/decisions"
                search={one === "people" ? {} : { view: one }}
                activeOptions={VIEW_LINK_ACTIVE}
                data-testid={`inbox-decisions-view-${one}`}
                aria-current={view === one ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center whitespace-nowrap rounded-md px-3 text-sm font-medium",
                  view === one
                    ? BAND_SEGMENT_CURRENT
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                {t(VIEW_WORDS[one])}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {view === "people" ? (
        <DecisionsPeople search={search} onSearch={onSearch} guard={guard} />
      ) : view === "messages" ? (
        <DecisionsMessages search={search} onSearch={onSearch} guard={guard} />
      ) : (
        <AdsLinks />
      )}
    </>
  );
}

/** Ads: the two pages that exist, each a link with its one line; drawn for a person its door admits. */
function AdsLinks() {
  const { t } = useI18n();
  const { mayCall } = useMayCall();
  const links = [
    {
      id: "log",
      to: "/admin/safety/log",
      may: mayCall({ door: "admin_screening_log" }),
      title: "admin.section.safetyLog.title",
      body: "admin.section.safetyLog.body",
    },
    {
      id: "readings",
      to: "/admin/safety/readings",
      may: mayCall({ door: "admin_screening_readings" }),
      title: "admin.section.safetyReadings.title",
      body: "admin.section.safetyReadings.body",
    },
  ] as const;
  return (
    <ul data-testid="inbox-decisions-ads" className="min-w-0 space-y-3">
      {links
        .filter((link) => link.may)
        .map((link) => (
          <li key={link.id} className="min-w-0">
            <Link
              to={link.to}
              data-testid={`inbox-decisions-ads-${link.id}`}
              className="inline-flex min-h-11 items-center font-medium text-primary underline"
            >
              {t(link.title)}
            </Link>
            <p className="min-w-0 break-words text-sm text-muted-foreground">{t(link.body)}</p>
          </li>
        ))}
    </ul>
  );
}

export default DecisionsPage;
