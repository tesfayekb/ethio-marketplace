import { cleanup, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

const state = vi.hoisted(() => ({ language: "en" }));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () =>
    i18nStandIn((key) => ownValue(state.language === "en" ? en : am, key), state.language),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({
    to,
    search: _search,
    children,
    ...rest
  }: {
    to: string;
    search?: unknown;
    children: ReactNode;
  }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

import { ConversationRowLink } from "./conversation-row";
import type { ConversationRow } from "./messages-service";

/** One inbox row, the keys the conversation reader hands the list: no real person's values. */
const row: ConversationRow = {
  conversation: "scratch-conversation",
  listing: "scratch-ad",
  title: "Scratch ad",
  otherName: null,
  lastMessageAt: null,
  unread: 0,
  archived: false,
};
afterEach(cleanup);

describe("the shop conversation's assignee (lovable-lx6 item 8)", () => {
  it("MSG-U8 the door's fact says You, even without an assignee name, in either shop scope and both languages; another assignee keeps their name and nobody's says so uf:S25.16", () => {
    for (const language of ["en", "am"]) {
      state.language = language;
      const words = language === "en" ? en : am;
      for (const who of [undefined, "mine"] as const) {
        for (const assignee of [null, "Scratch member"]) {
          render(
            <ConversationRowLink
              row={{ ...row, assignee, assignedToMe: true }}
              to="/my-listings/messages"
              current={false}
              search={who === undefined ? {} : { who }}
            />,
          );
          expect(screen.getByTestId("conversation-row-assignee").textContent).toBe(
            ownValue(words, "shop.messages.you"),
          );
          cleanup();
        }
        render(
          <ConversationRowLink
            row={{ ...row, assignee: "Scratch member" }}
            to="/my-listings/messages"
            current={false}
            search={who === undefined ? {} : { who }}
          />,
        );
        expect(screen.getByTestId("conversation-row-assignee").textContent).toBe(
          (ownValue(words, "shop.messages.with") ?? "").replace("{name}", "Scratch member"),
        );
        cleanup();
        render(
          <ConversationRowLink
            row={{ ...row, assignee: null }}
            to="/my-listings/messages"
            current={false}
          />,
        );
        expect(screen.getByTestId("conversation-row-assignee").textContent).toBe(
          ownValue(words, "shop.messages.nobody"),
        );
        cleanup();
      }
    }
  });
});
