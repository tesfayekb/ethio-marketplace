import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import type { ReactNode } from "react";
import { beforeEach, expect, it, vi } from "vitest";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { StepUpCancelled, StepUpUnavailable } from "@/features/auth/mfa/mfa-service";
import { readFailed } from "@/lib/reader-failure";
import { i18nStandIn } from "@/test/i18n-stand-in";
const service = vi.hoisted(() => ({
  readMyShops: vi.fn(),
  openShop: vi.fn(),
  makeJoinCode: vi.fn(),
  readShopMembers: vi.fn(),
  readShopActivity: vi.fn(),
  previewShopMember: vi.fn(),
  addShopMember: vi.fn(),
  setShopMemberRole: vi.fn(),
  removeShopMember: vi.fn(),
  leaveShop: vi.fn(),
  setShopState: vi.fn(),
}));
const navigate = vi.hoisted(() => vi.fn());
type Guard = (action: () => unknown) => Promise<unknown>;
const gate = vi.hoisted(() => ({ guard: vi.fn<Guard>() }));
vi.mock("@/features/auth/mfa/step-up-gate", () => ({
  StepUpGate: ({ children }: { children: (guard: Guard) => ReactNode }) => children(gate.guard),
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key), "en"), language: "en" }),
}));
vi.mock("./shops-service", async (original) => ({
  ...(await original<typeof import("./shops-service")>()),
  ...service,
}));
const publicName = vi.hoisted(() => vi.fn());
vi.mock("@/features/seller/seller-review", () => ({ readPublicName: publicName }));

vi.mock("@/components/layout/page-shell", () => ({
  PageShell: ({ children, ...rest }: { children: ReactNode }) => <main {...rest}>{children}</main>,
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useNavigate: () => navigate,
  Link: ({
    to,
    hash,
    search,
    children,
    ...rest
  }: {
    to: string;
    hash?: string;
    search?: Record<string, string>;
    children: ReactNode;
  }) => (
    <a
      href={to + (search ? `?${new URLSearchParams(search)}` : "") + (hash ? `#${hash}` : "")}
      {...rest}
    >
      {children}
    </a>
  ),
}));
import { ShopPage } from "./shop-page";
import { ShopSection } from "@/features/notices/shop-section";
import { ShopFailure } from "./shop-failure";
const shop = {
  id: "s",
  name: "Mekdes",
  role: "owner",
  state: "open",
  rights: ["members", "messages"],
  unread: 0,
};
const people = [
  { member: "a", name: "Mekdes", role: "owner", me: true, since: "2026-12-25" },
  { member: "b", name: "Hanna", role: "agent", me: false, since: "2026-12-25" },
];
function draw(node: ReactNode = <ShopPage />) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{node}</QueryClientProvider>);
}
beforeEach(() => {
  publicName.mockReset().mockResolvedValue("Mekdes");
  for (const call of Object.values(service)) call.mockReset().mockResolvedValue(undefined);
  service.readMyShops.mockResolvedValue({ rows: [], can_open: false });
  service.readShopMembers.mockResolvedValue(people);
  service.readShopActivity.mockResolvedValue({ items: [], next: null });
  navigate.mockReset();
  // the gate with the code given: it runs what it is handed
  gate.guard.mockReset().mockImplementation(async (action) => action());
});
for (const width of [360, 768, 1280])
  it(`SHP-U1 ${width}: no shop with/without can_open and the settings entry uf:S29.1 uf:S23.11`, async () => {
    Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
    const a = draw();
    await screen.findByRole("heading", { name: "Join a shop" });
    expect(screen.queryByTestId("shop-open")).toBeNull();
    a.unmount();
    service.readMyShops.mockResolvedValue({ rows: [], can_open: true });
    const b = draw();
    await screen.findByRole("button", { name: "Open my shop" });
    expect(screen.getByTestId("shop-open")).toHaveTextContent("Mekdes");
    fireEvent.click(screen.getByRole("button", { name: "Open my shop" }));
    await waitFor(() => expect(service.openShop).toHaveBeenCalledTimes(1));
    b.unmount();
    const c = draw(<ShopSection />);
    expect(await screen.findByRole("link", { name: "Open shop page" })).toHaveAttribute(
      "href",
      "/my-listings/shop",
    );
    c.unmount();
    service.readMyShops.mockResolvedValue({ rows: [], can_open: false });
    draw(<ShopSection />);
    await waitFor(() => expect(service.readMyShops).toHaveBeenCalled());
    expect(screen.queryByTestId("seller-settings-shop")).toBeNull();
  });
