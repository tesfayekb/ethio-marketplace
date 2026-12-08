import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { RouteAnswer } from "@/lib/route-client";

const callRoute = vi.hoisted(() => vi.fn());
vi.mock("@/lib/route-client", async (original) => ({
  ...(await original<typeof import("@/lib/route-client")>()),
  callRoute,
}));
import { startScreening } from "./screen-start";

const answered = (ok: boolean): RouteAnswer => ({
  kind: "answered",
  ok,
  status: ok ? 200 : 429,
  payload: null,
  error: null,
  detail: null,
  headers: new Headers(),
  bytes: null,
});

beforeEach(() => {
  callRoute.mockReset();
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

it("STS-1 one authenticated post carries only the listing id; ok logs nothing", async () => {
  callRoute.mockResolvedValue(answered(true));
  await expect(startScreening("ad-1")).resolves.toBeUndefined();
  expect(callRoute).toHaveBeenCalledExactlyOnceWith("/api/listings/screen", {
    auth: "required",
    json: { listingId: "ad-1" },
  });
  expect(console.warn).not.toHaveBeenCalled();
});

it("STS-2 each non-ok answer resolves and warns once with its kind and status or reason", async () => {
  const cases: ReadonlyArray<readonly [RouteAnswer, string]> = [
    [answered(false), "answered 429"],
    [{ kind: "signedOut" }, "signedOut"],
    [{ kind: "unreachable", reason: "network" }, "unreachable network"],
    [{ kind: "unreachable", reason: "timeout" }, "unreachable timeout"],
    [{ kind: "unreachable", reason: "aborted" }, "unreachable aborted"],
  ];
  for (const [answer, warning] of cases) {
    vi.mocked(console.warn).mockClear();
    callRoute.mockResolvedValueOnce(answer);
    await expect(startScreening("ad-1")).resolves.toBeUndefined();
    expect(console.warn).toHaveBeenCalledExactlyOnceWith("[screen-start]", warning);
  }
});

it("STS-3 a thrown call resolves and warns once without the thrown content", async () => {
  callRoute.mockRejectedValueOnce(new Error("private ad text"));
  await expect(startScreening("ad-1")).resolves.toBeUndefined();
  expect(console.warn).toHaveBeenCalledExactlyOnceWith("[screen-start]", "thrown callRoute");
});
