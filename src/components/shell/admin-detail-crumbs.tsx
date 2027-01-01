import { BAND_CRUMB, BAND_CRUMB_CURRENT } from "@/components/shell/band-row";
import { CutText } from "@/components/ui/cut-text";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import { BreadcrumbLink, BreadcrumbPage } from "@/components/ui/breadcrumb";
import {
  adminLanguagesKey,
  adminListingKey,
  adminRoleKey,
  adminUserDetailKey,
} from "@/features/admin/detail-keys";
import type { getRole } from "@/features/admin/roles/roles-service";
import type { LanguageRow } from "@/features/admin/translations/translations-service";
import type { getUser } from "@/features/admin/users/admin-users-service";
import type { readAdminListing } from "@/features/admin-listings/use-admin-listing";

/**
 * Bundle 11, turn L4b (INC-554) — THE LAST CRUMB of two admin detail pages,
 * kept out of the first paint: the shell's breadcrumb loads this module only
 * on those pages (resilientLazy, D234 S3), so a marketplace visitor never downloads the
 * admin reads behind it. Each reads the page's own cached query (the same
 * keys the page fills), so no second request is made.
 *
 * Cursor bundle 6, decision 7 — a crumb shows what the page's own read filled and asks nothing
 * itself, so a staff session that has not used its second factor (the page's body is not mounted
 * behind the gate) makes no staff read here and draws no failure. lovable-lpw (INC-1788) — it
 * takes the key and the answer's type alone, never the read: the services' refusal words stay with
 * the staff pages (detail-keys.ts).
 */
function useFilled<T>(queryKey: readonly unknown[]): T | undefined {
  return useQuery<T>({ queryKey, enabled: false }).data;
}
type Read<F extends (...args: never[]) => Promise<unknown>> = Awaited<ReturnType<F>>;

/** D265 — current crumbs share the location row's raised segment. */
const CURRENT = BAND_CRUMB_CURRENT;

/**
 * A listing's page: its title, from the page's cached read. Bundle 18 turn 1
 * (D198) — on the listing's Edit (/admin/listings/<id>/edit) the crumb is a
 * link back to the listing's page and "Edit" follows it as the current segment.
 */
export function AdminListingCrumb({ listingId, link }: { listingId: string; link: boolean }) {
  const data = useFilled<Read<typeof readAdminListing>>(adminListingKey(listingId));
  if (link) {
    return (
      <BreadcrumbLink asChild className={BAND_CRUMB}>
        <Link
          to="/admin/listings/$listingId"
          params={{ listingId }}
          data-testid="breadcrumb-admin-listing"
          className={BAND_CRUMB}
          title={data?.listing.title}
        >
          <CutText text={data?.listing.title ?? "—"} />
        </Link>
      </BreadcrumbLink>
    );
  }
  return (
    <BreadcrumbPage
      data-testid="breadcrumb-admin-listing"
      className={CURRENT}
      title={data?.listing.title}
    >
      <CutText text={data?.listing.title ?? "—"} />
    </BreadcrumbPage>
  );
}

/** A language's strings page: the language's own name, from the roster's read. */
export function AdminLanguageCrumb({ code }: { code: string }) {
  const data = useFilled<readonly LanguageRow[]>(adminLanguagesKey);
  const row = (data ?? []).find((entry) => entry.code === code);
  return (
    <BreadcrumbPage data-testid="breadcrumb-admin-language" className={CURRENT}>
      <CutText text={row?.nameNative ?? code} />
    </BreadcrumbPage>
  );
}

/**
 * D234 S3 — the user and role crumbs moved here from the shell's breadcrumbs, so
 * the admin user and role reads (and the step-up service behind them) leave every
 * page's first download. The cut style is the shell's own current segment.
 */
const CURRENT_CUT = BAND_CRUMB_CURRENT;

/** U1d — the 4th admin crumb; reads the detail page's cached row. */
export function AdminUserCrumb({ userId }: { userId: string }) {
  const data = useFilled<Read<typeof getUser>>(adminUserDetailKey(userId));
  return (
    <BreadcrumbPage data-testid="breadcrumb-admin-user" className={CURRENT_CUT}>
      <CutText text={data?.displayName ?? "—"} />
    </BreadcrumbPage>
  );
}

/** U2 — the 4th admin crumb for a role; reads the detail page's cached row. */
export function AdminRoleCrumb({ roleId }: { roleId: string }) {
  const data = useFilled<Read<typeof getRole>>(adminRoleKey(roleId));
  return (
    <BreadcrumbPage data-testid="breadcrumb-admin-role" className={CURRENT_CUT}>
      <CutText text={data?.displayName ?? data?.name ?? "—"} />
    </BreadcrumbPage>
  );
}
