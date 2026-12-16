import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { Field } from "@/components/forms/field";
import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import {
  DataTable,
  DataTablePagination,
  type DataTableColumn,
} from "@/components/shell/data-table";
import { FailureNotice } from "@/components/shell/failure-notice";
import { FilterChips, FiltersButton } from "@/components/shell/filter-chips";
import { TableActions } from "@/components/shell/table-actions";
import { filterValues, useTableFilters } from "@/components/shell/table-filters";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { useKeptPage } from "@/components/shell/use-kept-page";
import { ActionMessage } from "@/components/ui/action-message";
import { LoadingState } from "@/components/ui/loading-state";
import { NativeSelect } from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import type { NoticePanel } from "@/config/panels.types";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import { StepUpGate } from "@/features/auth/mfa/step-up-gate";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { noticeChannelLabel, noticeKindLabel } from "@/features/notices/notice-words";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n, type MessageKey } from "@/i18n";
import { formatNumber } from "@/lib/format";
import { readRefusal, refusalText } from "@/lib/refusal";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import {
  NOTICE_CONTROL_KEY,
  NOTICE_CONTROL_REFUSALS,
  NOTICE_GROUPS,
  NOTICE_PRIORITIES,
  readNoticeMatrix,
  setNoticeChannel,
  setNoticeEvent,
  setNoticeEventChannel,
  type ControlChannel,
  type ControlEvent,
  type NoticeGroup,
  type NoticePriority,
} from "./notice-control-service";

const GROUP_WORDS = {
  messages: "admin.notices.group.messages",
  ads: "admin.notices.group.ads",
  account: "admin.notices.group.account",
  community: "admin.notices.group.community",
  staff: "admin.notices.group.staff",
} as const satisfies Record<NoticeGroup, MessageKey>;

const PRIORITY_WORDS = {
  urgent: "admin.notices.priority.urgent",
  important: "admin.notices.priority.important",
  routine: "admin.notices.priority.routine",
} as const satisfies Record<NoticePriority, MessageKey>;

const PANEL_WORDS = {
  account: "admin.notices.panel.account",
  selling: "admin.notices.panel.selling",
  admin: "admin.notices.panel.admin",
} as const satisfies Record<NoticePanel, MessageKey>;

/** The refusals after which the page no longer says what the door holds: it is read again. */
const REREAD: readonly MessageKey[] = [
  "admin.notices.refusal.nothingChanged",
  "admin.notices.refusal.notEditable",
];

const CHANNELS_TABLE = "admin-notice-channels";
const KINDS_TABLE = "admin-notice-kinds";
const CHANNELS_PAGE_KEY = "ethio.admin.notices.channels.pageSize";
const KINDS_PAGE_KEY = "ethio.admin.notices.kinds.pageSize";
const CHANNELS_LOCKED = ["channel"];
const KINDS_LOCKED = ["kind"];
const GROUP_FILTER = "notice-control-group";

/** What a viewer may change: each control's switch names the door it calls (F3). */
type May = Readonly<{ event: boolean; eventChannel: boolean; channel: boolean }>;
/** One change at a time: the control that is being saved, by its own id. */
type Write = (id: string, action: () => Promise<void>) => void;

/**
 * Stage 3 (LS3A, DEC-686) — ADMIN › AI AND SAFETY › NOTIFICATION CONTROL: every notice channel and
 * every notice kind for the whole site, each change logged by its door.
 *
 * Gate tier: `services:view` opens the section (the /admin layout owns it). Each write re-checks
 * `services:manage` and a second factor inside its door (F3), so a control a viewer cannot use is
 * drawn as its state in words, a convenience and never the authority.
 *
 * ONE READ, TWO TABLES in the one console shape: the channels (switch, waiting, failed in 24
 * hours), then the kinds (name, group, panel, priority, the site switch and one switch per
 * channel), filtered by group. A locked kind's site switch is the words "Always on" and no
 * control; its priority and its channels may still change.
 */
export function NoticeControlPage() {
  const { t } = useI18n();
  const { mayCall, loading, error } = useMayCall();
  const mayRead = !loading && mayCall({ door: "admin_notice_matrix" });
  const may: May = {
    event: !loading && mayCall({ door: "admin_notice_event_set" }),
    eventChannel: !loading && mayCall({ door: "admin_notice_event_channel_set" }),
    channel: !loading && mayCall({ door: "admin_notice_channel_set" }),
  };
  return (
    <StepUpGate>
      {(guard) => (
        <div data-testid="admin-section-noticeControl" className="min-w-0 space-y-6">
          <TableActions
            testid="notice-control-header"
            title={t("admin.section.noticeControl.title")}
          />
          {error === null || error === undefined ? null : (
            // F4 — a permission read that failed is said as a failure, never as "no permission".
            <FailureNotice error={error} testid="notice-control-permissions-error" size="line" />
          )}
          {mayRead ? <ControlBody guard={guard} may={may} /> : null}
        </div>
      )}
    </StepUpGate>
  );
}

