import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useState } from "react";

import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import {
  DataTable,
  DataTablePagination,
  type DataTableColumn,
} from "@/components/shell/data-table";
import { FailureNotice } from "@/components/shell/failure-notice";
import { noteFailure } from "@/components/shell/failure-reason";
import { useOpenMarkets } from "@/components/shell/location-data";
import { RowActions } from "@/components/shell/row-actions";
import { TableActionButton, TableActions } from "@/components/shell/table-actions";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { useKeptPage } from "@/components/shell/use-kept-page";
import { ActionMessage } from "@/components/ui/action-message";
import { CutText } from "@/components/ui/cut-text";
import { Input } from "@/components/ui/input";
import { LoadingState } from "@/components/ui/loading-state";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import { SafetyTabs } from "@/features/admin-safety/safety-tabs";
import { StepUpGate } from "@/features/auth/mfa/step-up-gate";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n, type MessageKey } from "@/i18n";
import { useLanguageName } from "@/i18n/language-name";
import type { ChannelsSearch } from "@/lib/channels-search";
import { formatDate, formatNumber } from "@/lib/format";
import { ownValue } from "@/lib/own-key";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { BotConnection } from "./bot-connection";
import { ChannelEditor } from "./channel-editor";
import { ChannelPosts } from "./channel-posts";
import { CHANNEL_REFUSALS, channelRefusal } from "./channel-refusals";
import { CHECK_STANDS_MS, CHECK_WORDS } from "./channel-words";
import {
  CHANNEL_LIST_KEY,
  checkSiteChannel,
  fetchSiteChannels,
  setSiteChannel,
  type SiteChannel,
  type SiteChannelInput,
} from "./channels-service";
import { PlaceName } from "./place-name";
import { useChannelNames } from "./use-channel-names";

/** The columns that always show: the row's name and whether it is on. */
const LOCKED = ["name", "on"];
/** Left out until turned on in Columns, so that the others keep their room. */
const OFF_AT_FIRST = ["place", "language", "marked", "removed"];

/** The last seven days' four counts, each a column of its own. */
const COUNTS = [
  ["posted", "admin.channels.col.posted"],
  ["marked", "admin.channels.col.marked"],
  ["removed", "admin.channels.col.removed"],
  ["failed", "admin.channels.col.failed"],
] as const satisfies readonly (readonly ["posted" | "marked" | "removed" | "failed", MessageKey])[];

/** One of the last seven days' counts, in the reader's digits. */
function Count({ id, name, value }: { id: string; name: string; value: number }) {
  const { language } = useI18n();
  return (
    <span className="tabular-nums" data-testid={`channel-${name}-${id}`}>
      {formatNumber(value, language)}
    </span>
  );
}

type Props = {
  search: ChannelsSearch;
  /** Opens a channel's posts in place, or (null) returns to the list. */
  onOpen: (channel: string | null) => void;
};

/** What the editor is opened for: a channel as it stands, or (null) a new one. */
type Ask = Readonly<{ channel: SiteChannel | null }>;

/**
 * lovable-lx6 (item 6) — OUR CHANNELS (`/admin/channels`, section `siteChannels`): the site's own
 * channels, where ads are posted. `services:view` opens the page (the /admin layout owns the
 * gate); Add, Change, Check and the switch show to a caller who may call their door, and each
 * door checks the permission and the second sign-in again (F3). A channel's posts open in place
 * by the address (`?channel=`). Above the list stands the bot's connection (bot-connection.tsx).
 */