it("SHP-U2 made, copied, replaced and refused codes stay out of Query uf:S29.2", async () => {
  const copy = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: copy } });
  service.makeJoinCode
    .mockResolvedValueOnce({ code: "ABCDEFGH", ends_at: "2026-12-26T00:00:00Z" })
    .mockResolvedValueOnce({ code: "JKLMNPQR", ends_at: "2026-12-26T00:00:00Z" })
    .mockRejectedValueOnce(readFailed({ message: "noPublicName" }));
  draw();
  fireEvent.click(await screen.findByRole("button", { name: "Get a code" }));
  expect(await screen.findByTestId("shop-code")).toHaveTextContent("ABCD EFGH");
  fireEvent.click(screen.getByRole("button", { name: "Copy code" }));
  await waitFor(() => expect(copy).toHaveBeenCalledWith("ABCDEFGH"));
  expect(await screen.findByRole("status")).toHaveTextContent("Code copied.");
  // A browser that refuses the clipboard: the code stays, with the way to copy it by hand.
  copy.mockRejectedValueOnce(new DOMException("Write permission denied.", "NotAllowedError"));
  fireEvent.click(screen.getByRole("button", { name: "Copy code" }));
  await waitFor(() =>
    expect(screen.getByTestId("shop-code-copied")).toHaveTextContent(en["shop.join.copyFailed"]),
  );
  expect(screen.getByTestId("shop-code")).toHaveTextContent("ABCD EFGH");
  fireEvent.click(screen.getByRole("button", { name: "Get a new code" }));
  await waitFor(() => expect(screen.getByTestId("shop-code")).toHaveTextContent("JKLM NPQR"));
  fireEvent.click(screen.getByRole("button", { name: "Get a new code" }));
  expect(await screen.findByTestId("shop-code-failed")).toHaveTextContent(
    en["messages.refused.noPublicName"],
  );
  expect(screen.queryByTestId("shop-code")).toBeNull();
  expect(screen.getByRole("link", { name: "Set public name" })).toHaveAttribute(
    "href",
    "/settings",
  );
});
for (const role of ["owner", "manager", "agent"])
  for (const state of ["open", "closed", "suspended"])
    it(`SHP-U3 ${role}, ${state}: rights and state uf:S29.3 uf:S29.7`, async () => {
      service.readShopMembers.mockResolvedValue(
        people.map((person, index) => ({
          ...person,
          role: index === 1 && role !== "owner" ? role : person.role,
          me: role === "owner" ? index === 0 : index === 1,
        })),
      );
      service.readMyShops.mockResolvedValue({
        rows: [{ ...shop, role, state, rights: role === "owner" ? shop.rights : ["messages"] }],
        can_open: false,
      });
      draw();
      const card = await screen.findByTestId("shop-card");
      expect(card).toHaveTextContent(
        state === "open" ? "Open" : state === "closed" ? "Closed" : "Suspended",
      );
      await waitFor(() => expect(screen.getAllByTestId("shop-member")).toHaveLength(2));
      expect(screen.getByRole("link", { name: "Open its messages" })).toHaveAttribute(
        "href",
        "/my-listings/messages?shop=s",
      );
      if (role === "owner") {
        expect(screen.getByTestId("shop-add-person")).toBeVisible();
        expect(screen.queryByTestId("shop-leave")).toBeNull();
        expect(screen.queryByTestId("shop-state-change") === null).toBe(state === "suspended");
      } else {
        expect(screen.queryByTestId("shop-add-person")).toBeNull();
        expect(screen.queryByTestId("shop-state-change")).toBeNull();
        expect(screen.queryByTestId("shop-activity")).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: "Leave this shop" }));
        await screen.findByTestId("shop-confirm");
        expect(service.leaveShop).not.toHaveBeenCalled();
        fireEvent.click(screen.getByTestId("shop-confirm-yes"));
        await waitFor(() => expect(service.leaveShop).toHaveBeenCalledWith("s"));
      }
    });
