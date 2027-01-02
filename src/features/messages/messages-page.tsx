import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { Section } from "@/components/layout/section";
import { FailureNotice } from "@/components/shell/failure-notice";
import { useBandEdge } from "@/components/shell/use-band-edge";
import { Button } from "@/components/ui/button";
import { UNSEEN_NOTICES_KEY } from "@/features/notices/notice-keys";
import { useNoticePages } from "@/features/notices/use-notice-pages";
import { useI18n, type MessageKey } from "@/i18n";
import { refreshAfterWrite } from "@/lib/refresh-after-write";
import { cn } from "@/lib/utils";

import type { Shop } from "@/features/shops/shops-service";
import type { SellerMessagesSearch } from "@/lib/shop-search";
import { refusalCode } from "@/lib/refusal";

import { ConversationList } from "./conversation-list";
import type { MessagesPath } from "./conversation-row";
import { ConversationView } from "./conversation-view";
import { MESSAGES_KEY, conversationsKey } from "./message-keys";
import {
  readConversations,
  readShopConversations,
  type ConversationRole,
} from "./messages-service";

type PanelWords = Readonly<{
  path: MessagesPath;
  testid: string;
  empty: MessageKey;
  /** The empty inbox's one next step, in its panel's own words. */
  step: Readonly<{ to: "/" | "/my-listings"; label: MessageKey }>;
}>;

const PANELS: Readonly<Record<ConversationRole, PanelWords>> = {
  buyer: {
    path: "/account/messages",
    testid: "account-messages-page",
    empty: "messages.empty.account",
    step: { to: "/", label: "nav.allListings" },
  },
  seller: {
    path: "/my-listings/messages",
    testid: "seller-messages-page",
    empty: "messages.empty.selling",
    step: { to: "/my-listings", label: "nav.myListings" },
  },
};

/** Each inbox's reader, stable across renders: Show more depends on it. */
const READERS = {
  buyer: {
    kept: (before: string | null) => readConversations("buyer", false, before),
    archived: (before: string | null) => readConversations("buyer", true, before),
  },
  seller: {
    kept: (before: string | null) => readConversations("seller", false, before),
    archived: (before: string | null) => readConversations("seller", true, before),
  },
} as const;

/**
 * LX1 part 1 (INC-1689) — ONE PANEL'S MESSAGES PAGE, for Account (as the buyer) and Seller Centre
 * (as the seller): the inbox and, when the address names one (`?c=`), its conversation. On a phone
 * the conversation takes the list's place, with "All messages" back to the page without `c`; from
 * 768 px the two sit side by side, and without `c` the conversation's place asks to choose one.
 * Archived is a filter of the list; the inbox reads again when the window gets the focus back.
 *
 * LX1 part 2 (INC-1693) — the panels' numbers count unread messages: the one unseen read is asked
 * again once for each answer of the inbox's own read, which every seen mark and every change asks
 * for; a re-render asks nothing.
 */
