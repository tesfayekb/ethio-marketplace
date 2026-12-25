import { cleanup, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BAND_SEGMENT_CURRENT } from "@/components/shell/band-row";
import { ADMIN_GROUPS, ADMIN_SECTIONS, sectionGroupId } from "@/features/admin/sections";
import { doorAsks } from "@/features/permissions/use-may-call";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

const state = vi.hoisted(() => ({ permissions: [] as string[] }));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => i18nStandIn((key: string) => ownValue(en, key), "en"),
}));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({ permissions: state.permissions, loading: false, error: null }),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

import { INBOX_TABS, InboxTabs } from "./inbox-tabs";

/** Every permission any page of the area asks. */
const EVERY = [...new Set(INBOX_TABS.flatMap((tab) => doorAsks(tab.door)))];

beforeEach(() => {
  state.permissions = EVERY;
});
afterEach(cleanup);

describe("the staff Inbox's own navigation (lovable-lx2 part 2a)", () => {
  it("IBT-1 the group Inbox holds five sections right after Listings, each with its address, its door and its one line uf:A43.1", () => {
    const inbox = ADMIN_SECTIONS.filter((section) => sectionGroupId(section) === "inbox");
    expect(inbox.map((section) => [section.id, section.path, section.door])).toEqual([
      ["inbox", "/admin/inbox", "admin_cases"],
      ["inboxReports", "/admin/inbox/reports", "admin_standing_cases"],
      ["inboxDecisions", "/admin/inbox/decisions", "admin_account_decisions"],
      ["inboxConversations", "/admin/inbox/conversations", "admin_conversations"],
      ["inboxAnswers", "/admin/inbox/answers", "admin_desk_answers"],
    ]);
    expect(ownValue(en, ADMIN_GROUPS.inbox.titleKey)).toBe("Inbox");
    expect(inbox.map((section) => ownValue(en, section.titleKey))).toEqual([
      "Support",
      "Reports",
      "AI decisions",
      "Conversations",
      "Approved answers",
    ]);
    expect(inbox.map((section) => ownValue(en, section.bodyKey))).toEqual([
      "Letters from people. Take one, answer it, close it.",
      "Reports and repeated breaches that need a person's decision.",
      "What the AI decided by itself. Check it, and undo what is wrong.",
      "Who writes to whom. Reading one asks for a reason and is written down.",
      "Answers the Contact page shows and the AI assistant may give.",
    ]);
    // Right after the Listings group: the first section after the last Listings section.
    const ids = ADMIN_SECTIONS.map((section) => section.id);
    expect(ids.slice(ids.indexOf("screening") + 1, ids.indexOf("screening") + 6)).toEqual(
      inbox.map((section) => section.id),
    );
  });

  it("IBT-2 the row draws every page a person may open, the open one current, and Notifications last, a link to the page that stays where it is uf:A43.1", () => {
    render(<InboxTabs active="reports" />);
    const row = screen.getByRole("navigation", { name: "Inbox pages" });
    const links = within(row).getAllByRole("link");
    expect(links.map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
      ["Support", "/admin/inbox"],
      ["Reports", "/admin/inbox/reports"],
      ["AI decisions", "/admin/inbox/decisions"],
      ["Conversations", "/admin/inbox/conversations"],
      ["Approved answers", "/admin/inbox/answers"],
      ["Notifications", "/admin/safety/notices"],
    ]);
    const open = within(row).getByRole("link", { name: "Reports" });
    expect(open).toHaveAttribute("aria-current", "page");
    for (const name of BAND_SEGMENT_CURRENT.split(" ")) expect(open).toHaveClass(name);
    expect(within(row).getByRole("link", { name: "Support" })).not.toHaveAttribute("aria-current");
    expect(screen.getByTestId("inbox-purpose")).toHaveTextContent(
      "Reports and repeated breaches that need a person's decision.",
    );
    expect(open).toHaveAttribute(
      "title",
      "Reports and repeated breaches that need a person's decision.",
    );
  });

  it("IBT-3 each link is drawn by its own page's door: any one desk's reader draws Support, and no other permission does uf:A43.1", () => {
    for (const tab of INBOX_TABS)
      for (const one of doorAsks(tab.door)) {
        // The page's own permission beside one other page's, so a row is drawn.
        const second = tab.id === "answers" ? "conversations:view" : "support:answers";
        state.permissions = [one, second];
        render(<InboxTabs active={tab.id} />);
        const drawn = within(screen.getByTestId("inbox-tabs"))
          .getAllByRole("link")
          .map((link) => link.getAttribute("data-testid"));
        expect(drawn, `${tab.id} ${one}`).toContain(`inbox-tab-${tab.id}`);
        // Exactly the pages whose door asks one of the two held (Reports and AI decisions share
        // the standing desk's reader), read from the manifest, and no other.
        expect(drawn, `${tab.id} ${one}`).toEqual(
          INBOX_TABS.filter((other) =>
            doorAsks(other.door).some((asked) => asked === one || asked === second),
          ).map((other) => `inbox-tab-${other.id}`),
        );
        cleanup();
      }
    state.permissions = [
      "support:work",
      "admin_panel:access",
      "conversations:view",
      "support:answers",
    ];
    render(<InboxTabs active="conversations" />);
    expect(screen.queryByTestId("inbox-tab-support")).toBeNull();
  });

  it("IBT-4 one available page draws no row and still says what the page is for uf:A43.1", () => {
    state.permissions = ["conversations:view"];
    render(<InboxTabs active="conversations" />);
    expect(screen.queryByTestId("inbox-tabs")).toBeNull();
    expect(screen.getByTestId("inbox-purpose")).toHaveTextContent(
      "Who writes to whom. Reading one asks for a reason and is written down.",
    );
  });
});