it("SHP-U4 check and add retain the code on refusal; member second factor names the person uf:S29.4", async () => {
  service.readMyShops.mockResolvedValue({ rows: [shop], can_open: false });
  service.previewShopMember.mockResolvedValue("Hanna");
  service.addShopMember.mockRejectedValue(readFailed({ message: "twoStepRequired:member" }));
  draw();
  fireEvent.change(await screen.findByLabelText(/Their code/), { target: { value: "ABCDEFGH" } });
  fireEvent.click(screen.getByRole("button", { name: "Check the code" }));
  expect(await screen.findByTestId("shop-person-preview")).toHaveTextContent("This is Hanna.");
  fireEvent.change(screen.getByTestId("shop-person-role"), { target: { value: "manager" } });
  fireEvent.click(screen.getByRole("button", { name: "Add to my shop" }));
  expect(await screen.findByTestId("shop-person-failed")).toHaveTextContent(
    "Hanna must turn on two-factor authentication before they can be a manager.",
  );
  expect(screen.getByTestId("shop-person-code")).toHaveValue("ABCDEFGH");
  service.addShopMember.mockResolvedValue({ member: "b", role: "manager" });
  fireEvent.click(screen.getByRole("button", { name: "Add to my shop" }));
  await waitFor(() => expect(screen.getByTestId("shop-person-code")).toHaveValue(""));
  expect(service.addShopMember).toHaveBeenCalledWith("s", "ABCDEFGH", "manager");
});
it("SHP-U5 close confirms and reopen acts; cancellation writes nothing uf:S29.5", async () => {
  service.readMyShops.mockResolvedValue({ rows: [shop], can_open: false });
  const a = draw();
  fireEvent.click(await screen.findByRole("button", { name: "Close the shop" }));
  expect(await screen.findByTestId("shop-confirm")).toHaveTextContent(en["shop.closeBody"]);
  expect(service.setShopState).not.toHaveBeenCalled();
  fireEvent.click(screen.getByTestId("shop-confirm-cancel"));
  expect(service.setShopState).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Close the shop" }));
  await screen.findByTestId("shop-confirm");
  fireEvent.click(screen.getByTestId("shop-confirm-yes"));
  await waitFor(() => expect(service.setShopState).toHaveBeenCalledWith("s", false));
  a.unmount();
  service.readMyShops.mockResolvedValue({ rows: [{ ...shop, state: "closed" }], can_open: false });
  draw();
  fireEvent.click(await screen.findByRole("button", { name: "Open it again" }));
  await waitFor(() => expect(service.setShopState).toHaveBeenCalledWith("s", true));
});
it("SHP-U6 all activity kinds, null people, empty, failed Retry and more pages uf:S29.6", async () => {
  const kinds = [
    "opened",
    "closed",
    "reopened",
    "suspended",
    "member_added",
    "role_set",
    "member_removed",
    "member_left",
    "assigned",
    "unassigned",
    "future",
  ];
  service.readMyShops.mockResolvedValue({ rows: [shop], can_open: false });
  service.readShopActivity
    .mockResolvedValueOnce({
      items: kinds.map((kind, index) => ({
        id: String(index),
        kind,
        at: "2026-12-25T12:00:00Z",
        actor: null,
        member: null,
        role: "agent",
      })),
      next: "next",
    })
    .mockResolvedValueOnce({
      items: [
        {
          id: "last",
          kind: "closed",
          at: "2026-12-25T12:00:00Z",
          actor: "Hanna",
          member: null,
          role: null,
        },
      ],
      next: null,
    });
  draw();
  await waitFor(() => expect(screen.getAllByTestId("shop-activity-row")).toHaveLength(11));
  expect(screen.getByTestId("shop-activity")).toHaveTextContent(
    "Someone who left opened the shop.",
  );
  // The staff act as the staff: no staff member's own name is drawn.
  expect(screen.getByTestId("shop-activity")).toHaveTextContent("Our staff suspended the shop.");
  expect(screen.getByTestId("shop-activity")).toHaveTextContent("future");
  fireEvent.click(screen.getByTestId("shop-activity-more"));
  await waitFor(() => expect(screen.getAllByTestId("shop-activity-row")).toHaveLength(12));
  expect(service.readShopActivity).toHaveBeenCalledWith("s", "next");
});
it("SHP-U14 a row the staff made says ethio.com staff in place of a person, never Someone who left; an ordinary row keeps its person uf:S29.10", async () => {
  service.readMyShops.mockResolvedValue({ rows: [shop], can_open: false });
  service.readShopActivity.mockResolvedValueOnce({
    items: [
      { id: "1", kind: "closed", at: "2026-12-25T12:00:00Z", actor: null, byStaff: true },
      { id: "2", kind: "reopened", at: "2026-12-25T12:00:00Z", actor: "Hanna", byStaff: false },
      { id: "3", kind: "opened", at: "2026-12-25T12:00:00Z", actor: null, byStaff: false },
    ].map((row) => ({ ...row, member: null, role: null, role_before: null, conversation: null })),
    next: null,
  });
  draw();
  await waitFor(() => expect(screen.getAllByTestId("shop-activity-row")).toHaveLength(3));
  const rows = screen.getAllByTestId("shop-activity-row").map((row) => row.textContent);
  expect(rows[0]).toContain("ethio.com staff closed the shop.");
  expect(rows[1]).toContain("Hanna opened the shop again.");
  expect(rows[2]).toContain("Someone who left opened the shop.");
});
for (const code of [
  "shopNotFound",
  "memberNotFound",
  "twoStepRequired",
  "codeUnknown",
  "membersFull",
  "ownerStays",
  "shopExists",
  "shopSuspended",
  "featureOff",
  "nothingChanged",
  "badValue",
])
  it(`SHP-U7 ${code} has exact refusal words uf:S29.8`, async () => {
    draw(<ShopFailure failure={readFailed({ message: code })} onRetry={() => undefined} />);
    expect(screen.getByRole("alert")).toHaveTextContent(
      ownValue(en, `shop.refused.${code}`) ?? "missing",
    );
    if (code === "twoStepRequired")
      // INC-1819 — to the two-factor part of Settings itself, not to the top of the page.
      expect(screen.getByRole("link", { name: "Turn it on in Settings" })).toHaveAttribute(
        "href",
        "/settings#settings-mfa",
      );
  });
