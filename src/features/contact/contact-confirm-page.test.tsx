import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * lovable-lx2 part 2b (INC-1734) — the page a confirmation link opens (S27.1 to S27.4): the real
 * page; the confirm call and the router are the seams.
 */
const service = vi.hoisted(() => ({ confirmAddress: vi.fn() }));
const router = vi.hoisted(() => ({ navigate: vi.fn() }));

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  // The Amharic of this part's keys lands after it (ruling 1): these tests draw English.
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key), "en"), language: "en" }),
}));
vi.mock("./contact-service", async (original) => ({
  ...(await original<typeof import("./contact-service")>()),
  ...service,
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useNavigate: () => router.navigate,
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

import { ContactConfirmPage } from "./contact-confirm-page";

const TOKEN = "aB0_-scratch-token";
const DONE =
  "Thank you. If the link was still good, your address is confirmed and we can answer you.";

beforeEach(() => {
  service.confirmAddress.mockReset().mockResolvedValue(undefined);
  router.navigate.mockReset();
});

describe("the confirm page (lovable-lx2 part 2b, INC-1734)", () => {
  it("CCF-1 opening the page changes nothing: no call is made, the token leaves the address bar once, and the page carries no link of its own uf:S27.1", async () => {
    render(<ContactConfirmPage token={TOKEN} />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Confirm your e-mail address" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Confirm" })).toBeEnabled();
    await waitFor(() => expect(router.navigate).toHaveBeenCalledTimes(1));
    expect(router.navigate).toHaveBeenCalledWith({
      to: "/contact/confirm",
      search: {},
      replace: true,
    });
    expect(service.confirmAddress).not.toHaveBeenCalled();
    expect(screen.queryAllByRole("link")).toEqual([]);
    expect(document.body.textContent).not.toContain(TOKEN);
  });

  it("CCF-2 Confirm sends the token the page kept, once, also after the address lost it; the answer is the same sentence for every token uf:S27.2", async () => {
    const { rerender } = render(<ContactConfirmPage token={TOKEN} />);
    // The address bar no longer names the token: the page still holds it.
    rerender(<ContactConfirmPage />);
    const button = screen.getByRole("button", { name: "Confirm" });
    fireEvent.click(button);
    fireEvent.click(button);
    expect(await screen.findByTestId("contact-confirm-done")).toHaveTextContent(DONE);
    expect(service.confirmAddress).toHaveBeenCalledTimes(1);
    expect(service.confirmAddress).toHaveBeenCalledWith(TOKEN);
    expect(screen.queryByRole("button", { name: "Confirm" })).toBeNull();
    expect(screen.queryAllByRole("link")).toEqual([]);
  });

  it("CCF-3 a call that did not arrive says so with Try again, which sends the same token uf:S27.3", async () => {
    service.confirmAddress.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    render(<ContactConfirmPage token={TOKEN} />);
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    const failed = await screen.findByTestId("contact-confirm-failed");
    expect(failed).toHaveTextContent("Your address could not be confirmed.");
    expect(screen.queryByTestId("contact-confirm-done")).toBeNull();
    fireEvent.click(await screen.findByTestId("contact-confirm-failed-retry"));
    expect(await screen.findByTestId("contact-confirm-done")).toHaveTextContent(DONE);
    expect(service.confirmAddress.mock.calls).toEqual([[TOKEN], [TOKEN]]);
  });

  it("CCF-4 with no token there is nothing to confirm: the page says so, offers no button and calls nothing uf:S27.4", () => {
    render(<ContactConfirmPage />);
    expect(screen.getByTestId("contact-confirm-none")).toHaveTextContent(
      "This link is not complete. Open the link in our e-mail again.",
    );
    expect(screen.queryByRole("button", { name: "Confirm" })).toBeNull();
    expect(router.navigate).not.toHaveBeenCalled();
    expect(service.confirmAddress).not.toHaveBeenCalled();
  });
});
