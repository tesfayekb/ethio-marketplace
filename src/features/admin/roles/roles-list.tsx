import { LoadingState } from "@/components/ui/loading-state";
import { useNavigate } from "@tanstack/react-router";
import { Plus, ShieldCheck } from "lucide-react";
import { useState } from "react";

import { Field } from "@/components/forms/field";
import { useFormGate } from "@/components/forms/use-form-gate";
import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import {
  DataTable,
  DataTablePagination,
  type DataTableColumn,
} from "@/components/shell/data-table";
import { FormSection } from "@/components/shell/form-section";
import { RowActions } from "@/components/shell/row-actions";
import { TableActionButton, TableActions } from "@/components/shell/table-actions";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { useKeptPage } from "@/components/shell/use-kept-page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StepUpGate } from "@/features/auth/mfa/step-up-gate";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n } from "@/i18n";
import type { MessageKey } from "@/i18n/types";

import { ROLE_REFUSALS, roleRefusalKey, type RoleSummary } from "./roles-service";
import { useAdminRolesDetailed, useCreateRole } from "./use-admin-roles";
import { useRetryFailed } from "@/components/shell/use-retry-failed";
import { useMayCall } from "@/features/permissions/use-may-call";

const TABLE_ID = "admin-roles";
const LOCKED = ["name"];

/**
 * U2 — the roles list. Cards at 360, table from md (DataTable law), whole-row
 * links into the detail page (law L8).
 *
 * Bundle 11 G2a (D118, D128, D132) — on the agreed blocks and the agreed look:
 * the page's heading and its line in the header, with Create role as the one
 * header action (it opens the create form under the header); the toolbar holds
 * the search and Columns (no filter); one card per role below
 * md (the key, the display name under it, members and permissions as facts,
 * the kind pill at the end); the row's three-dots holds View members (the
 * Users list with the role chosen, INC-073). The whole row opens the role's
 * page, where its permissions are changed and a custom role is deleted (RP-9).
 *
 * Bundle 11 G3b (G3a's red, G28) — a paged roster is searched, never read by a
 * row's position: the search matches the role's key or display name, and a
 * search that matches nothing says so.
 */