function ControlBody({ guard, may }: { guard: GuardFn; may: May }) {
  const { t, language } = useI18n();
  const queryClient = useQueryClient();
  const matrix = useQuery({ queryKey: NOTICE_CONTROL_KEY, queryFn: readNoticeMatrix });
  const [busy, setBusy] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const reread = () => refreshAfterWrite(queryClient, { queryKey: NOTICE_CONTROL_KEY });
  const save = async (id: string, action: () => Promise<void>) => {
    setBusy(id);
    setProblem(null);
    setNotice(null);
    try {
      await guard(action);
      await reread();
      setNotice(t("admin.notices.saved"));
    } catch (error) {
      const abort = stepUpAbortKey(error);
      // A second sign-in the person cancelled: nothing ran, so nothing is said.
      if (abort === null) return;
      if (abort !== undefined) {
        setProblem(t(abort));
        return;
      }
      const refusal = readRefusal(error, NOTICE_CONTROL_REFUSALS);
      if (REREAD.includes(refusal.key)) await reread();
      setProblem(refusalText(refusal, t, undefined, language));
    } finally {
      setBusy(null);
    }
  };
  const write: Write = (id, action) => void save(id, action);
  const mayChange = may.event || may.eventChannel || may.channel;

  return (
    <>
      {matrix.isLoading ? (
        <LoadingState testid="notice-control-loading" label={t("admin.notices.loading")} />
      ) : matrix.error ? (
        // One read feeds both tables: its failure is said once, with Retry, never as empty tables.
        <FailureNotice
          testid="notice-control-error"
          error={matrix.error}
          onRetry={() => void matrix.refetch()}
        />
      ) : matrix.data ? (
        <>
          <ChannelsTable
            rows={matrix.data.channels}
            may={may.channel}
            busy={busy !== null}
            write={write}
          />
          <KindsTable rows={matrix.data.events} may={may} busy={busy !== null} write={write} />
        </>
      ) : null}
      {!mayChange ? (
        <p data-testid="notice-control-read-only" className="text-sm text-muted-foreground">
          {t("admin.notices.readOnly")}
        </p>
      ) : null}
      <ActionMessage
        persistent
        role="status"
        testid="notice-control-notice"
        tone="done"
        text={notice}
        className="text-foreground"
      />
      <ActionMessage
        persistent
        role="alert"
        testid="notice-control-problem"
        tone="error"
        text={problem}
      />
    </>
  );
}

/** A switch in a table cell: its name is hidden from sight (the column and the row say it). */
function CellSwitch({
  id,
  name,
  checked,
  disabled,
  onChange,
}: {
  id: string;
  name: string;
  checked: boolean;
  disabled: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <Field
      id={id}
      label={<span className="sr-only">{name}</span>}
      required={false}
      refusal={null}
      layout="inline"
    >
      {(control) => (
        <Switch
          {...control}
          data-testid={id}
          aria-label={name}
          checked={checked}
          disabled={disabled}
          onCheckedChange={onChange}
        />
      )}
    </Field>
  );
}

type TableProps<T> = { rows: readonly T[]; busy: boolean; write: Write };

