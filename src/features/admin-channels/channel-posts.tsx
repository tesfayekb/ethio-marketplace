import { Link } from "@tanstack/react-router";
import { useCallback } from "react";

import { DataTable, type DataTableColumn } from "@/components/shell/data-table";
import { Button } from "@/components/ui/button";
import { CutText } from "@/components/ui/cut-text";
import { LoadingState } from "@/components/ui/loading-state";
import { useInboxPages } from "@/features/admin-inbox/use-inbox-pages";
import { useI18n } from "@/i18n";
import { formatDate } from "@/lib/format";
import { ownValue } from "@/lib/own-key";

import { CHECK_WORDS, POST_STATE_WORDS } from "./channel-words";
import { channelPostsKey, fetchChannelPosts, type ChannelPost } from "./channels-service";

/**
 * lovable-lx6 (item 6) — ONE CHANNEL'S POSTS, opened in place (`?channel=`): the ad's link (none
 * once the ad is gone), what became of the post, why it failed, and when. One page of the door at
 * a time (`before`, `before_id`), newest first. A state or a failure this build has no word for is
 * said as it came. A channel that is gone is the read's own refusal, said with the way back.
 */
export function ChannelPosts({
  channel,
  name,
  onBack,
}: {
  channel: string;
  /** The channel's public name when the list holds it. */
  name: string | null;
  onBack: () => void;
}) {
  const { t, language } = useI18n();
  const read = useCallback((mark: string | null) => fetchChannelPosts(channel, mark), [channel]);
  const list = useInboxPages(channelPostsKey(channel), read);
  const word = (code: string, words: Readonly<Record<string, Parameters<typeof t>[0]>>) => {
    const key = ownValue(words, code);
    return key === undefined ? code : t(key);
  };
  const columns: DataTableColumn<ChannelPost>[] = [
    {
      key: "ad",
      header: t("admin.channels.posts.col.ad"),
      priority: "primary",
      size: "text",
      card: "title",
      cell: (row) =>
        row.listing === null ? (
          t("admin.inbox.none")
        ) : (
          <Link
            to="/l/$slug"
            params={{ slug: row.listing }}
            data-testid={`channel-post-ad-${row.id}`}
            className="inline-flex min-h-11 max-w-full items-center text-primary underline"
          >
            <CutText text={row.listing} />
          </Link>
        ),
    },
    {
      key: "state",
      header: t("admin.channels.posts.col.state"),
      priority: "primary",
      size: "short",
      cell: (row) => (
        <span data-testid={`channel-post-state-${row.id}`}>
          {word(row.state, POST_STATE_WORDS)}
        </span>
      ),
    },
    {
      key: "failure",
      header: t("admin.channels.posts.col.failure"),
      priority: "secondary",
      size: "text",
      cell: (row) =>
        row.failure === null ? (
          t("admin.inbox.none")
        ) : (
          <CutText text={word(row.failure, CHECK_WORDS)} />
        ),
    },
    {
      key: "at",
      header: t("admin.channels.posts.col.at"),
      priority: "primary",
      size: "date",
      cell: (row) => (
        <span className="tabular-nums">{formatDate("dayTime", row.at, language)}</span>
      ),
    },
  ];
  return (
    <div data-testid="channel-posts" className="min-w-0 space-y-4">
      <Button
        type="button"
        variant="ghost"
        className="min-h-11 px-2"
        data-testid="channel-posts-back"
        onClick={onBack}
      >
        {t("admin.channels.back")}
      </Button>
      {name === null ? null : (
        <h2 data-testid="channel-posts-name" className="min-w-0 break-words text-lg font-semibold">
          {name}
        </h2>
      )}
      <DataTable<ChannelPost>
        caption={t("admin.channels.posts")}
        columns={columns}
        guide={{ prefix: "admin.channels.posts", next: { section: "siteChannels" } }}
        serverPage={list.serverPage}
        keyset={list.keyset}
        rowKey={(row) => row.id}
        rowTestId={(row) => `channel-post-row-${row.id}`}
        cardUntil="lg"
        loading={list.loading}
        loadingState={<LoadingState testid="channel-posts-loading" label={t("common.loading")} />}
        error={list.error}
        errorState={t("admin.channels.posts.read")}
        retry={list.onRetry}
        emptyState={
          <p data-testid="channel-posts-empty" className="text-sm text-muted-foreground">
            {t("admin.channels.posts.empty")}
          </p>
        }
      />
    </div>
  );
}

export default ChannelPosts;
