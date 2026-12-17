import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import {
  DataTable,
  DataTablePagination,
  type DataTableColumn,
} from "@/components/shell/data-table";
import { TableActions } from "@/components/shell/table-actions";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { useKeptPage } from "@/components/shell/use-kept-page";
import { FilterChips, FiltersButton } from "@/components/shell/filter-chips";
import { filterValues, useTableFilters } from "@/components/shell/table-filters";
import type { NoticePanel } from "@/config/panels.types";
import { noticeChannelLabel, noticeKindLabel } from "@/features/notices/notice-words";
import { useI18n, type MessageKey } from "@/i18n";

import { CellSelect, CellSwitch, type TableProps } from "./notice-control-cells";
import {
  NOTICE_GROUPS,
  NOTICE_PRIORITIES,
  setNoticeEvent,
  setNoticeEventChannel,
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

const KINDS_TABLE = "admin-notice-kinds";
const KINDS_PAGE_KEY = "ethio.admin.notices.kinds.pageSize";
const KINDS_LOCKED = ["kind"];
const GROUP_FILTER = "notice-control-group";

/** What a viewer may change on a kind: each control's switch names the door it calls (F3). */
export type MayKinds = Readonly<{ event: boolean; eventChannel: boolean }>;

/**
 * Stage 3 (LS3A, DEC-686) — the control page's second table: every notice kind, its group, panel
 * and priority (admin_notice_event_set), its site switch, and one switch per channel
 * (admin_notice_event_channel_set), filtered by group. A locked kind that is on draws "Always on"
 * and no site switch.
 */
export function KindsTable({
  rows,
  may,
  busy,
  write,
}: TableProps<ControlEvent> & { may: MayKinds }) {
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
          <CellSelect
            id={`notice-kind-${row.event}-priority`}
            name={tv("admin.notices.select.priority", { name: nameOf(row) })}
            value={row.priority}
            options={NOTICE_PRIORITIES.map((value) => ({ value, label: t(PRIORITY_WORDS[value]) }))}
            disabled={busy}
            onChange={(picked) => {
              const next = NOTICE_PRIORITIES.find((value) => value === picked);
              if (next === undefined || next === row.priority) return;
              write(`priority:${row.event}`, () => setNoticeEvent(row.event, row.enabled, next));
            }}
          />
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