export function AdminRolesList() {
  const { t } = useI18n();
  const retryFailed = useRetryFailed();
  const navigate = useNavigate();
  const { mayCall } = useMayCall();
  const mayCreate = mayCall({ door: "admin_create_role" });
  const { data, isLoading, error } = useAdminRolesDetailed();
  const [creating, setCreating] = useState(false);
  const [hidden, toggleColumn] = useHiddenColumns(TABLE_ID);
  /** G3a (the operator's walk) — every table has its footer. */
  const paging = useKeptPage("ethio.admin.roles.pageSize");
  const [search, setSearch] = useState("");
  const needle = search.trim().toLowerCase();
  const roster = (data ?? []).filter(
    (role) =>
      needle === "" ||
      role.name.toLowerCase().includes(needle) ||
      (role.displayName ?? "").toLowerCase().includes(needle),
  );

  const allColumns: DataTableColumn<RoleSummary>[] = [
    {
      key: "name",
      header: t("admin.roles.col.name"),
      priority: "primary",
      size: "name",
      card: "title",
      cell: (role) => (
        <span className="block truncate font-medium text-foreground" title={role.name}>
          {role.name}
        </span>
      ),
    },
    {
      key: "display",
      header: t("admin.roles.col.display"),
      priority: "primary",
      size: "text",
      card: "sub",
      cell: (role) => (
        <span className="block truncate text-muted-foreground">{role.displayName ?? "—"}</span>
      ),
    },
    {
      key: "kind",
      header: t("admin.roles.col.kind"),
      priority: "secondary",
      size: "short",
      card: "badge",
      cell: (role) => (
        // Bundle 11 G2a (D132) — a classification: the soft grey pill.
        <Badge variant="neutral">
          {role.isSystem ? t("admin.roles.kind.system") : t("admin.roles.kind.custom")}
        </Badge>
      ),
    },
    {
      key: "members",
      header: t("admin.roles.col.members"),
      priority: "secondary",
      size: "short",
      card: "meta",
      cell: (role) => (
        <span className="block tabular-nums text-muted-foreground">{role.memberCount}</span>
      ),
    },
    {
      key: "permissions",
      header: t("admin.roles.col.permissions"),
      priority: "detail",
      size: "short",
      card: "meta",
      cell: (role) => (
        <span className="block tabular-nums text-muted-foreground">{role.permissionCount}</span>
      ),
    },
  ];
  const columns = visibleColumns(allColumns, hidden, LOCKED);

  /**
   * Open (D142, the operator's walk of C2: the three-dots opens the role, as the
   * row does), then View members: the Users list with this role chosen (INC-073:
   * the URL is the state).
   */
  const rowActions = (role: RoleSummary) => (
    <RowActions
      testid={`role-actions-${role.name}`}
      name={role.name}
      more={[
        {
          key: "open",
          label: t("admin.roles.action.open"),
          onSelect: () =>
            void navigate({ to: "/admin/roles/$roleId", params: { roleId: role.id } }),
        },
        {
          key: "members",
          label: t("admin.roles.members.view"),
          onSelect: () => void navigate({ to: "/admin/users", search: { role: role.name } }),
        },
      ]}
    />
  );

  return (
    <div className="min-w-0 space-y-4">
      <div className="min-w-0 space-y-1">
        <TableActions testid="role-header" title={t("admin.roles.title")}>
          {mayCreate ? (
            <TableActionButton
              data-testid="role-create-open"
              variant="default"
              aria-expanded={creating}
              onClick={() => setCreating((open) => !open)}
              icon={<Plus />}
              label={t("admin.roles.create.open")}
            />
          ) : null}
        </TableActions>
        <p className="text-sm text-muted-foreground" data-testid="role-subtitle">
          {t("admin.roles.subtitle")}
        </p>
      </div>

      {mayCreate && creating ? <CreateRoleForm onClose={() => setCreating(false)} /> : null}

      <DataTable<RoleSummary>
        guide={{ prefix: "admin.roles", next: { section: "users" } }}
        columns={columns}
        rows={roster}
        rowKey={(role) => role.id}
        rowTestId={(role) => `role-row-${role.name}`}
        rowHref={(role) => ({ to: "/admin/roles/$roleId", params: { roleId: role.id } })}
        caption={t("admin.roles.title")}
        cardLead={() => <ShieldCheck />}
        toolbar={
          <TableToolbar
            testid="role-toolbar"
            search={
              <Input
                id="admin-roles-search"
                data-testid="role-search"
                aria-label={t("admin.roles.searchLabel")}
                value={search}
                placeholder={t("admin.roles.searchPlaceholder")}
                onChange={(event) => {
                  paging.setPage(0);
                  setSearch(event.target.value);
                }}
              />
            }
            columns={
              <ColumnsButton
                testid="role-columns"
                columns={allColumns.map((column) => ({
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
        rowActions={rowActions}
        page={paging.page}
        pageSize={paging.pageSize}
        pagination={
          <DataTablePagination
            testid="role-pagination"
            offset={paging.page * paging.pageSize}
            pageSize={paging.pageSize}
            total={roster.length}
            onPrevious={() => paging.setPage((current) => Math.max(0, current - 1))}
            onNext={() => paging.setPage((current) => current + 1)}
            onPage={paging.setPage}
            pageSizeOptions={paging.pageSizeOptions}
            onPageSize={paging.setPageSize}
          />
        }
        loading={isLoading}
        loadingState={
          <LoadingState
            label={t("admin.roles.loading")}
            className="text-sm text-muted-foreground"
          />
        }
        error={error}
        retry={retryFailed}
        errorState={
          <p role="alert" className="text-sm text-destructive">
            {t("admin.roles.error")}
          </p>
        }
        emptyState={
          <p className="text-sm text-muted-foreground">
            {needle === "" ? t("admin.roles.empty") : t("admin.roles.noMatch")}
          </p>
        }
      />
    </div>
  );
}

/** The create form, opened by the header's Create role (G2a: the old opening card is gone). */
function CreateRoleForm({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const create = useCreateRole();
  const [name, setName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [description, setDescription] = useState("");
  const [errorKey, setErrorKey] = useState<MessageKey | null>(null);
  const gate = useFormGate();
  const refusalOf = (field: string) => gate.marks.find((mark) => mark.field === field) ?? null;

  const submit = (guard: GuardFn) => {
    setErrorKey(null);
    if (!gate.try()) return;
    void guard(async () => {
      const id = await create.mutateAsync({
        name: name.trim(),
        displayName: displayName.trim(),
        description: description.trim(),
      });
      onClose();
      await navigate({ to: "/admin/roles/$roleId", params: { roleId: id } });
    }).catch((cause: unknown) => setErrorKey(roleRefusalKey(cause, "admin.roles.create.failed")));
  };

  return (
    <StepUpGate>
      {(guard) => (
        <FormSection
          testid="role-create-form"
          title={t("admin.roles.create.title")}
          description={t("admin.roles.create.description")}
          columns={2}
          actions={
            <>
              <Button
                type="button"
                className="min-h-11"
                data-testid="role-create-submit"
                disabled={create.isPending}
                onClick={() => submit(guard)}
              >
                {t("admin.roles.create.submit")}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="min-h-11"
                data-testid="role-create-cancel"
                onClick={() => {
                  setErrorKey(null);
                  onClose();
                }}
              >
                {t("admin.roles.create.cancel")}
              </Button>
              {errorKey ? (
                <span
                  role="alert"
                  data-testid="role-create-error"
                  className="text-sm text-destructive"
                >
                  {t(errorKey)}
                </span>
              ) : null}
            </>
          }
        >
          <Field
            id="role-name"
            field="name"
            label={t("admin.roles.create.name")}
            required
            gate={gate}
            blank={name.trim().length === 0}
            refusal={refusalOf("name")}
            family={ROLE_REFUSALS}
            hint={
              <p className="text-xs text-muted-foreground">{t("admin.roles.create.nameHelp")}</p>
            }
          >
            {(control) => (
              <Input
                {...control}
                data-testid="role-create-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            )}
          </Field>
          <Field
            id="role-display"
            field="display_name"
            label={t("admin.roles.create.displayName")}
            required={false}
            refusal={null}
          >
            {(control) => (
              <Input
                {...control}
                data-testid="role-create-display"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
              />
            )}
          </Field>
          <div className="min-w-0 md:col-span-2">
            <Field
              id="role-description"
              field="description"
              label={t("admin.roles.create.descriptionField")}
              required={false}
              refusal={null}
            >
              {(control) => (
                <Input
                  {...control}
                  data-testid="role-create-description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                />
              )}
            </Field>
          </div>
        </FormSection>
      )}
    </StepUpGate>
  );
}

export default AdminRolesList;
