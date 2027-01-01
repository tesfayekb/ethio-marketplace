import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { StepUpCancelled } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { HELD } from "./channels-fixture";

/**
 * lovable-lset3 (INC-1767, DEC-754) — the bot's connection above our channels' list: the state the
 * route answers, the one button (Connect the bot, or Connect again once connected), what a press
 * sends, each refusal's words, a failed check with Retry, and who meets the block at all. Seams:
 * the route client, the permissions and the second sign-in's guard; the words are the real
 * catalogues.
 */
const ROUTE = "/api/admin/site-channels/telegram-webhook";
const state = vi.hoisted(() => ({
  callRoute: vi.fn(),
  permissions: [] as string[],
  language: "en",
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () =>
    i18nStandIn((key: string) => ownValue(state.language === "en" ? en : am, key), state.language),
}));
vi.mock("@/lib/route-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/route-client")>()),
  callRoute: state.callRoute,
}));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({ permissions: state.permissions, loading: false, error: null }),
}));

import { BotConnection } from "./bot-connection";

const answered = (status: number, payload: Record<string, unknown>) => ({
  kind: "answered" as const,
  ok: status >= 200 && status < 300,
  status,
  payload,
  error: typeof payload["error"] === "string" ? payload["error"] : null,
  detail: null,
  response: new Response(JSON.stringify(payload), { status }),
});
/** The second sign-in's guard: counted, and cancelled once when asked. */
const guarded = { calls: 0, cancelNext: false };
const guard: GuardFn = async (work) => {
  guarded.calls += 1;
  if (guarded.cancelNext) {
    guarded.cancelNext = false;
    throw new StepUpCancelled();
  }
  return work();
};
const word = (key: keyof typeof en) => (state.language === "en" ? en : am)[key];
/** The route's answers, by method: what the check says, then what a press says. */
function route(read: () => unknown, press: () => unknown = () => answered(200, {})) {
  state.callRoute.mockImplementation(async (_path: string, init?: { method?: string }) =>
    init?.method === "POST" ? press() : read(),
  );
}
/** The calls of the bot's own route (a failure's report goes to another route, in its own time). */
const calls = (method: "GET" | "POST") =>
  state.callRoute.mock.calls.filter(
    ([path, init]) => path === ROUTE && (init?.method ?? "GET") === method,
  );
function draw() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <BotConnection guard={guard} />
    </QueryClientProvider>,
  );
}
const button = () => screen.findByTestId("channels-bot-connect");

beforeEach(() => {
  state.language = "en";
  state.permissions = [HELD.view, HELD.manage];
  state.callRoute.mockReset();
  guarded.calls = 0;
  guarded.cancelNext = false;
});
afterEach(cleanup);

