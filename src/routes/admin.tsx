import { pageHead } from "@/lib/page-head";
import { createFileRoute, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";

import { useShownPathname } from "@/components/shell/use-shown-pathname";
import { Suspense, useEffect, useState } from "react";

import { useShell } from "@/components/shell-context";
import { FailureNotice } from "@/components/shell/failure-notice";
import { sectionAt } from "@/components/shell/admin-nav-layer";
import { AdminShellProvider } from "@/features/admin/admin-shell-provider";
import { ADMIN_NAV_LAYER } from "@/features/admin/nav-layer";
import { LazyStaffFactorGate } from "@/features/auth/mfa/staff-factor-gate-lazy";
import { actsKeyOf, mayOpenPage } from "@/features/permissions/route-acts";
import { ADMIN_PANEL_PERMISSION } from "@/features/permissions/service";
import { usePermissions } from "@/features/permissions/usePermissions";
import { useI18n } from "@/i18n";
import { SIGN_OUT_LANDING } from "@/lib/sign-out-landing";

/**
 * The admin LAYOUT (Phase U0). This route file IS the admin chunk: it is the
 * only place outside src/features/permissions that may import the permission
 * seam (scripts/check-browse-imports.sh), so it reads permissions once — the
 * same cached read the shell already made — and hands them to the section tree
 * through AdminShellProvider.
 *
 * Gate semantics: REDIRECT, never a dead-end "denied" page. Law F3 — this is
 * UI convenience; every admin action is independently enforced by RLS /
 * has_permission on the server.
 */
export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      ...pageHead(
        "head.site.pattern.title",
        "head.admin.panel.description",
        "panel.admin",
        null,
        "Admin — ethio.com",
        "Administration panel for ethio.com staff.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  // DEC-258 — the admin screens show the admin and member strings layers; the
  // shell's gate loads both before this layout draws. INC-1042 — and the admin
  // navigation layer (src/components/shell/admin-nav-layer.ts).
  staticData: { strings: ["admin", "member"], adminNav: true },
  component: AdminGate,
});

/** What the layout draws while a read or a download settles. */
function AdminChecking() {
  const { t } = useI18n();
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-40 items-center justify-center text-sm text-muted-foreground"
    >
      {t("admin.loading")}
    </div>
  );
}

function AdminGate() {
  const navigate = useNavigate();
  const { user, authLoading } = useShell();
  const { permissions, loading, error, retry } = usePermissions({ enabled: user !== null });
  const pending = authLoading || loading;

  // INC-581 — the admin section follows the page the body shows. INC-1042 — read from
  // the admin navigation layer, so this layout's chunk carries the layer: the router
  // loads it before the shell's crumbs and rail draw an admin page.
  const pathname = useShownPathname();
  const section = sectionAt(ADMIN_NAV_LAYER.sections, pathname);

  /**
   * U0j (INC-072) — LIVE guard, not a mount check. `user` comes from the
   * shell's onAuthStateChange subscription, so a sign-out in this tab, in
   * another tab, or a token expiry flips it to null and the admin body is
   * replaced by the marketplace at once. Law F3: UI convenience only; RLS /
   * has_permission remain the authority.
   */
  const signedOut = !authLoading && user === null;
  /**
   * INC-1345 — a permission read that FAILED, with no grant held, is a failure to say, never "no
   * access": the gate draws the notice with a Retry and sends no one away. A read that fails while
   * grants are held keeps them (React Query keeps the data), so the staff body draws as before.
   * Law F3: the server's has_permission stays the authority for every call.
   */
  const readFailed = !signedOut && error !== null && permissions.length === 0;
  const allowed = !signedOut && permissions.includes(ADMIN_PANEL_PERMISSION);
  /**
   * INC-1363 — the acts the shown page declares (`staticData.acts`, route-acts.ts): the committed
   * matches are the page the body shows, as the section's pathname is (INC-581).
   */
  const actsKey = useRouterState({
    select: (state) => actsKeyOf(state.matches.map((match) => match.staticData)),
  });
  /**
   * Deep-link guard: the section route resolves only with its permission, and a page that
   * declares acts only when the viewer may call one of them (INC-1363) — a page they could not
   * save anything on is turned away as a section they may not see is, with the same notice.
   */
  const sectionAllowed =
    (section === null || permissions.includes(section.permission)) &&
    mayOpenPage(actsKey, permissions);
  const [accessDenied, setAccessDenied] = useState(false);

  useEffect(() => {
    if (pending || readFailed) return;
    if (!allowed) {
      // The landing is shared by design (DEC-279, turn C2's ruling 1): a signed-out visitor and a
      // signed-in one without the admin permission go to the same page — if the sign-out landing
      // ever moves, a signed-out visitor on /admin must follow it.
      void navigate({ to: SIGN_OUT_LANDING, replace: true });
      return;
    }
    if (!sectionAllowed) {
      setAccessDenied(true);
      void navigate({ to: "/admin", replace: true });
    }
  }, [allowed, sectionAllowed, pending, readFailed, navigate]);

  /** Clear the notice once the user moves on to a section they may see. */
  useEffect(() => {
    if (section !== null && sectionAllowed) setAccessDenied(false);
  }, [section, sectionAllowed]);

  if (!pending && readFailed) {
    return (
      <div className="min-w-0 p-4">
        <FailureNotice error={error} testid="admin-permissions-failed" onRetry={retry} />
      </div>
    );
  }

  // No flash of sections while the permission read settles.
  if (pending || signedOut || !allowed || !sectionAllowed) return <AdminChecking />;

  return (
    <AdminShellProvider permissions={permissions} accessDenied={accessDenied}>
      {/* U0b (INC-069): section navigation lives in the SHELL rail/drawer like
          every sibling panel — this route renders only the section body. */}
      {/* DEC-434, DEC-451 — a staff screen draws only for an account with a verified second factor, in
          a session that used it; before that the gate draws its setup or its code prompt, and the
          body below does not mount (so no staff read starts). The server's door_context and
          has_permission remain the authority. */}
      <Suspense fallback={<AdminChecking />}>
        <LazyStaffFactorGate>
          <div data-testid="admin-panel-root" className="min-w-0">
            <Outlet />
          </div>
        </LazyStaffFactorGate>
      </Suspense>
    </AdminShellProvider>
  );
}
