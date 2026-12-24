import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";
import { PROVIDER_ERRORS } from "@/test/provider-errors";

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key), "en"), language: "en" }),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

import { ContactChannels, ContactRefusalLine } from "./contact-channels";
import { readListingMessaging } from "./listing-messaging";

const rpc = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase-door", () => ({ rpc: (name: string, args?: unknown) => rpc(name, args) }));

describe("the one list of a seller's contact channels, and a refused reveal's line (LX1 part 2)", () => {
  it("CCH-1 each channel is a row with its name; before the reveal no value; revealed, a phone is a call link, Telegram and WhatsApp open in a new tab, by the ids the place gives", () => {
    const list = (revealed: Parameters<typeof ContactChannels>[0]["revealed"]) => (
      <ContactChannels
        channels={["phone", "telegram", "whatsapp"]}
        revealed={revealed}
        whatsappText="About your ad"
        ink="text-primary"
        rowTestId="listing-detail-channel"
        idPrefix="listing-contact"
      />
    );
    const view = render(list(null));
    const rows = screen.getAllByTestId("listing-detail-channel");
    expect(rows.map((row) => row.getAttribute("data-channel"))).toEqual([
      "phone",
      "telegram",
      "whatsapp",
    ]);
    expect(
      screen.getAllByTestId("listing-detail-channel-label").map((label) => label.textContent),
    ).toEqual([
      en["post.who.channel.phone"],
      en["post.who.channel.telegram"],
      en["post.who.channel.whatsapp"],
    ]);
    expect(screen.queryByTestId("listing-contact-phone")).toBeNull();
    view.rerender(list({ phone: "+251911000000", telegram: "@abebe", whatsapp: "+251922000000" }));
    expect(screen.getByTestId("listing-contact-phone")).toHaveAttribute(
      "href",
      "tel:+251911000000",
    );
    expect(screen.getByTestId("listing-contact-telegram")).toHaveAttribute("target", "_blank");
    expect(screen.getByTestId("listing-contact-whatsapp")).toHaveAttribute(
      "href",
      "https://wa.me/251922000000?text=About%20your%20ad",
    );
  });

  it("CCH-2 the block's refusal line reads each reason through the contact family: the viewer's own strike holding contacts says so and links to Account; no other reason carries a link uf:S2.31", () => {
    for (const [reason, words] of [
      ["contactHeld", en["adPage.contact.held"]],
      ["sellersCapReached", en["adPage.contact.sellersCap"]],
      ["rateLimited", en["adPage.contact.rateLimited"]],
      ["listingNotAvailable", en["failure.gone"]],
      ["paused", en["adPage.contact.paused"]],
      ["failed", en["adPage.contact.failed"]],
    ] as const) {
      const { unmount } = render(
        <ContactRefusalLine state={{ kind: "refused", reason }} testid="listing-contact-refusal" />,
      );
      const line = screen.getByTestId("listing-contact-refusal");
      expect(line).toHaveTextContent(words);
      const links = within(line).queryAllByRole("link");
      if (reason === "contactHeld") {
        expect(links.map((link) => link.getAttribute("href"))).toEqual(["/account"]);
        expect(links[0]).toHaveTextContent("See your account standing");
      } else expect(links).toEqual([]);
      unmount();
    }
  });

  it("CCH-3 readListingMessaging asks listing_messaging by the ad's public id: a visitor's answer carries no own and no conversation; a signed-in caller's carries both; an answer out of shape and a failed call are typed failures", async () => {
    // the door's answer also holds the away end and the closing code, which this read does not take
    const rest = { away_until: null, closed: null };
    rpc.mockResolvedValue({ data: { open: true, ...rest }, error: null });
    expect(await readListingMessaging("ab12cd34ef")).toEqual({
      open: true,
      own: false,
      conversation: null,
    });
    expect(rpc).toHaveBeenLastCalledWith("listing_messaging", { p_listing: "ab12cd34ef" });
    rpc.mockResolvedValue({
      data: {
        open: true,
        own: false,
        conversation: "11111111-1111-4111-8111-111111111111",
        ...rest,
      },
      error: null,
    });
    expect((await readListingMessaging("ab12cd34ef")).conversation).toBe(
      "11111111-1111-4111-8111-111111111111",
    );
    rpc.mockResolvedValue({
      data: { open: false, own: true, conversation: null, away_until: null, closed: "blocked" },
      error: null,
    });
    expect(await readListingMessaging("ab12cd34ef")).toEqual({
      open: false,
      own: true,
      conversation: null,
    });
    for (const data of [null, {}, { open: "yes" }, { open: true, conversation: 7 }]) {
      rpc.mockResolvedValue({ data, error: null });
      await expect(readListingMessaging("ab12cd34ef")).rejects.toMatchObject({
        failure: { class: "malformed" },
      });
    }
    rpc.mockResolvedValue({
      data: null,
      error: { message: PROVIDER_ERRORS.TypeError.message, code: "" },
    });
    await expect(readListingMessaging("ab12cd34ef")).rejects.toBeInstanceOf(Error);
  });
});
