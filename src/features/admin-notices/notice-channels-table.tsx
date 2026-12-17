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
import { noticeChannelLabel } from "@/features/notices/notice-words";
import { useI18n } from "@/i18n";
import { formatNumber } from "@/lib/format";

import { CellSwitch, type TableProps } from "./notice-control-cells";
import { setNoticeChannel, type ControlChannel } from "./notice-control-service";

const CHANNELS_TABLE = "admin-notice-channels";
const CHANNELS_PAGE_KEY = "ethio.admin.notices.channels.pageSize";
const CHANNELS_LOCKED = ["channel"];

/**
 * Stage 3 (LS3A, DEC-686) — the control page's first table: each channel for the whole site, its
 * switch (admin_notice_channel_set) and the outbox's counts.
 */
export function ChannelsTable({
  rows,
  may,
  busy,
  write,
}: TableProps<ControlChannel> & { may: boolean }) {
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
