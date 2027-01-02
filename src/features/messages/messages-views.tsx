import { Link } from "@tanstack/react-router";

import { VIEW_LINK_ACTIVE } from "@/components/shell/menu-current";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";

/** The Seller Centre's Messages page shows one of two views; the address says which. */
export type MessagesView = "messages" | "questions";

/**
 * lovable-lx2 part 1 (DEC-672) — THE SELLER CENTRE'S TWO VIEWS, under the page's title: Messages
 * (the conversations) and Questions (what buyers asked in public, waiting for an answer). Each is
 * a link, so the address names the view (`?view=questions`) and a notice can lead there.
 */
export function MessagesViews({ current }: { current: MessagesView }) {
  const { t } = useI18n();
  return (
    <nav
      aria-label={t("nav.messages")}
      data-testid="messages-views"
      className="mt-4 flex min-w-0 flex-wrap gap-2"
    >
      <Button asChild variant={current === "messages" ? "default" : "outline"} size="touch">
        <Link
          to="/my-listings/messages"
          activeOptions={VIEW_LINK_ACTIVE}
          aria-current={current === "messages" ? "page" : undefined}
          data-testid="messages-view-messages"
        >
          {t("nav.messages")}
        </Link>
      </Button>
      <Button asChild variant={current === "questions" ? "default" : "outline"} size="touch">
        <Link
          to="/my-listings/messages"
          search={{ view: "questions" }}
          activeOptions={VIEW_LINK_ACTIVE}
          aria-current={current === "questions" ? "page" : undefined}
          data-testid="messages-view-questions"
        >
          {t("messages.view.questions")}
        </Link>
      </Button>
    </nav>
  );
}

export default MessagesViews;
