import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useCallback, useState } from "react";

import { DataTable, type DataTableColumn } from "@/components/shell/data-table";
import { noteFailure } from "@/components/shell/failure-reason";
import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import { RowActions } from "@/components/shell/row-actions";
import { TableActions } from "@/components/shell/table-actions";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { ActionMessage } from "@/components/ui/action-message";
import { CutText } from "@/components/ui/cut-text";
import { LoadingState } from "@/components/ui/loading-state";
import { SafetyConfirm } from "@/features/admin-safety/safety-confirm";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";
import { formatDate } from "@/lib/format";
import type { HoldsSearch } from "@/lib/inbox-search";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { CodeWord } from "./inbox-bits";
import { InboxFrame } from "./inbox-frame";
import { HOLD_REFUSALS, INBOX_LIMITS, inboxRefusal } from "./inbox-refusals";
import { HOLDS_KEY, fetchHolds, holdsKey, releaseHold, type HoldRow } from "./inbox-service";
import { HOLD_KIND_WORDS } from "./inbox-words";
import { ListScope } from "./list-scope";
import { useInboxPages } from "./use-inbox-pages";

/** The columns that always show: what is held and why. */
const LOCKED = ["kind", "reason"];
const LINK = "inline-flex min-h-11 max-w-full items-center text-primary underline";

type Props = {
  search: HoldsSearch;
  onSearch: (next: HoldsSearch) => void;
};

/**
 * lovable-lx6 (item 7) — RECORDS ON HOLD (`/admin/inbox/holds`, a page of Reports; `admin_holds`,
 * `legal_requests:view`): what is held (a conversation, a help request, a person) with its link,
 * the reason, who set it and when. Standing (chosen at first) or Released, kept in the address;
 * Released also says when and why each hold ended. Release asks a reason (`admin_hold_release`,
 * `legal_requests:work`) through the second sign-in. A hold is SET where its record is read
 * (hold-action.tsx). A hold's reason is drawn here alone: to staff the door admits.
 */
export function HoldsPage(props: Props) {
  const { t } = useI18n();
  const permissions = useMayCall();
  const mayRead = !permissions.loading && permissions.mayCall({ door: "admin_holds" });
  return (
    <div data-testid="admin-section-inboxHolds" className="min-w-0 space-y-4">
      <InboxFrame
        section="inboxHolds"
        tab="holds"
        mayRead={mayRead}
        permissionsError={permissions.error}
        header={
          <TableActions testid="inboxHolds-header" title={t("admin.section.inboxHolds.title")} />
        }
      >
        {(guard) => <HoldsBody {...props} guard={guard} />}
      </InboxFrame>
    </div>
  );
}

