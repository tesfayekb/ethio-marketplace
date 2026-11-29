import { LoadingState } from "@/components/ui/loading-state";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";

import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import {
  DataTable,
  DataTablePagination,
  type DataTableColumn,
} from "@/components/shell/data-table";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { useKeptPage } from "@/components/shell/use-kept-page";
import { RowActions } from "@/components/shell/row-actions";
import { TableActionButton, TableActions } from "@/components/shell/table-actions";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n } from "@/i18n";
import { dateFormatter } from "@/lib/format";

import { attributionColumns, capWord } from "./monetisation-columns";
import { OnOff } from "./on-off";
import { PLACEMENT_LABEL } from "./monetisation-forms";
import { MONETISATION_ANCHORS } from "./monetisation-order";
import type { OverrideRow, PriceRow, ProductKind, ProductRow } from "./monetisation-service";
import { ProductDetails } from "./product-details";
import { ProductEditorDialog } from "./product-editor";
import { ProductNameToggle } from "./product-name-toggle";
import { ProductPriceCell } from "./product-price-cell";
import { useMonetisationNames } from "./use-monetisation-names";
import { useRetryFailed } from "@/components/shell/use-retry-failed";

/**
 * P-1b (D290, D295) — THE PRODUCTS of one kind: LEVELS (an ad's level with its
 * own perks: default days, photos at most, placement, badge) and REACH (where
 * an ad is seen: days and its place limits, a blank limit shown as "No limit").
 * One block shape, the kind choosing the title, the perk or cap columns and
 * the editor's fields. The row's one verb is Edit; the header
 * adds a product of this kind. A product is switched off, never removed.
 *
 * L16 (ACT-024) — each row shows its price (product-price-cell.tsx); a named
 * button after the name opens the row at its prices; a product just added
 * opens there with focus on its Add price.
 *
 * P-1c (D313) — a product's name opens its row: a level's per-category perks
 * and its prices, a reach's prices (product-details.tsx), each from the page's
 * one read. The page's hash names a product (`product-<key>`, or one of its
 * inner frames) and that row opens on arrival. Each block carries its Guide
 * (markets → levels → reach → the product's prices).
 */
const LOCKED = ["name"];

type Dialog =
  | { kind: "none" }
  | { kind: "create"; openedBy: string }
  | { kind: "edit"; key: string; openedBy: string };

