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

import { HELD } from "./inbox-fixture";
import { HELP_TABS, InboxTabs, REPORTS_TABS } from "./inbox-tabs";

/** Every page of both rows (Notifications, which closes each row, is the Admin panel's own). */
const PAGES = [...HELP_TABS, ...REPORTS_TABS].filter((tab) => tab.id !== "notifications");
/** Every permission any page of the two rows asks. */
const EVERY = [...new Set([...HELP_TABS, ...REPORTS_TABS].flatMap((tab) => doorAsks(tab.door)))];
/** The row a page stands in. */
const rowOf = (id: string) =>
  REPORTS_TABS.some((tab) => tab.id === id && tab.id !== "notifications")
    ? REPORTS_TABS
    : HELP_TABS;

beforeEach(() => {
  state.permissions = EVERY;
});
afterEach(cleanup);

describe("Help's and Reports' own navigation (lovable-lx2 part 2a; lovable-lx6, item 0)", () => {
  it("IBT-1 the group Help holds the help requests and the Help answers right after Listings, the group Reports the reports, the AI's decisions and the conversations right after it, each with its address, its door and its one line uf:A43.1", () => {
    const of = (group: string) =>
      ADMIN_SECTIONS.filter((section) => sectionGroupId(section) === group);
    const help = of("inbox");
    const reports = of("reports");
    expect(help.map((section) => [section.id, section.path, section.door])).toEqual([
      ["inbox", "/admin/inbox", "admin_cases"],
      ["inboxAnswers", "/admin/inbox/answers", "admin_desk_answers"],
      ["inboxDrafts", "/admin/inbox/drafts", "admin_desk_drafts"],
    ]);
    expect(reports.map((section) => [section.id, section.path, section.door])).toEqual([
      ["inboxReports", "/admin/inbox/reports", "admin_standing_cases"],
      ["inboxDecisions", "/admin/inbox/decisions", "admin_account_decisions"],
      ["inboxConversations", "/admin/inbox/conversations", "admin_conversations"],
      ["inboxHolds", "/admin/inbox/holds", "admin_holds"],
    ]);
    expect(ownValue(en, ADMIN_GROUPS.inbox.titleKey)).toBe("Help");
    expect(ownValue(en, ADMIN_GROUPS.reports.titleKey)).toBe("Reports");
    expect(help.map((section) => ownValue(en, section.titleKey))).toEqual([
      "Help requests",
      "Help answers",
      "Drafted answers",
    ]);
    expect(reports.map((section) => ownValue(en, section.titleKey))).toEqual([
      "Reports",
      "AI decisions",
      "Conversations",
      "Holds",
    ]);
    expect([...help, ...reports].map((section) => ownValue(en, section.bodyKey))).toEqual([
      "Help requests from people. Take one, answer it, close it.",
      "Help answers and topics, in every language of the site.",
      ownValue(en, "admin.section.inboxDrafts.body"),
      "Reports and repeated breaches that need a person's decision.",
      "What the AI decided by itself. Check it, and undo what is wrong.",
      "Who writes to whom. Reading one asks for a reason and is written down.",
      ownValue(en, "admin.section.inboxHolds.body"),
    ]);
    // Right after the Listings group, Help and then Reports, before AI and safety.
    const ids = ADMIN_SECTIONS.map((section) => section.id);
    expect(ids.slice(ids.indexOf("screening") + 1, ids.indexOf("safety"))).toEqual(
      [...help, ...reports].map((section) => section.id),
    );
  });

  it("IBT-2 a row draws every page of its group a person may open, the open one current, and Notifications last, a link to the page that stays where it is uf:A43.1 uf:A50.1", () => {
    const first = render(<InboxTabs active="reports" />);
    const row = screen.getByRole("navigation", { name: "Reports pages" });
    const links = within(row).getAllByRole("link");
    expect(links.map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
      ["Reports", "/admin/inbox/reports"],
      ["AI decisions", "/admin/inbox/decisions"],
      ["Conversations", "/admin/inbox/conversations"],
      ["Holds", "/admin/inbox/holds"],
      ["Notifications", "/admin/safety/notices"],
    ]);
    const open = within(row).getByRole("link", { name: "Reports" });
    expect(open).toHaveAttribute("aria-current", "page");
    for (const name of BAND_SEGMENT_CURRENT.split(" ")) expect(open).toHaveClass(name);
    expect(within(row).getByRole("link", { name: "AI decisions" })).not.toHaveAttribute(
      "aria-current",
    );
    expect(screen.getByTestId("inbox-purpose")).toHaveTextContent(
      "Reports and repeated breaches that need a person's decision.",
    );
    expect(open).toHaveAttribute(
      "title",
      "Reports and repeated breaches that need a person's decision.",
    );
    first.unmount();
    render(<InboxTabs active="answers" />);
    const help = screen.getByRole("navigation", { name: "Help pages" });
    expect(
      within(help)
        .getAllByRole("link")
        .map((link) => [link.textContent, link.getAttribute("href")]),
    ).toEqual([
      ["Help requests", "/admin/inbox"],
      ["Help answers", "/admin/inbox/answers"],
      ["Drafted answers", "/admin/inbox/drafts"],
      ["Notifications", "/admin/safety/notices"],
    ]);
    expect(within(help).getByRole("link", { name: "Help answers" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByTestId("inbox-purpose")).toHaveTextContent(
      "Help answers and topics, in every language of the site.",
    );
  });

  it("IBT-3 each link is drawn by its own page's door: any one desk's reader draws Help requests, and no other permission does uf:A43.1", () => {
    for (const tab of PAGES)
      for (const one of doorAsks(tab.door)) {
        // The page's own permission beside the notices' reader, so its row is drawn.
        const second = HELD.screeningView;
        state.permissions = [one, second];
        render(<InboxTabs active={tab.id} />);
        const drawn = within(screen.getByTestId("inbox-tabs"))
          .getAllByRole("link")
          .map((link) => link.getAttribute("data-testid"));
        expect(drawn, `${tab.id} ${one}`).toContain(`inbox-tab-${tab.id}`);
        // Exactly the pages of its row whose door asks one of the two held (Reports and AI
        // decisions share the standing desk's reader), read from the manifest, and no other.
        expect(drawn, `${tab.id} ${one}`).toEqual(
          rowOf(tab.id)
            .filter((other) =>
              doorAsks(other.door).some((asked) => asked === one || asked === second),
            )
            .map((other) => `inbox-tab-${other.id}`),
        );
        cleanup();
      }
    state.permissions = [HELD.supportWork, HELD.panel, HELD.answers, HELD.screeningView];
    render(<InboxTabs active="answers" />);
    expect(screen.queryByTestId("inbox-tab-support")).toBeNull();
  });

  it("IBT-4 one available page draws no row and still says what the page is for uf:A43.1", () => {
    state.permissions = [HELD.conversationsView];
    render(<InboxTabs active="conversations" />);
    expect(screen.queryByTestId("inbox-tabs")).toBeNull();
    expect(screen.getByTestId("inbox-purpose")).toHaveTextContent(
      "Who writes to whom. Reading one asks for a reason and is written down.",
    );
  });
});
