import { Button } from "@/components/ui/button";
import { CURRENT_PILL } from "@/components/shell/band-row";
import { CutText } from "@/components/ui/cut-text";
import { Link } from "@tanstack/react-router";
import {
  CircleUser,
  ClipboardList,
  House,
  LogIn,
  Plus,
  Shield,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import { useShell } from "@/components/shell-context";
import { isCurrentAt, panelOf } from "@/components/shell/menu-current";
import { feedRouteOf } from "@/features/categories/category-tree";
import { useMenuAt } from "@/components/shell/use-shown-pathname";
import { PRESSED } from "@/components/shell/menu-row";
import { useSwitchPanel } from "@/components/shell/use-switch-panel";
import { useI18n } from "@/i18n";
import type { MessageKey } from "@/i18n";
import { cn } from "@/lib/utils";
import { NAV_ALERT_FAILED_LABEL } from "@/components/shell/admin-nav-layer";
import { FailedMark } from "@/components/shell/failed-mark";
import { SignInLink } from "@/components/shell/sign-in-link";
import { useUnseenNotices } from "@/features/notices/use-unseen-notices";

const ITEM = `${PRESSED.bar} flex min-h-15 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring`;

/**
 * D271 (turn C2) / turn C fix 1 — each item is current on the chosen page (useMenuAt), signed in
 * or out. The section is the one rule's (panelOf, the frame's own): My listings on /my-listings
 * and the posting pages (INC-359), Account on /account and /settings, Admin on /admin. The bar
 * adds only its own two: Home on the feed (feedRouteOf) and Sign in on its page.
 */

function ItemBody({
  icon: Icon,
  label,
  emphasised = false,
  current = false,
}: {
  icon: LucideIcon;
  label: string;
  emphasised?: boolean;
  /** C2h.1 — the current item: its icon sits in the shared P-S3 current-item pill. */
  current?: boolean;
}): ReactNode {
  return (
    <>
      {emphasised ? (
        // Sage §11 (R6): a 40 px disc raised `--bar-rise` above the bar's top edge (+1 px, its resting inset), its ring the bar's surface.
        <span
          data-testid="bottom-bar-disc"
          className="inline-flex size-10 -translate-y-[calc(var(--bar-rise)+1px)] items-center justify-center rounded-full bg-primary text-primary-foreground shadow-disc"
        >
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
      ) : current ? (
        <span
          data-testid="bottom-bar-pill"
          className={cn("inline-flex h-8 w-14 items-center justify-center", CURRENT_PILL)}
        >
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
      ) : (
        <span
          className={cn(
            "inline-flex h-8 w-14 items-center justify-center rounded-full",
            PRESSED.barIcon,
          )}
        >
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
      )}
      <CutText className={cn(current && "font-bold text-nav-ink")} text={label} />
    </>
  );
}

/**
 * C2b — the phone bottom bar (below md only). The most-used destinations, at
 * most five, Post emphasised; it replaces the panel tabs and the top bar's
 * account picture / Sign in link, so nothing appears twice on a phone.
 * AppShell does not render it on the posting wizard.
 */
export function BottomBar() {
  const { t } = useI18n();
  const { auth, authLoading, signingOut } = useShell();
  const switchPanel = useSwitchPanel();
  const at = useMenuAt();
  const unseen = useUnseenNotices();

  // While the session is read, nothing — never the signed-out set flashing.
  if (authLoading) return null;

  const signedIn = auth.isAuthenticated && !signingOut;
  const panel = panelOf(at.pathname);
  const home = feedRouteOf(at.pathname) !== null;
  const myListings = panel === "my-listings";
  const account = panel === "account";
  const signInPage = isCurrentAt({ path: "/auth" }, at);
  const admin = panel === "admin";
  const tone = (current: boolean) =>
    current ? "text-primary" : "text-muted-foreground hover:text-foreground";
  const label = (key: MessageKey) => t(key);

  return (
    <nav
      data-testid="bottom-bar"
      data-chrome="bottom"
      aria-label={t("shell.panelLabel")}
      className="fixed inset-x-0 bottom-0 z-30 flex rounded-t-bar bg-card pb-[env(safe-area-inset-bottom)] shadow-bar-up md:hidden"
    >
      <Link
        to="/"
        data-testid="bottom-bar-home"
        data-tick=""
        // Home is the Marketplace panel: on "/" itself the route owns no
        // panel, so the choice is set too (the tab's own call).
        onClick={() => switchPanel("marketplace")}
        aria-label={label("nav.home")}
        aria-current={home ? "page" : undefined}
        className={cn(ITEM, tone(home))}
      >
        <ItemBody icon={House} label={label("nav.home")} current={home} />
      </Link>
      {signedIn ? (
        // The bar uses the short label, as Post does. The panel's name stays panel.myListings.
        <Button
          bare
          type="button"
          data-testid="bottom-bar-my-listings"
          data-tick=""
          aria-label={t("panel.myListingsShort")}
          aria-current={myListings ? "page" : undefined}
          onClick={() => switchPanel("my-listings")}
          className={cn(ITEM, tone(myListings))}
        >
          <ItemBody icon={ClipboardList} label={t("panel.myListingsShort")} current={myListings} />
        </Button>
      ) : null}
      <Link
        to="/post"
        data-testid="bottom-bar-post"
        data-tick=""
        aria-label={label("nav.postShort")}
        className={cn(ITEM, tone(false))}
      >
        <ItemBody icon={Plus} label={label("nav.postShort")} emphasised />
      </Link>
      {signedIn ? (
        <Link
          to="/account"
          data-testid="bottom-bar-account"
          data-tick=""
          aria-label={
            unseen?.kind === "failed"
              ? `${label("panel.account")} — ${t(NAV_ALERT_FAILED_LABEL)}`
              : label("panel.account")
          }
          aria-current={account ? "page" : undefined}
          className={cn(ITEM, "relative", tone(account))}
        >
          <ItemBody icon={CircleUser} label={label("panel.account")} current={account} />
          {unseen?.kind === "failed" ? (
            <FailedMark
              testId="bottom-bar-account-failed"
              reason={unseen.reason}
              diagnostic={unseen.diagnostic}
            />
          ) : unseen?.kind === "count" && unseen.count > 0 ? (
            // LB — the unseen dot (S6e.6): hidden from assistive reading; the pages carry the words.
            <span
              data-testid="bottom-bar-account-dot"
              aria-hidden="true"
              className="absolute top-2 start-1/2 ms-3 size-2.5 rounded-full bg-destructive"
            />
          ) : null}
        </Link>
      ) : (
        <SignInLink
          // D11 — Sign in brings the person back to the page they were on.
          data-testid="bottom-bar-sign-in"
          data-tick=""
          aria-label={label("auth.signIn")}
          aria-current={signInPage ? "page" : undefined}
          className={cn(ITEM, tone(signInPage))}
        >
          <ItemBody icon={LogIn} label={label("auth.signIn")} current={signInPage} />
        </SignInLink>
      )}
      {signedIn && auth.isAdmin ? (
        <Link
          to="/admin"
          data-testid="bottom-bar-admin"
          data-tick=""
          aria-label={label("panel.admin")}
          aria-current={admin ? "page" : undefined}
          className={cn(ITEM, tone(admin))}
        >
          <ItemBody icon={Shield} label={label("panel.admin")} current={admin} />
        </Link>
      ) : null}
    </nav>
  );
}

export default BottomBar;