describe("Our channels: the bot's connection (lovable-lset3)", () => {
  it("BOTC-1 not connected says so and offers Connect the bot; connected says so and offers Connect again; both in Amharic too", async () => {
    route(() => answered(200, { connected: false }));
    draw();
    expect(await screen.findByTestId("channels-bot-state")).toHaveTextContent(
      en["admin.channels.bot.notConnected"],
    );
    expect(await button()).toHaveTextContent(en["admin.channels.bot.connect"]);
    expect(state.callRoute.mock.calls).toEqual([[ROUTE, { auth: "required" }]]);
    cleanup();
    route(() => answered(200, { connected: true }));
    draw();
    expect(await screen.findByTestId("channels-bot-state")).toHaveTextContent(
      en["admin.channels.bot.connected"],
    );
    expect(await button()).toHaveTextContent(en["admin.channels.bot.again"]);
    cleanup();
    state.language = "am";
    route(() => answered(200, { connected: false }));
    draw();
    expect(await screen.findByTestId("channels-bot-state")).toHaveTextContent(
      am["admin.channels.bot.notConnected"],
    );
    expect(await button()).toHaveTextContent(am["admin.channels.bot.connect"]);
    cleanup();
    route(() => answered(200, { connected: true }));
    draw();
    expect(await screen.findByTestId("channels-bot-state")).toHaveTextContent(
      am["admin.channels.bot.connected"],
    );
    expect(await button()).toHaveTextContent(am["admin.channels.bot.again"]);
  });

  it("BOTC-2 a press posts an empty body once, through the second sign-in's guard; connected is said and the state is read again; the button is disabled while it works", async () => {
    let connected = false;
    let done: (value: unknown) => void = () => undefined;
    route(
      () => answered(200, { connected }),
      () =>
        new Promise((resolve) => {
          done = resolve;
        }),
    );
    draw();
    fireEvent.click(await button());
    await waitFor(async () => expect(await button()).toBeDisabled());
    expect(guarded.calls).toBe(1);
    expect(calls("POST")).toEqual([[ROUTE, { method: "POST", auth: "required", json: {} }]]);
    connected = true;
    done(answered(200, { connected: true }));
    expect(await screen.findByTestId("channels-bot-notice")).toHaveTextContent(
      word("admin.channels.bot.connected"),
    );
    await waitFor(async () =>
      expect(await button()).toHaveTextContent(word("admin.channels.bot.again")),
    );
    expect(await button()).toBeEnabled();
    expect(calls("GET")).toHaveLength(2);
    expect(screen.queryByTestId("channels-bot-problem")).toBeNull();
  });

  it("BOTC-3 each code of a refused connection is said in words, in both languages, and a code with no word as it came; no success is claimed", async () => {
    for (const language of ["en", "am"] as const) {
      state.language = language;
      for (const [code, key] of [
        ["notConfigured", "admin.channels.bot.notConfigured"],
        ["providerRefused", "admin.channels.bot.providerRefused"],
        ["providerUnavailable", "admin.channels.bot.providerUnavailable"],
        ["laterCode", null],
      ] as const) {
        route(
          () => answered(200, { connected: false }),
          () => answered(200, { connected: false, code }),
        );
        draw();
        fireEvent.click(await button());
        expect(await screen.findByTestId("channels-bot-problem")).toHaveTextContent(
          key === null ? code : word(key),
        );
        expect(screen.queryByTestId("channels-bot-notice")).toBeNull();
        cleanup();
      }
    }
  });

  it("BOTC-4 a press the route refuses, an answer out of shape and a cancelled second sign-in: words for the first two, nothing for the third, and never a success", async () => {
    route(
      () => answered(200, { connected: false }),
      () => answered(403, { error: "permissionDenied" }),
    );
    draw();
    fireEvent.click(await button());
    expect(await screen.findByTestId("channels-bot-problem")).toHaveTextContent(
      en["failure.noAccess"],
    );
    cleanup();
    route(
      () => answered(200, { connected: false }),
      () => answered(200, { connected: "yes" }),
    );
    draw();
    fireEvent.click(await button());
    expect((await screen.findByTestId("channels-bot-problem")).textContent).not.toBe("");
    expect(screen.queryByTestId("channels-bot-notice")).toBeNull();
    cleanup();
    route(() => answered(200, { connected: false }));
    guarded.cancelNext = true;
    const before = calls("POST").length;
    draw();
    fireEvent.click(await button());
    await waitFor(async () => expect(await button()).toBeEnabled());
    expect(screen.queryByTestId("channels-bot-problem")).toBeNull();
    expect(screen.queryByTestId("channels-bot-notice")).toBeNull();
    expect(calls("POST")).toHaveLength(before);
  });

  it("BOTC-5 a check the provider did not answer is said with Retry, never as not connected, and the button stays; Retry reads again", async () => {
    let silent = true;
    route(() =>
      silent ? answered(503, { error: "providerUnavailable" }) : answered(200, { connected: true }),
    );
    draw();
    expect(await screen.findByTestId("channels-bot-failed")).toBeInTheDocument();
    expect(screen.queryByTestId("channels-bot-state")).toBeNull();
    expect(await button()).toHaveTextContent(en["admin.channels.bot.connect"]);
    silent = false;
    fireEvent.click(screen.getByRole("button", { name: en["common.retry"] }));
    expect(await screen.findByTestId("channels-bot-state")).toHaveTextContent(
      en["admin.channels.bot.connected"],
    );
    await waitFor(() => expect(screen.queryByTestId("channels-bot-failed")).toBeNull());
  });

  it("BOTC-6 a person who may only view the channels meets no block and no call", async () => {
    state.permissions = [HELD.view];
    route(() => answered(200, { connected: true }));
    const view = draw();
    await Promise.resolve();
    expect(view.container).toBeEmptyDOMElement();
    expect(state.callRoute).not.toHaveBeenCalled();
  });
});