export function ProductsSection({
  kind,
  products,
  overrides,
  prices,
  hash,
  loading,
  error,
  mayUpdate,
  mayPriceAdd,
  mayPriceEdit,
  mayPriceEnd,
  mayOverrideSave,
  mayOverrideClear,
  settling,
  guard,
}: {
  kind: ProductKind;
  /** Every product; the section keeps its own kind. */
  products: ProductRow[];
  overrides: OverrideRow[];
  prices: PriceRow[];
  /** The page's location hash (without `#`): a product it names opens. */
  hash: string;
  loading: boolean;
  error: unknown;
  /** INC-1310 — Add product and Edit call `admin_save_listing_package`; the rest go down to the
   * tables whose controls call their own doors (DEC-507). */
  mayUpdate: boolean;
  mayPriceAdd: boolean;
  mayPriceEdit: boolean;
  mayPriceEnd: boolean;
  mayOverrideSave: boolean;
  mayOverrideClear: boolean;
  settling: boolean;
  guard: GuardFn;
}) {
  const { t, language } = useI18n();
  const retryFailed = useRetryFailed();
  const { productName } = useMonetisationNames(products);
  const [dialog, setDialog] = useState<Dialog>({ kind: "none" });
  const date = dateFormatter("day", language);
  const rows = products.filter((row) => row.kind === kind);
  const idOf = (row: ProductRow) => `product-${row.key}`;
  const editing =
    dialog.kind === "edit" ? (rows.find((row) => row.key === dialog.key) ?? null) : null;
  const isLevel = kind === "level";

  // The open rows; the hash's product (its row or one of its inner frames) joins them on arrival.
  const [open, setOpen] = useState<string[]>([]);
  const hashed = rows.find((row) => hash === idOf(row) || hash.startsWith(`${idOf(row)}-`));
  const hashedKey = hashed?.key ?? null;
  useEffect(() => {
    if (hashedKey === null) return;
    setOpen((current) => (current.includes(hashedKey) ? current : [...current, hashedKey]));
  }, [hashedKey]);
  const hashedOpen = hashedKey !== null && open.includes(hashedKey);
  useEffect(() => {
    // The frame the hash names exists only once its row is open: land on it then.
    if (!hashedOpen) return;
    const frame = document.getElementById(hash);
    if (frame === null) return;
    frame.scrollIntoView({ block: "start" });
    frame.focus({ preventScroll: true });
  }, [hash, hashedOpen]);
  // L16 — a product just added opens at its prices; focus moves to its Add price once drawn.
  const [focusAdd, setFocusAdd] = useState<string | null>(null);
  const created = (key: string) => {
    setOpen((current) => (current.includes(key) ? current : [...current, key]));
    setFocusAdd(key);
  };
  const createdShown = focusAdd !== null && rows.some((row) => row.key === focusAdd);
  useEffect(() => {
    if (!createdShown || focusAdd === null) return;
    const button = document.querySelector<HTMLElement>(
      `[data-testid="product-${CSS.escape(focusAdd)}-price-add"]`,
    );
    if (button === null) return;
    button.focus();
    setFocusAdd(null);
  }, [createdShown, focusAdd]);
  const nowIso = new Date().toISOString();
  const toggle = (key: string) =>
    setOpen((current) =>
      current.includes(key) ? current.filter((one) => one !== key) : [...current, key],
    );

  const capCell = (row: ProductRow, name: string, cap: number | null) => (
    <span className="text-sm tabular-nums" data-testid={`${idOf(row)}-${name}`}>
      {capWord(cap, t)}
    </span>
  );

  const perkColumns: DataTableColumn<ProductRow>[] = isLevel
    ? [
        {
          key: "photos",
          header: t("admin.monetisation.col.photos"),
          priority: "primary",
          size: "short",
          card: "meta",
          cell: (row) => (
            <span className="text-sm tabular-nums" data-testid={`${idOf(row)}-photos`}>
              {row.maxPhotos ?? ""}
            </span>
          ),
        },
        {
          key: "placement",
          header: t("admin.monetisation.col.placement"),
          priority: "secondary",
          size: "short",
          card: "meta",
          cell: (row) => (
            <span className="text-sm" data-testid={`${idOf(row)}-placement`}>
              {row.placement === null ? "" : t(PLACEMENT_LABEL[row.placement])}
            </span>
          ),
        },
        {
          key: "badge",
          header: t("admin.monetisation.col.badge"),
          priority: "secondary",
          size: "short",
          card: "meta",
          cell: (row) => <OnOff value={row.badge} testid={`${idOf(row)}-badge`} t={t} />,
        },
      ]
    : [];

  const capColumns: DataTableColumn<ProductRow>[] = isLevel
    ? []
    : [
        {
          key: "cities",
          header: t("admin.monetisation.reach.field.cities"),
          priority: "secondary",
          size: "short",
          card: "meta",
          cell: (row) => capCell(row, "cities", row.maxCities),
        },
        {
          key: "regions",
          header: t("admin.monetisation.reach.field.regions"),
          priority: "secondary",
          size: "short",
          card: "meta",
          cell: (row) => capCell(row, "regions", row.maxRegions),
        },
        {
          key: "countries",
          header: t("admin.monetisation.reach.field.countries"),
          priority: "secondary",
          size: "short",
          card: "meta",
          cell: (row) => capCell(row, "countries", row.maxCountries),
        },
      ];

  const columns: DataTableColumn<ProductRow>[] = [
    {
      key: "name",
      header: t("admin.monetisation.col.name"),
      priority: "primary",
      size: "name",
      card: "title",
      cell: (row) => (
        <ProductNameToggle
          id={idOf(row)}
          name={productName(row.key)}
          level={isLevel}
          open={open.includes(row.key)}
          onToggle={() => toggle(row.key)}
        />
      ),
    },
    {
      key: "price",
      header: t("admin.monetisation.col.price"),
      priority: "primary",
      size: "text",
      card: "meta",
      cell: (row) => <ProductPriceCell productKey={row.key} prices={prices} nowIso={nowIso} />,
    },
    {
      key: "key",
      header: t("admin.packages.field.key"),
      priority: "secondary",
      size: "name",
      card: "sub",
      cell: (row) => (
        <span className="min-w-0 break-all text-sm" data-testid={`${idOf(row)}-key`}>
          {row.key}
        </span>
      ),
    },
    {
      key: "days",
      header: t(isLevel ? "admin.monetisation.col.defaultDays" : "admin.packages.col.days"),
      priority: "primary",
      size: "short",
      card: "meta",
      cell: (row) => (
        <span className="text-sm tabular-nums" data-testid={`${idOf(row)}-days`}>
          {row.days}
        </span>
      ),
    },
    ...perkColumns,
    ...capColumns,
    {
      key: "enabled",
      header: t("admin.packages.col.enabled"),
      priority: "primary",
      size: "short",
      card: "meta",
      cell: (row) => <OnOff value={row.enabled} testid={`${idOf(row)}-enabled`} t={t} />,
    },
    {
      key: "selfServe",
      header: t("admin.packages.col.selfServe"),
      priority: "secondary",
      size: "short",
      card: "meta",
      cell: (row) => <OnOff value={row.selfServe} testid={`${idOf(row)}-self-serve`} t={t} />,
    },
    {
      key: "extends",
      header: t("admin.packages.col.extends"),
      priority: "secondary",
      size: "short",
      card: "meta",
      cell: (row) => <OnOff value={row.extendsLifetime} testid={`${idOf(row)}-extends`} t={t} />,
    },
    {
      key: "sort",
      header: t("admin.packages.col.sort"),
      priority: "detail",
      size: "short",
      card: "foot",
      cell: (row) => (
        <span className="text-sm tabular-nums" data-testid={`${idOf(row)}-sort`}>
          {row.sort}
        </span>
      ),
    },
    ...attributionColumns<ProductRow>(t, (iso) => date.format(new Date(iso)), idOf),
  ];

  const blockId = isLevel ? "levels" : "reach";
  const anchor = isLevel ? MONETISATION_ANCHORS.level : MONETISATION_ANCHORS.reach;
  const [hidden, toggleColumn] = useHiddenColumns(`admin-monetisation-${blockId}`);
  const { page, setPage, pageSize, setPageSize, pageSizeOptions } = useKeptPage(
    `ethio.admin.monetisation.${blockId}.pageSize`,
  );
  const shown = visibleColumns(columns, hidden, LOCKED);

  return (
    <>
      <section data-testid={`monetisation-${blockId}`} className="min-w-0 space-y-3">
        <TableActions
          testid={`monetisation-${blockId}-header`}
          title={t(isLevel ? "admin.monetisation.levels.title" : "admin.monetisation.reach.title")}
          level="h2"
        >
          {mayUpdate ? (
            <TableActionButton
              variant="default"
              data-testid={`monetisation-${kind}-add`}
              disabled={settling}
              onClick={() => setDialog({ kind: "create", openedBy: "header" })}
              icon={<Plus />}
              label={t("admin.monetisation.product.add")}
            />
          ) : null}
        </TableActions>
        <DataTable<ProductRow>
          columns={shown}
          rows={rows}
          rowKey={(row) => row.key}
          rowTestId={idOf}
          caption={t(
            isLevel ? "admin.monetisation.levels.title" : "admin.monetisation.reach.title",
          )}
          cardUntil="lg"
          guide={{
            prefix: isLevel ? "admin.monetisation.levels" : "admin.monetisation.reach",
            anchor,
            next: {
              section: "monetisation",
              block: isLevel ? MONETISATION_ANCHORS.reach : MONETISATION_ANCHORS.level,
            },
          }}
          expandedRow={(row) =>
            open.includes(row.key) ? (
              <ProductDetails
                product={row}
                overrides={overrides}
                prices={prices}
                products={products}
                mayPriceAdd={mayPriceAdd}
                mayPriceEdit={mayPriceEdit}
                mayPriceEnd={mayPriceEnd}
                mayOverrideSave={mayOverrideSave}
                mayOverrideClear={mayOverrideClear}
                settling={settling}
                guard={guard}
              />
            ) : null
          }
          loading={loading}
          loadingState={
            <LoadingState label={t("admin.monetisation.loading")} className="text-sm" />
          }
          error={error}
          retry={retryFailed}
          errorState={
            <p role="alert" className="text-sm text-destructive">
              {t("admin.monetisation.error")}
            </p>
          }
          emptyState={
            <p
              className="text-sm text-muted-foreground"
              data-testid={`monetisation-${blockId}-empty`}
            >
              {t(
                isLevel
                  ? "admin.monetisation.empty.levelsWhy"
                  : "admin.monetisation.empty.reachWhy",
              )}
            </p>
          }
          toolbar={
            <TableToolbar
              testid={`monetisation-${blockId}-toolbar`}
              columns={
                <ColumnsButton
                  testid={`monetisation-${blockId}-columns`}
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
          rowActions={(row) => (
            <RowActions
              testid={`product-actions-${row.key}`}
              name={productName(row.key)}
              edit={
                mayUpdate
                  ? {
                      label: t("admin.packages.action.edit"),
                      disabled: settling,
                      onSelect: () =>
                        setDialog({ kind: "edit", key: row.key, openedBy: "row-click" }),
                    }
                  : undefined
              }
            />
          )}
          page={page}
          pageSize={pageSize}
          pagination={
            <DataTablePagination
              testid={`monetisation-${blockId}-pagination`}
              offset={page * pageSize}
              pageSize={pageSize}
              total={rows.length}
              onPrevious={() => setPage((current) => Math.max(0, current - 1))}
              onNext={() => setPage((current) => current + 1)}
              onPage={setPage}
              pageSizeOptions={pageSizeOptions}
              onPageSize={setPageSize}
            />
          }
        />
      </section>
      {dialog.kind === "create" ? (
        <ProductEditorDialog
          kind={kind}
          row={null}
          guard={guard}
          openedBy={dialog.openedBy}
          onClose={() => setDialog({ kind: "none" })}
          onCreated={created}
        />
      ) : null}
      {editing !== null && dialog.kind === "edit" ? (
        <ProductEditorDialog
          key={editing.key}
          kind={kind}
          row={editing}
          guard={guard}
          openedBy={dialog.openedBy}
          onClose={() => setDialog({ kind: "none" })}
        />
      ) : null}
    </>
  );
}