export function ChannelsPage(props: Props) {
  const { t } = useI18n();
  const { mayCall, loading, error } = useMayCall();
  const mayRead = !loading && mayCall({ door: "admin_site_channels" });
  const maySet = mayRead && mayCall({ door: "admin_site_channel_set" });
  const [ask, setAsk] = useState<Ask | null>(null);
  return (
    <StepUpGate>
      {(guard) => (
        <div data-testid="admin-section-siteChannels" className="min-w-0 space-y-4">
          <TableActions testid="siteChannels-header" title={t("admin.section.siteChannels.title")}>
            {maySet && props.search.channel === undefined ? (
              <TableActionButton
                data-testid="channels-new"
                icon={<Plus />}
                label={t("admin.channels.new")}
                variant="default"
                onClick={() => setAsk({ channel: null })}
              />
            ) : null}
          </TableActions>
          <SafetyTabs active="channels" />
          {error === null || error === undefined ? null : (
            <FailureNotice error={error} testid="siteChannels-permissions-error" size="line" />
          )}
          {mayRead ? <ChannelsBody {...props} guard={guard} ask={ask} setAsk={setAsk} /> : null}
        </div>
      )}
    </StepUpGate>
  );
}

function ChannelsBody({
  search,
  onOpen,
  guard,
  ask,
  setAsk,
}: Props & { guard: GuardFn; ask: Ask | null; setAsk: (next: Ask | null) => void }) {
  const { t, language, publicLanguages } = useI18n();
  const languageName = useLanguageName();
  const client = useQueryClient();
  const { mayCall } = useMayCall();
  const maySet = mayCall({ door: "admin_site_channel_set" });
  const mayCheck = mayCall({ route: "/api/admin/site-channels/check", method: "POST" });
  const mayPosts = mayCall({ door: "admin_site_channel_posts" });
  const { marketName, categoryName } = useChannelNames();
  const { markets } = useOpenMarkets();
  const query = useQuery({ queryKey: CHANNEL_LIST_KEY, queryFn: fetchSiteChannels, retry: false });
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const { page, setPage, pageSize, setPageSize, pageSizeOptions } = useKeptPage("channels");
  const [hidden, toggleColumn] = useHiddenColumns("channels", OFF_AT_FIRST);
  const channels = query.data ?? [];

  if (search.channel !== undefined) {
    const opened = channels.find((one) => one.id === search.channel);
    return (
      <ChannelPosts
        key={search.channel}
        channel={search.channel}
        // The list names the channel when it holds it; the posts' own read says if it is gone.
        name={opened?.name ?? null}
        onBack={() => onOpen(null)}
      />
    );
  }

  const sought = typed.trim().toLocaleLowerCase(language);
  const rows =
    sought === ""
      ? channels
      : channels.filter((row) => row.name.toLocaleLowerCase(language).includes(sought));

  /** A failure's code in words: what the bot may not do, or the code as it came. */
  const failureWords = (code: string) => {
    const key = ownValue(CHECK_WORDS, code);
    return key === undefined ? code : t(key);
  };

  /** Runs one act; a refusal stands in the open editor or above the table's end. */
  const run = async (act: () => Promise<string | null>, close: () => void) => {
    setBusy(true);
    setProblem(null);
    setNotice(null);
    try {
      const said = await guard(act);
      await refreshAfterWrite(client, { queryKey: CHANNEL_LIST_KEY });
      close();
      if (said !== null && said !== undefined) setNotice(said);
    } catch (error) {
      const abort = stepUpAbortKey(error);
      if (abort === undefined) noteFailure("[channels] act failed", error);
      if (abort === null) return;
      if (abort !== undefined) setProblem(t(abort));
      else {
        const refusal = channelRefusal(error, CHANNEL_REFUSALS, t, language);
        setProblem(refusal.words);
        if (refusal.code === "channelNotFound" || refusal.code === "nothingChanged")
          await refreshAfterWrite(client, { queryKey: CHANNEL_LIST_KEY });
      }
    } finally {
      setBusy(false);
    }
  };
  const save = (input: SiteChannelInput, close: () => void) =>
    void run(async () => {
      await setSiteChannel(input);
      return t("admin.channels.saved");
    }, close);
  const check = (row: SiteChannel) =>
    void run(
      async () => {
        const answer = await checkSiteChannel(row.id);
        if (answer.checked) return t("admin.channels.checked");
        // The bot may not write there yet: the channel is off, and the reason is said.
        setProblem(failureWords(answer.code));
        return null;
      },
      () => undefined,
    );
  const input = (row: SiteChannel, on: boolean): SiteChannelInput => ({
    id: row.id,
    name: row.name,
    country: row.country,
    category: row.category,
    place: row.place,
    language: row.language,
    on,
  });
  /** A good check of this name stands for a day: inside it the channel may be switched on. */
  const checkedLately = (row: SiteChannel) =>
    row.checkedAt !== null && Date.now() - Date.parse(row.checkedAt) < CHECK_STANDS_MS;

  const columns: DataTableColumn<SiteChannel>[] = [
    {
      key: "name",
      header: t("admin.channels.col.name"),
      priority: "primary",
      size: "name",
      card: "title",
      cell: (row) => <CutText text={row.name} />,
    },
    {
      key: "market",
      header: t("admin.channels.col.market"),
      priority: "primary",
      size: "name",
      cell: (row) => marketName(row.country),
    },
    {
      key: "category",
      header: t("admin.channels.col.category"),
      priority: "secondary",
      size: "name",
      cell: (row) => <CutText text={categoryName(row.category)} />,
    },
    {
      key: "place",
      header: t("admin.channels.col.place"),
      priority: "secondary",
      size: "name",
      cell: (row) => <PlaceName country={row.country} place={row.place} />,
    },
    {
      key: "language",
      header: t("admin.channels.col.language"),
      priority: "detail",
      size: "short",
      cell: (row) => languageName(row.language),
    },
    {
      key: "on",
      header: t("admin.channels.col.on"),
      priority: "primary",
      size: "short",
      cell: (row) => (
        <span data-testid={`channel-state-${row.id}`}>
          {t(row.on ? "admin.inbox.answers.isOn" : "admin.inbox.answers.isOff")}
        </span>
      ),
    },
    {
      key: "checked",
      header: t("admin.channels.col.checked"),
      priority: "secondary",
      size: "date",
      cell: (row) =>
        row.checkedAt === null ? (
          t("admin.inbox.none")
        ) : (
          <span className="tabular-nums">{formatDate("dayTime", row.checkedAt, language)}</span>
        ),
    },
    {
      key: "posted",
      header: t("admin.channels.col.posted"),
      priority: "detail",
      size: "short",
      cell: (row) => <Count id={row.id} name="posted" value={row.posted} />,
    },
    {
      key: "marked",
      header: t("admin.channels.col.marked"),
      priority: "detail",
      size: "short",
      cell: (row) => <Count id={row.id} name="marked" value={row.marked} />,
    },
    {
      key: "removed",
      header: t("admin.channels.col.removed"),
      priority: "detail",
      size: "short",
      cell: (row) => <Count id={row.id} name="removed" value={row.removed} />,
    },
    {
      key: "failed",
      header: t("admin.channels.col.failed"),
      priority: "detail",
      size: "short",
      cell: (row) => <Count id={row.id} name="failed" value={row.failed} />,
    },
    {
      key: "failure",
      header: t("admin.channels.col.failure"),
      priority: "detail",
      size: "text",
      cell: (row) =>
        row.lastFailure === null ? (
          t("admin.inbox.none")
        ) : (
          <CutText text={failureWords(row.lastFailure)} />
        ),
    },
  ];

  return (
    <>
      <BotConnection guard={guard} />
      <ActionMessage testid="channels-notice" tone="done" text={notice} />
      <p data-testid="channels-seven-days" className="text-xs text-muted-foreground">
        {t("admin.channels.sevenDays")}: {COUNTS.map(([, label]) => t(label)).join(" · ")}
      </p>
      <DataTable<SiteChannel>
        caption={t("admin.section.siteChannels.title")}
        columns={visibleColumns(columns, hidden, LOCKED)}
        guide={{ prefix: "admin.channels", next: { section: "inboxHolds" } }}
        rows={rows}
        page={page}
        pageSize={pageSize}
        pagination={
          <DataTablePagination
            testid="channels-pagination"
            offset={page * pageSize}
            pageSize={pageSize}
            total={rows.length}
            onPrevious={() => setPage((value) => Math.max(0, value - 1))}
            onNext={() => setPage((value) => value + 1)}
            onPage={setPage}
            pageSizeOptions={pageSizeOptions}
            onPageSize={setPageSize}
          />
        }
        rowKey={(row) => row.id}
        rowTestId={(row) => `channel-row-${row.id}`}
        cardUntil="lg"
        loading={query.isPending}
        loadingState={<LoadingState testid="channels-loading" label={t("common.loading")} />}
        error={query.error}
        errorState={t("admin.channels.read")}
        retry={() => void query.refetch()}
        emptyState={
          <p data-testid="channels-empty" className="text-sm text-muted-foreground">
            {t(sought === "" ? "admin.channels.empty" : "admin.channels.noneFound")}
          </p>
        }
        toolbar={
          <TableToolbar
            testid="channels-toolbar"
            search={
              <Input
                data-testid="channels-find"
                aria-label={t("admin.channels.find")}
                placeholder={t("admin.channels.find")}
                value={typed}
                onChange={(event) => {
                  setTyped(event.target.value);
                  setPage(0);
                }}
              />
            }
            columns={
              <ColumnsButton
                testid="channels-columns"
                columns={columns.map((column) => ({
                  key: column.key,
                  label: String(column.header),
                  locked: LOCKED.includes(column.key),
                }))}
                hidden={hidden}
                onToggle={toggleColumn}
              />
            }
          />
        }
        actionsWidth="w-44"
        // Each act is gated by its own door or route; a person with none meets no menu.
        rowActions={(row) => (
          <RowActions
            testid={`channel-actions-${row.id}`}
            name={row.name}
            edit={
              maySet
                ? {
                    label: t("admin.channels.change"),
                    onSelect: () => {
                      setProblem(null);
                      setAsk({ channel: row });
                    },
                  }
                : undefined
            }
            more={[
              ...(mayPosts
                ? [
                    {
                      key: "posts",
                      label: t("admin.channels.posts"),
                      onSelect: () => onOpen(row.id),
                    },
                  ]
                : []),
              ...(mayCheck
                ? [
                    {
                      key: "check",
                      label: t("admin.channels.check"),
                      disabled: busy,
                      onSelect: () => check(row),
                    },
                  ]
                : []),
              // Off needs no check; on is offered only inside a day of a good one.
              ...(maySet && row.on
                ? [
                    {
                      key: "off",
                      label: t("admin.channels.switchOff"),
                      disabled: busy,
                      onSelect: () => save(input(row, false), () => undefined),
                    },
                  ]
                : []),
              ...(maySet && !row.on && checkedLately(row)
                ? [
                    {
                      key: "on",
                      label: t("admin.channels.switchOn"),
                      disabled: busy,
                      onSelect: () => save(input(row, true), () => undefined),
                    },
                  ]
                : []),
            ]}
          />
        )}
      />
      {ask === null ? (
        // A row act's refusal has no editor to stand in: it is said above the table's end.
        <ActionMessage testid="channels-problem" tone="error" text={problem} />
      ) : (
        <ChannelEditor
          key={ask.channel?.id ?? ""}
          channel={ask.channel}
          markets={markets.map((market) => market.code)}
          languages={publicLanguages.map((row) => row.code)}
          busy={busy}
          refusal={problem}
          onCancel={() => {
            setProblem(null);
            setAsk(null);
          }}
          onSave={(next) => save(next, () => setAsk(null))}
        />
      )}
    </>
  );
}

export default ChannelsPage;
