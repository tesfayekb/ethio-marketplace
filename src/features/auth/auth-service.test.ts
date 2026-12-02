import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PROVIDER_ERRORS } from "@/test/provider-errors";

/**
 * Cursor bundle C11, item 1 (INC-1383) — a read's answer reaches the settings page only through
 * its shape check. `has_password` answers a boolean; any other answer is the failure the page
 * already draws for a failed read (`settings.passwordStateError`), never `hasPassword: true`.
 */
const client = vi.hoisted(() => ({ authClient: vi.fn(), rpc: vi.fn() }));

vi.mock("./auth-client", () => ({ authClient: () => client.authClient() }));

const service = await import("./auth-service");

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  client.rpc.mockReset();
  client.authClient.mockReset().mockResolvedValue({ rpc: client.rpc });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("hasPassword (INC-1383)", () => {
  it.each([
    ["an empty list", []],
    ["a list holding a boolean", [true]],
    ["null", null],
    ["no answer", undefined],
    ["the text true", "true"],
    ["the number one", 1],
    ["an object", { has_password: true }],
  ])(
    "HPW-1 a wrong-shaped answer (%s) is a failure, never hasPassword: true",
    async (_name, data) => {
      client.rpc.mockResolvedValue({ data, error: null });
      const answer = await service.hasPassword();
      expect(answer.ok).toBe(false);
      expect(answer).not.toHaveProperty("hasPassword");
      expect(answer).toHaveProperty("errorKey");
      expect(client.rpc).toHaveBeenCalledWith("has_password");
    },
  );

  it.each([
    [true, true],
    [false, false],
  ])("HPW-2 the boolean %s answers as hasPassword: %s", async (data, expected) => {
    client.rpc.mockResolvedValue({ data, error: null });
    expect(await service.hasPassword()).toEqual({ ok: true, hasPassword: expected });
  });

  it("HPW-3 a failed read is the failure it is today, and a client that did not load is the client's", async () => {
    client.rpc.mockResolvedValue({
      data: null,
      error: { message: PROVIDER_ERRORS.TypeError.message },
    });
    const failed = await service.hasPassword();
    expect(failed.ok).toBe(false);
    expect(failed).toHaveProperty("errorKey");

    client.authClient.mockResolvedValue(null);
    expect(await service.hasPassword()).toEqual({ ok: false, errorKey: "common.loadFailed" });
  });
});