export function MessagesPage({
  role,
  conversation,
  guide,
  views,
  shop,
  search,
  onShopMissing,
}: {
  role: ConversationRole;
  /** The conversation the address names, or null. */
  conversation: string | null;
  guide: ReactNode;
  /** The page's views, under its title (the Seller Centre's Messages and Questions). */
  views?: ReactNode;
  shop?: Shop;
  search?: SellerMessagesSearch;
  onShopMissing?: () => void;
}) {
  const { t } = useI18n();
  const panel = PANELS[role];
  const [archived, setArchived] = useState(false);
  const shopId = shop?.id,
    who = search?.who;
  const reader = useCallback(
    (before: string | null) =>
      shopId === undefined
        ? READERS[role][archived ? "archived" : "kept"](before)
        : readShopConversations(shopId, who, before),
    [shopId, who, role, archived],
  );
  const list = useNoticePages(
    shopId === undefined
      ? conversationsKey(role, archived)
      : [...MESSAGES_KEY, "shop", shopId, who ?? "all"],
    reader,
  );
  const checkedMembership = useRef<unknown>(undefined);
  useEffect(() => {
    if (list.error === undefined) checkedMembership.current = undefined;
    if (
      shopId !== undefined &&
      checkedMembership.current !== list.error &&
      ["shopNotFound", "permissionDenied"].includes(refusalCode(list.error) ?? "")
    ) {
      checkedMembership.current = list.error;
      onShopMissing?.();
    }
  }, [shopId, list.error, onShopMissing]);
  const client = useQueryClient();
  const onChanged = useCallback(() => {
    void refreshAfterWrite(client, { queryKey: MESSAGES_KEY });
  }, [client]);
  const { answeredAt } = list;
  useEffect(() => {
    if (answeredAt > 0) void refreshAfterWrite(client, { queryKey: UNSEEN_NOTICES_KEY });
  }, [answeredAt, client]);
  const head =
    conversation === null
      ? null
      : (list.items.find((row) => row.conversation === conversation) ?? null);
  const open = conversation !== null;
  const columns = useRef<HTMLDivElement | null>(null);
  useBandEdge(columns, "--talk-top");
  return (
    <PageShell as="main" width="wide" data-testid={panel.testid}>
      <PageHeader title={t("nav.messages")} guide={guide} />
      {views}
      <div
        ref={columns}
        className="mt-4 md:grid md:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] md:items-start md:gap-6"
      >
        <Section
          testid="messages-inbox"
          aria-label={t("nav.messages")}
          // INC-1825 — beside a long talk the list stays in view and scrolls by itself.
          className={cn(
            "min-w-0 md:sticky md:top-[calc(var(--talk-top,8.5rem)+1rem)] md:max-h-[calc(100dvh-var(--talk-top,8.5rem)-var(--view-as-bar)-2rem)] md:overflow-y-auto",
            open && "hidden md:block",
          )}
        >
          {shop === undefined ? (
            <Button
              type="button"
              variant={archived ? "default" : "outline"}
              size="touch"
              aria-pressed={archived}
              data-testid="messages-archived"
              className="mb-3"
              onClick={() => setArchived((now) => !now)}
            >
              {t("messages.filter.archived")}
            </Button>
          ) : null}
          {list.error !== undefined ? (
            <FailureNotice
              error={list.error}
              onRetry={list.onRetry}
              testid="conversation-list-failed"
            />
          ) : (
            <ConversationList
              items={list.items}
              next={list.next}
              loading={list.loading}
              onRetry={list.onRetry}
              onMore={list.onMore}
              moreLoading={list.moreLoading}
              moreError={list.moreError}
              to={panel.path}
              current={conversation}
              search={search}
              empty={
                archived ? (
                  <p className="text-sm text-muted-foreground">{t("messages.empty.archived")}</p>
                ) : (
                  <div className="space-y-2 text-sm">
                    <p className="text-muted-foreground">{t(panel.empty)}</p>
                    <Link
                      to={panel.step.to}
                      data-testid="messages-empty-step"
                      className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4"
                    >
                      {t(panel.step.label)}
                    </Link>
                  </div>
                )
              }
            />
          )}
        </Section>
        <Section
          testid="messages-conversation"
          className={cn("min-w-0", !open && "hidden md:block")}
        >
          {conversation === null ? (
            <p data-testid="messages-pick" className="text-sm text-muted-foreground">
              {t("messages.pick")}
            </p>
          ) : (
            <>
              <Link
                to={panel.path}
                search={search === undefined ? {} : { ...search, c: undefined }}
                data-testid="messages-back"
                className="mb-2 inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4 md:hidden"
              >
                {t("messages.back")}
              </Link>
              <ConversationView
                key={conversation}
                conversation={conversation}
                head={head}
                listPath={panel.path}
                role={role}
                onChanged={onChanged}
                shop={shop}
                search={search}
                onShopMissing={onShopMissing}
              />
            </>
          )}
        </Section>
      </div>
    </PageShell>
  );
}

export default MessagesPage;