function ChannelsTable({ rows, may, busy, write }: TableProps<ControlChannel> & { may: boolean }) {
  const { t, tv, language } = useI18n();
  const { page, setPage, pageSize, setPageSize, pageSizeOptions } = useKeptPage(CHANNELS_PAGE_KEY);
  const [hidden, toggleColumn] = useHiddenColumns(CHANNELS_TABLE);
  const nameOf = (row: ControlChannel) => t(noticeChannelLabel(row.channel));
  const stateOf = (on: boolean) => t(on ? "admin.notices.state.on" : "admin.notices.state.off");
  const allColumns: DataTableColumn<ControlChannel>[] = [
    {
      key: "channel",
      header: t("admin.notices.col.channel"),
      cell: (row) => <span className="break-words font-medium">{nameOf(row)}</span>,
      priority: "primary",
      size: "name",
      card: "title",
    },
    {
      key: "enabled",
      header: t("admin.notices.col.enabled"),
      cell: (row) =>
        may ? (
          <CellSwitch
            id={`notice-channel-${row.channel}-switch`}
            name={tv("admin.notices.switch.channel", { channel: nameOf(row) })}
            checked={row.enabled}
            disabled={busy}
            onChange={(next) =>
              write(`channel:${row.channel}`, () => setNoticeChannel(row.channel, next))
            }
          />
        ) : (
          <span data-testid={`notice-channel-${row.channel}-state`}>{stateOf(row.enabled)}</span>
        ),
      priority: "primary",
      size: "control",
    },
    {
      key: "queued",
      header: t("admin.notices.col.queued"),
      cell: (row) => <span className="tabular-nums">{formatNumber(row.queued, language)}</span>,
      priority: "primary",
      size: "short",
    },
    {
      key: "failed",
      header: t("admin.notices.col.failed"),
      cell: (row) => <span className="tabular-nums">{formatNumber(row.failed24h, language)}</span>,
      priority: "primary",
      size: "short",
    },
  ];
  const columns = visibleColumns(allColumns, hidden, CHANNELS_LOCKED);
  const list = [...rows];
  return (
    <section data-testid="notice-control-channels" className="min-w-0 space-y-3">
      <TableActions
        testid="notice-control-channels-header"
        level="h2"
        title={t("admin.notices.channels.caption")}
      />
      <DataTable<ControlChannel>
        columns={columns}
        rows={list}
        rowKey={(row) => row.channel}
        rowTestId={(row) => `notice-channel-${row.channel}`}
        caption={t("admin.notices.channels.caption")}
        guide={{
          prefix: "admin.notices.channels",
          next: { section: "noticeControl", block: "admin-notices-kinds" },
        }}
        cardUntil="lg"
        emptyState={
          <p data-testid="notice-control-channels-empty" className="text-sm text-muted-foreground">
            {t("admin.notices.channels.empty")}
          </p>
        }
        toolbar={
          <TableToolbar
            testid="notice-control-channels-toolbar"
            columns={
              <ColumnsButton
                testid="notice-control-channels-columns"
                columns={allColumns.map((column) => ({
                  key: column.key,
                  label: String(column.header),
                  locked: CHANNELS_LOCKED.includes(column.key),
                }))}
                hidden={hidden}
                onToggle={toggleColumn}
              />
            }
          />
        }
        page={page}
        pageSize={pageSize}
        pagination={
          <DataTablePagination
            testid="notice-control-channels-pagination"
            offset={page * pageSize}
            pageSize={pageSize}
            total={list.length}
            onPrevious={() => setPage((current) => Math.max(0, current - 1))}
            onNext={() => setPage((current) => current + 1)}
            onPage={setPage}
            pageSizeOptions={pageSizeOptions}
            onPageSize={setPageSize}
          />
        }
      />
    </section>
  );
}