function HoldsBody({ search, onSearch, guard }: Props & { guard: GuardFn }) {
  const { t, language } = useI18n();
  const client = useQueryClient();
  const { mayCall } = useMayCall();
  const mayRelease = mayCall({ door: "admin_hold_release" });
  // A link is drawn for a reader its page's door admits; anyone else reads the kind's word.
  const mayOpen = {
    conversation: mayCall({ door: "admin_conversations" }),
    case: mayCall({ door: "admin_cases" }),
    person: mayCall({ door: "admin_get_user" }),
  };
  const released = search.state === "released";
  const read = useCallback((mark: string | null) => fetchHolds(released, mark), [released]);
  const list = useInboxPages(holdsKey(released), read);
  const [hidden, toggleColumn] = useHiddenColumns("inbox-holds");
  const [releasing, setReleasing] = useState<HoldRow | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const release = async (hold: HoldRow, reason: string) => {
    setBusy(true);
    setProblem(null);
    setNotice(null);
    try {
      await guard(() => releaseHold(hold.id, reason));
      await refreshAfterWrite(client, { queryKey: HOLDS_KEY });
      setReleasing(null);
      setNotice(t("admin.inbox.holds.releasedDone"));
    } catch (error) {
      const abort = stepUpAbortKey(error);
      if (abort === undefined) noteFailure("[inbox] hold release failed", error);
      if (abort === null) return;
      if (abort !== undefined) setProblem(t(abort));
      else {
        const refusal = inboxRefusal(error, HOLD_REFUSALS, t, language);
        setProblem(refusal.words);
        // The hold changed under the reader: the list reads again behind the confirm.
        if (refusal.code === "holdNotFound" || refusal.code === "nothingChanged")
          await refreshAfterWrite(client, { queryKey: HOLDS_KEY });
      }
    } finally {
      setBusy(false);
    }
  };

  /** What is held, as the link to where it is read. */
  const record = (row: HoldRow) => {
    const word = <CodeWord code={row.kind} words={HOLD_KIND_WORDS} />;
    const testid = `inbox-hold-record-${row.id}`;
    if (row.kind === "conversation" && mayOpen.conversation)
      return (
        <Link
          to="/admin/inbox/conversations"
          search={{ c: row.item }}
          data-testid={testid}
          className={LINK}
        >
          {word}
        </Link>
      );
    if (row.kind === "case" && mayOpen.case)
      return (
        <Link to="/admin/inbox" search={{ case: row.item }} data-testid={testid} className={LINK}>
          {word}
        </Link>
      );
    if (row.kind === "person" && mayOpen.person)
      return (
        <Link
          to="/admin/users/$userId"
          params={{ userId: row.item }}
          data-testid={testid}
          className={LINK}
        >
          {word}
        </Link>
      );
    return <span data-testid={testid}>{word}</span>;
  };

  const columns: DataTableColumn<HoldRow>[] = [
    {
      key: "kind",
      header: t("admin.inbox.holds.col.kind"),
      priority: "primary",
      size: "name",
      card: "title",
      cell: record,
    },
    {
      key: "reason",
      header: t("admin.inbox.holds.col.reason"),
      priority: "primary",
      size: "text",
      cell: (row) => <CutText text={row.reason} />,
    },
    {
      key: "by",
      header: t("admin.inbox.holds.col.by"),
      priority: "secondary",
      size: "name",
      cell: (row) => <CutText text={row.setByName ?? t("admin.inbox.noName")} />,
    },
    {
      key: "at",
      header: t("admin.inbox.holds.col.at"),
      priority: "secondary",
      size: "date",
      cell: (row) => (
        <span className="tabular-nums">{formatDate("dayTime", row.setAt, language)}</span>
      ),
    },
    // A standing hold has no release: its two columns belong to the released ones.
    ...(released
      ? ([
          {
            key: "released",
            header: t("admin.inbox.holds.col.released"),
            priority: "secondary",
            size: "date",
            cell: (row) =>
              row.releasedAt === null ? (
                t("admin.inbox.none")
              ) : (
                <span className="tabular-nums">
                  {formatDate("dayTime", row.releasedAt, language)}
                </span>
              ),
          },
          {
            key: "releaseReason",
            header: t("admin.inbox.holds.col.releaseReason"),
            priority: "detail",
            size: "text",
            cell: (row) =>
              row.releaseReason === null ? (
                t("admin.inbox.none")
              ) : (
                <CutText text={row.releaseReason} />
              ),
          },
        ] satisfies DataTableColumn<HoldRow>[])
      : []),
  ];

  return (
    <>
      <ActionMessage testid="inbox-holds-notice" tone="done" text={notice} />
      <DataTable<HoldRow>
        caption={t("admin.section.inboxHolds.title")}
        columns={visibleColumns(columns, hidden, LOCKED)}
        guide={{ prefix: "admin.inbox.holds", next: { section: "inboxReports" } }}
        serverPage={list.serverPage}
        keyset={list.keyset}
        rowKey={(row) => row.id}
        rowTestId={(row) => `inbox-hold-row-${row.id}`}
        cardUntil="lg"
        loading={list.loading}
        loadingState={<LoadingState testid="inbox-holds-loading" label={t("common.loading")} />}
        error={list.error}
        errorState={t("admin.inbox.holds.read")}
        retry={list.onRetry}
        emptyState={
          <p data-testid="inbox-holds-empty" className="text-sm text-muted-foreground">
            {t(released ? "admin.inbox.holds.emptyReleased" : "admin.inbox.holds.empty")}
          </p>
        }
        toolbar={
          <TableToolbar
            testid="inbox-holds-toolbar"
            scope={
              <ListScope
                testid="inbox-holds-scope"
                label={t("admin.inbox.holds.scope")}
                value={released ? "released" : "standing"}
                options={[
                  { value: "standing", label: t("admin.inbox.holds.standing") },
                  { value: "released", label: t("admin.inbox.holds.released") },
                ]}
                onChange={(next) => onSearch(next === "released" ? { state: "released" } : {})}
              />
            }
            columns={
              <ColumnsButton
                testid="inbox-holds-columns"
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
        rowActions={(row) =>
          mayRelease && row.releasedAt === null ? (
            <RowActions
              testid={`inbox-hold-actions-${row.id}`}
              name={row.reason}
              more={[
                {
                  key: "release",
                  label: t("admin.inbox.holds.release"),
                  disabled: busy,
                  onSelect: () => {
                    setProblem(null);
                    setReleasing(row);
                  },
                },
              ]}
            />
          ) : null
        }
      />
      {releasing === null ? null : (
        <SafetyConfirm
          testid="inbox-hold-release"
          open
          limits={INBOX_LIMITS.reason}
          family={HOLD_REFUSALS}
          tone="plain"
          title={t("admin.inbox.holds.release")}
          body={
            <div className="min-w-0 space-y-1">
              <p className="min-w-0 break-words font-medium">{releasing.reason}</p>
              <p>{t("admin.inbox.holds.releaseBody")}</p>
            </div>
          }
          action={t("admin.inbox.holds.release")}
          reasonLabel={t("admin.inbox.holds.reason")}
          busy={busy}
          refusal={problem}
          onCancel={() => setReleasing(null)}
          onConfirm={(reason) => void release(releasing, reason)}
        />
      )}
    </>
  );
}

export default HoldsPage;