it("SHP-U15 a refusal for this sign-in's second step says so and offers Enter code; after the code what was refused is done again uf:S29.11", async () => {
  const again = vi.fn();
  draw(
    <ShopFailure failure={readFailed({ message: "twoStepRequired:session" })} onRetry={again} />,
  );
  const alert = screen.getByRole("alert");
  expect(alert).toHaveTextContent("Enter the code from your authenticator app to go on.");
  expect(alert).toHaveAttribute("data-code", "twoStepRequired");
  expect(screen.queryByRole("link", { name: "Turn it on in Settings" })).toBeNull();
  expect(gate.guard).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Enter code" }));
  await waitFor(() => expect(again).toHaveBeenCalledTimes(1));
  expect(gate.guard).toHaveBeenCalledTimes(1);
  // the step is over: the button can be pressed again
  await waitFor(() => expect(screen.getByRole("button", { name: "Enter code" })).toBeEnabled());
});
it("SHP-U16 a code step that is cancelled does nothing again and keeps the line uf:S29.11", async () => {
  gate.guard.mockReset().mockRejectedValue(new StepUpCancelled());
  const again = vi.fn();
  draw(
    <ShopFailure failure={readFailed({ message: "twoStepRequired:session" })} onRetry={again} />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Enter code" }));
  await waitFor(() => expect(gate.guard).toHaveBeenCalledTimes(1));
  await waitFor(() => expect(screen.getByRole("button", { name: "Enter code" })).toBeEnabled());
  expect(again).not.toHaveBeenCalled();
  expect(screen.getByRole("alert")).toHaveTextContent(
    "Enter the code from your authenticator app to go on.",
  );
});
it("SHP-U17 the shop's history refused for the second step asks for the code and is then read again uf:S29.11", async () => {
  service.readMyShops.mockResolvedValue({ rows: [shop], can_open: false });
  service.readShopActivity
    .mockRejectedValueOnce(readFailed({ message: "twoStepRequired:session" }))
    .mockResolvedValueOnce({ items: [], next: null });
  draw();
  expect(await screen.findByTestId("shop-second-step")).toHaveTextContent(
    "Enter the code from your authenticator app to go on.",
  );
  // INC-1819 — asked for once, in place of the form and the history it holds back.
  expect(screen.queryByTestId("shop-add-person")).toBeNull();
  expect(screen.queryByTestId("shop-activity")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Enter code" }));
  await screen.findByText("Nothing has happened here yet.");
  expect(screen.getByTestId("shop-add-person")).toBeVisible();
  expect(service.readShopActivity).toHaveBeenCalledTimes(2);
});
it("SHP-U18 while the code is asked Enter code cannot be pressed twice uf:S29.11", async () => {
  gate.guard.mockReset().mockReturnValue(new Promise(() => undefined));
  const again = vi.fn();
  draw(
    <ShopFailure failure={readFailed({ message: "twoStepRequired:session" })} onRetry={again} />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Enter code" }));
  await waitFor(() => expect(gate.guard).toHaveBeenCalledTimes(1));
  expect(screen.getByRole("button", { name: "Enter code" })).toBeDisabled();
  expect(again).not.toHaveBeenCalled();
});
it("SHP-U19 a code that cannot be asked sends the refused act to its door again, so the line says what is true now uf:S29.11", async () => {
  gate.guard.mockReset().mockRejectedValue(new StepUpUnavailable());
  const again = vi.fn();
  draw(
    <ShopFailure failure={readFailed({ message: "twoStepRequired:session" })} onRetry={again} />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Enter code" }));
  await waitFor(() => expect(again).toHaveBeenCalledTimes(1));
  await waitFor(() => expect(screen.getByRole("button", { name: "Enter code" })).toBeEnabled());
});
it("SHP-U20 on the shop card the code step does the refused role change again, and the line goes uf:S29.11", async () => {
  service.readMyShops.mockResolvedValue({ rows: [shop], can_open: false });
  service.setShopMemberRole
    .mockRejectedValueOnce(readFailed({ message: "twoStepRequired:session" }))
    .mockResolvedValueOnce("manager");
  draw();
  fireEvent.keyDown(await screen.findByTestId("shop-person-b-more"), {
    key: "Enter",
    code: "Enter",
  });
  fireEvent.click(await screen.findByRole("menuitem", { name: "Make manager" }));
  expect(await screen.findByTestId("shop-action-failed")).toHaveTextContent(
    "Enter the code from your authenticator app to go on.",
  );
  expect(service.setShopMemberRole).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole("button", { name: "Enter code" }));
  await waitFor(() => expect(service.setShopMemberRole).toHaveBeenCalledTimes(2));
  expect(service.setShopMemberRole).toHaveBeenLastCalledWith("s", "b", "manager");
  await waitFor(() => expect(screen.queryByTestId("shop-action-failed")).toBeNull());
});
it("SHP-U8 owed acceptance routes before drawing failure uf:S29.1", async () => {
  service.readMyShops.mockResolvedValue({ rows: [], can_open: true });
  service.openShop.mockRejectedValue(readFailed({ message: "acceptanceRequired" }));
  draw();
  fireEvent.click(await screen.findByRole("button", { name: "Open my shop" }));
  await waitFor(() =>
    expect(navigate).toHaveBeenCalledWith(expect.objectContaining({ to: "/legal/accept" })),
  );
  expect(screen.queryByTestId("shop-open-failed")).toBeNull();
});
it("SHP-U9 activity empty and failed read with Retry uf:S29.6", async () => {
  service.readMyShops.mockResolvedValue({ rows: [shop], can_open: false });
  service.readShopActivity
    .mockRejectedValueOnce(readFailed({ message: "Failed to fetch" }))
    .mockResolvedValueOnce({ items: [], next: null });
  draw();
  await screen.findByTestId("shop-activity-failed");
  fireEvent.click(
    screen.getByTestId("shop-activity-failed").querySelector("button") ??
      (() => {
        throw new Error("Retry missing");
      })(),
  );
  await screen.findByText("Nothing has happened here yet.");
  expect(service.readShopActivity).toHaveBeenCalledTimes(2);
});
it("SHP-U10 a role changes; removal confirms and sends nothing on cancellation uf:S29.9", async () => {
  service.readMyShops.mockResolvedValue({ rows: [shop], can_open: false });
  draw();
  fireEvent.keyDown(await screen.findByTestId("shop-person-b-more"), {
    key: "Enter",
    code: "Enter",
  });
  fireEvent.click(await screen.findByRole("menuitem", { name: "Make manager" }));
  await waitFor(() => expect(service.setShopMemberRole).toHaveBeenCalledWith("s", "b", "manager"));
  fireEvent.keyDown(screen.getByTestId("shop-person-b-more"), { key: "Enter", code: "Enter" });
  fireEvent.click(await screen.findByRole("menuitem", { name: "Remove from the shop" }));
  expect(await screen.findByTestId("shop-confirm")).toHaveTextContent(en["shop.people.removeBody"]);
  expect(service.removeShopMember).not.toHaveBeenCalled();
  fireEvent.click(screen.getByTestId("shop-confirm-cancel"));
  expect(service.removeShopMember).not.toHaveBeenCalled();
  fireEvent.keyDown(screen.getByTestId("shop-person-b-more"), { key: "Enter", code: "Enter" });
  fireEvent.click(await screen.findByRole("menuitem", { name: "Remove from the shop" }));
  await screen.findByTestId("shop-confirm");
  fireEvent.click(screen.getByTestId("shop-confirm-yes"));
  await waitFor(() => expect(service.removeShopMember).toHaveBeenCalledWith("s", "b"));
});
it("SHP-U11 a failed shops read has Retry and a member-role refusal names that member uf:S29.1 uf:S29.9", async () => {
  service.readMyShops
    .mockRejectedValueOnce(readFailed({ message: "Failed to fetch" }))
    .mockResolvedValue({ rows: [shop], can_open: false });
  service.setShopMemberRole.mockRejectedValue(readFailed({ message: "twoStepRequired:member" }));
  draw();
  await screen.findByTestId("shops-failed");
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  fireEvent.keyDown(await screen.findByTestId("shop-person-b-more"), {
    key: "Enter",
    code: "Enter",
  });
  fireEvent.click(await screen.findByRole("menuitem", { name: "Make manager" }));
  expect(await screen.findByTestId("shop-action-failed")).toHaveTextContent(
    "Hanna must turn on two-factor authentication before they can be a manager.",
  );
});

it("SHP-U12 no public seller name leads to Settings and never invents a shop name uf:S29.1", async () => {
  service.readMyShops.mockResolvedValue({ rows: [], can_open: true });
  publicName.mockResolvedValue(null);
  draw();
  expect(await screen.findByTestId("shop-name-needed")).toHaveTextContent(
    en["messages.refused.noPublicName"],
  );
  expect(screen.getByRole("link", { name: "Set public name" })).toHaveAttribute(
    "href",
    "/settings",
  );
  expect(screen.queryByTestId("shop-open-action")).toBeNull();
  expect(service.openShop).not.toHaveBeenCalled();
});

for (const state of ["open", "closed", "suspended"])
  it(`SHP-U13 a ${state} shop with its owner alone uf:S29.3`, async () => {
    service.readMyShops.mockResolvedValue({ rows: [{ ...shop, state }], can_open: false });
    service.readShopMembers.mockResolvedValue([people[0]]);
    draw();
    await screen.findByTestId("shop-card");
    await waitFor(() => expect(screen.getAllByTestId("shop-member")).toHaveLength(1));
    expect(screen.getByTestId("shop-member")).toHaveTextContent("Owner");
    expect(screen.getByTestId("shop-member")).toHaveTextContent("(you)");
    expect(screen.queryByTestId("shop-person-b-more")).toBeNull();
  });
const note = (testid: string) =>
  [...screen.getByTestId(testid).querySelectorAll("li")].map((line) => line.textContent);
it("SHP-U21 an owner with no two-factor is told at the head of Add a person, once, with the way to turn it on; no form that could not work, and the shop's own act stays uf:S29.12", async () => {
  service.readMyShops.mockResolvedValue({ rows: [shop], can_open: false });
  service.readShopActivity.mockRejectedValue(readFailed({ message: "twoStepRequired" }));
  draw();
  const owed = await screen.findByTestId("shop-second-step");
  expect(owed).toHaveTextContent(en["shop.people.twoStep"]);
  expect(screen.getAllByRole("link", { name: "Turn it on in Settings" })).toHaveLength(1);
  expect(screen.getByRole("link", { name: "Turn it on in Settings" })).toHaveAttribute(
    "href",
    "/settings#settings-mfa",
  );
  expect(screen.queryByTestId("shop-add-person")).toBeNull();
  expect(screen.queryByTestId("shop-activity")).toBeNull();
  expect(screen.queryByText(en["shop.refused.twoStepRequired"])).toBeNull();
  expect(screen.getByRole("button", { name: "Close the shop" })).toBeEnabled();
  // what adding a person means is said before the second step is set up too
  expect(note("shop-people-note")).toHaveLength(5);
});
it("SHP-U22 before the code is asked for, what an added person can do, what they cannot, and the warnings; beside Get a code, what the code opens and whom to give it to uf:S29.12 uf:S29.13", async () => {
  service.readMyShops.mockResolvedValue({ rows: [shop], can_open: false });
  draw();
  const code = await screen.findByLabelText(/Their code/);
  expect(note("shop-people-note")).toEqual([
    en["shop.people.canDo"],
    en["shop.people.cannotDo"],
    en["shop.people.onlyKnown"],
    en["shop.people.askedFirst"],
    en["shop.people.removeAnyTime"],
  ]);
  expect(
    screen.getByTestId("shop-people-note").compareDocumentPosition(code) &
      Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
  expect(note("shop-join-note")).toEqual([en["shop.join.what"], en["shop.join.onlyOwner"]]);
});
it("SHP-U23 a checked code names the person and says what the add will give them, before Add to my shop uf:S29.12", async () => {
  service.readMyShops.mockResolvedValue({ rows: [shop], can_open: false });
  service.previewShopMember.mockResolvedValue("Hanna");
  draw();
  fireEvent.change(await screen.findByLabelText(/Their code/), { target: { value: "ABCDEFGH" } });
  fireEvent.click(screen.getByRole("button", { name: "Check the code" }));
  expect(await screen.findByTestId("shop-person-preview")).toHaveTextContent(
    "This is Hanna.Hanna will answer buyers in your shop's name. Add them only if you know them.",
  );
  expect(service.addShopMember).not.toHaveBeenCalled();
});
it("SHP-U24 every card of the page stands in the one grid, so no box is wider than its neighbour uf:S29.13", async () => {
  service.readMyShops.mockResolvedValue({ rows: [shop], can_open: false });
  draw();
  await screen.findByTestId("shop-card");
  const grid = screen.getByTestId("content-grid");
  for (const card of ["shop-card", "shop-join"])
    expect(screen.getByTestId(card).parentElement).toBe(grid);
});