function KindsTable({ rows, may, busy, write }: TableProps<ControlEvent> & { may: May }) {
  const { t, tv } = useI18n();
  const { page, setPage, pageSize, setPageSize, pageSizeOptions } = useKeptPage(KINDS_PAGE_KEY);
  const [hidden, toggleColumn] = useHiddenColumns(KINDS_TABLE);
  // Every group the table allows is a choice, the ones no notice uses today among them.
  const { filters } = useTableFilters(
    KINDS_TABLE,
    [
      {
        kind: "select",
        id: GROUP_FILTER,
        chipKey: "group",
        name: t("admin.notices.filter.group"),
        kept: false,
        choices: { fixed: true },
        options: NOTICE_GROUPS.map((value) => ({ value, label: t(GROUP_WORDS[value]) })),
      },
    ],
    { onAnyChange: () => setPage(0) },
  );
  const picked = filterValues(filters, GROUP_FILTER)[0];
  const list = picked === undefined ? [...rows] : rows.filter((row) => row.group === picked);
  const nameOf = (row: ControlEvent) => t(noticeKindLabel(row.event));
  const stateOf = (on: boolean) => t(on ? "admin.notices.state.on" : "admin.notices.state.off");

  const allColumns: DataTableColumn<ControlEvent>[] = [
    {
      key: "kind",
      header: t("admin.notices.col.kind"),
      cell: (row) => <span className="break-words font-medium">{nameOf(row)}</span>,
      priority: "primary",
      size: "name",
      card: "title",
    },
    {
      key: "group",
      header: t("admin.notices.col.group"),
      cell: (row) => t(GROUP_WORDS[row.group]),
      priority: "secondary",
      size: "short",
    },
    {
      key: "panel",
      header: t("admin.notices.col.panel"),
      cell: (row) => t(PANEL_WORDS[row.panel]),
      priority: "detail",
      size: "short",
    },
    {
      key: "priority",
      header: t("admin.notices.col.priority"),
      cell: (row) =>
        may.event ? (
          <NativeSelect
            data-testid={`notice-kind-${row.event}-priority`}
            aria-label={tv("admin.notices.select.priority", { name: nameOf(row) })}
            value={row.priority}
            disabled={busy}
            onChange={(event) => {
              const next = NOTICE_PRIORITIES.find((value) => value === event.target.value);
              if (next === undefined || next === row.priority) return;
              write(`priority:${row.event}`, () => setNoticeEvent(row.event, row.enabled, next));
            }}
          >
            {NOTICE_PRIORITIES.map((value) => (
              <option key={value} value={value}>
                {t(PRIORITY_WORDS[value])}
              </option>
            ))}
          </NativeSelect>
        ) : (
          <span data-testid={`notice-kind-${row.event}-priority`}>
            {t(PRIORITY_WORDS[row.priority])}
          </span>
        ),
      priority: "primary",
      size: "short",
    },
    {
      key: "site",
      header: t("admin.notices.col.site"),
      cell: (row) =>
        // A locked kind is on for the whole site and cannot go off: its words, no control.
        row.locked && row.enabled ? (
          <span data-testid={`notice-kind-${row.event}-locked`}>{t("admin.notices.locked")}</span>
        ) : may.event ? (
          <CellSwitch
            id={`notice-kind-${row.event}-site`}
            name={tv("admin.notices.switch.site", { name: nameOf(row) })}
            checked={row.enabled}
            disabled={busy}
            onChange={(next) =>
              write(`site:${row.event}`, () => setNoticeEvent(row.event, next, row.priority))
            }
          />
        ) : (
          <span data-testid={`notice-kind-${row.event}-site-state`}>{stateOf(row.enabled)}</span>
        ),
      priority: "primary",
      size: "control",
    },
    {
      key: "channels",
      header: t("admin.notices.col.channels"),
      cell: (row) =>
        row.channels.length === 0 ? (
          <span className="text-muted-foreground">{t("admin.notices.noChannel")}</span>
        ) : (
          <span className="flex min-w-0 flex-col gap-1">
            {row.channels.map((channel) => {
              const channelName = t(noticeChannelLabel(channel.channel));
              return (
                <span key={channel.channel} className="flex min-w-0 flex-wrap items-center gap-2">
                  <span className="min-w-0 break-words text-sm">{channelName}</span>
                  {may.eventChannel ? (
                    <CellSwitch
                      id={`notice-kind-${row.event}-${channel.channel}`}
                      name={tv("admin.notices.switch.eventChannel", {
                        name: nameOf(row),
                        channel: channelName,
                      })}
                      checked={channel.enabled}
                      disabled={busy}
                      onChange={(next) =>
                        write(`channel:${row.event}:${channel.channel}`, () =>
                          setNoticeEventChannel(row.event, channel.channel, next),
                        )
                      }
                    />
                  ) : (
                    <span
                      data-testid={`notice-kind-${row.event}-${channel.channel}-state`}
                      className="text-sm text-muted-foreground"
                    >
                      {stateOf(channel.enabled)}
                    </span>
                  )}
                </span>
              );
            })}
          </span>
        ),
      priority: "primary",
      size: "name",
    },
  ];
  const columns = visibleColumns(allColumns, hidden, KINDS_LOCKED);
  return (
    <section data-testid="notice-control-kinds" className="min-w-0 space-y-3">
      <TableActions
        testid="notice-control-kinds-header"
        level="h2"
        title={t("admin.notices.kinds.caption")}
      />
      <DataTable<ControlEvent>
        columns={columns}
        rows={list}
        rowKey={(row) => row.event}
        rowTestId={(row) => `notice-kind-${row.event}`}
        caption={t("admin.notices.kinds.caption")}
        guide={{ prefix: "admin.notices.kinds", next: { section: "safetyNotices" } }}
        cardUntil="lg"
        emptyState={
          <p data-testid="notice-control-kinds-empty" className="text-sm text-muted-foreground">
            {t(picked === undefined ? "admin.notices.kinds.empty" : "admin.notices.kinds.none")}
          </p>
        }
        toolbar={
          <TableToolbar
            testid="notice-control-kinds-toolbar"
            filters={<FiltersButton testid="notice-control-kinds-filters" filters={filters} />}
            chips={<FilterChips testid="notice-control-kinds-chips" filters={filters} />}
            columns={
              <ColumnsButton
                testid="notice-control-kinds-columns"
                columns={allColumns.map((column) => ({
                  key: column.key,
                  label: String(column.header),
                  locked: KINDS_LOCKED.includes(column.key),
                }))}
                hidden={hidden}
                onToggle={toggleColumn}
              />
            }
          />
        }
        page={page}
        pageSize={pageSize}
        pagination={
          <DataTablePagination
            testid="notice-control-kinds-pagination"
            offset={page * pageSize}
            pageSize={pageSize}
            total={list.length}
            onPrevious={() => setPage((current) => Math.max(0, current - 1))}
            onNext={() => setPage((current) => current + 1)}
            onPage={setPage}
            pageSizeOptions={pageSizeOptions}
            onPageSize={setPageSize}
          />
        }
      />
    </section>
  );
}

export default NoticeControlPage;
