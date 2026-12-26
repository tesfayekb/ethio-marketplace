// @vitest-environment jsdom
import { onlineManager } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { useLayoutEffect } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import {
  failureKind,
  isRetryable,
  loadFailureReader,
  noteFailure,
  offlineReading,
  signedOutReading,
  useFailureKind,
  useNoticeReport,
} from "./failure-reason";

const reports = vi.hoisted(() => ({ report: vi.fn() }));
vi.mock("@/lib/error-report", () => ({ reportBrowserFailure: reports.report }));

const withStatus = (status: number, message = "x") => Object.assign(new Error(message), { status });
const coded = (code: string) => Object.assign(new Error(code), { code: "P0D01" });

describe("failureKind before the reader arrives (INC-864)", () => {
  it("FR-U14 a TypeError is network, status 404 is gone, anything else is server", () => {
    expect(failureKind(new TypeError("offline")).kind).toBe("network");
    expect(failureKind(withStatus(404)).kind).toBe("gone");
    expect(failureKind(coded("listingNotFound")).kind).toBe("server");
    expect(failureKind("x").kind).toBe("server");
  });

  it("FR-U20 reading a failure sends nothing: a server error, null and undefined, before or after the reader arrives (INC-1319)", async () => {
    reports.report.mockClear();
    const failed = withStatus(503, "upstream unavailable");
    const hooks = [failed, null, undefined].map((error) => renderHook(() => useFailureKind(error)));
    expect(hooks.map(({ result }) => result.current.kind)).toEqual(["server", "server", "server"]);
    await loadFailureReader();
    await waitFor(() =>
      expect(hooks[0]?.result.current.diagnostic).not.toContain("(reader pending)"),
    );
    for (const { rerender } of hooks) rerender();
    expect(hooks.map(({ result }) => result.current.kind)).toEqual(["server", "server", "server"]);
    expect(reports.report).not.toHaveBeenCalled();
  });
});

describe("failureKind (DEC-464, status first)", () => {
  beforeAll(async () => {
    await loadFailureReader();
  });
  it("FR-U1 401 or notSignedIn → signedOut", () => {
    expect(failureKind(withStatus(401)).kind).toBe("signedOut");
    expect(failureKind(coded("notSignedIn")).kind).toBe("signedOut");
  });
  it("FR-U2 428 or stepUpRequired → stepUp", () => {
    expect(failureKind(withStatus(428)).kind).toBe("stepUp");
    expect(failureKind(coded("stepUpRequired")).kind).toBe("stepUp");
  });
  it("FR-U3 429 or rateLimited → rateLimited", () => {
    expect(failureKind(withStatus(429)).kind).toBe("rateLimited");
    expect(failureKind(coded("rateLimited")).kind).toBe("rateLimited");
  });
  it("FR-U4 403, permissionDenied or accountDeactivated → noAccess", () => {
    expect(failureKind(withStatus(403)).kind).toBe("noAccess");
    expect(failureKind(coded("permissionDenied")).kind).toBe("noAccess");
    expect(failureKind(coded("accountDeactivated")).kind).toBe("noAccess");
  });
  it("FR-U5 404 or 410 → gone", () => {
    expect(failureKind(withStatus(404)).kind).toBe("gone");
    expect(failureKind(withStatus(410)).kind).toBe("gone");
  });
  it("FR-U6 409 → changed", () => {
    expect(failureKind(withStatus(409)).kind).toBe("changed");
  });
  it("FR-U7 a network failure → network", () => {
    expect(failureKind(new TypeError("Failed to fetch")).kind).toBe("network");
  });
  it("FR-U8 500 or more → server", () => {
    expect(failureKind(withStatus(500)).kind).toBe("server");
    expect(failureKind(withStatus(503)).kind).toBe("server");
  });
  it("FR-U9 no list of codes decides a kind: the status that arrived does (400 a refusal, 404 gone); with none, the table's own row for the code (INC-1296)", () => {
    expect(failureKind(coded("listingNotAvailable")).kind).toBe("gone");
    expect(
      failureKind(Object.assign(new Error("listingNotFound"), { code: "P0D01", status: 400 })).kind,
    ).toBe("refused");
    expect(
      failureKind(Object.assign(new Error("listingNotFound"), { code: "P0D01", status: 404 })).kind,
    ).toBe("gone");
  });
  it("FR-U10 any other refusal → refused", () => {
    expect(failureKind(coded("somethingElse")).kind).toBe("refused");
  });
  it("FR-U11 anything else, or a read that throws → server", () => {
    expect(failureKind(undefined).kind).toBe("server");
    const unreadable = {
      get message(): string {
        throw new Error("x");
      },
    };
    expect(failureKind(unreadable).kind).toBe("server");
  });
  it("FR-U12 a status wins over a code", () => {
    expect(failureKind(Object.assign(new Error("rateLimited"), { status: 401 })).kind).toBe(
      "signedOut",
    );
    expect(failureKind(Object.assign(new Error("listingNotAvailable"), { status: 409 })).kind).toBe(
      "changed",
    );
  });
  it("FR-U13 Retry is drawn at once only for network and server", () => {
    expect(isRetryable("network")).toBe(true);
    expect(isRetryable("server")).toBe(true);
    for (const kind of [
      "gone",
      "changed",
      "noAccess",
      "signedOut",
      "stepUp",
      "rateLimited",
      "refused",
    ] as const)
      expect(isRetryable(kind)).toBe(false);
  });
  describe("while the device is offline (INC-1286)", () => {
    afterEach(() => onlineManager.setOnline(true));
    it("FR-U15 a failure read offline says the network's words; a refusal stays a refusal", () => {
      expect(failureKind(withStatus(500)).kind).toBe("server");
      onlineManager.setOnline(false);
      expect(failureKind(withStatus(500)).kind).toBe("network");
      expect(failureKind(withStatus(500)).diagnostic).toContain("offline");
      expect(failureKind("x").kind).toBe("network");
      expect(failureKind(withStatus(403)).kind).toBe("noAccess");
      expect(failureKind(withStatus(404)).kind).toBe("gone");
      onlineManager.setOnline(true);
      expect(failureKind(withStatus(500)).kind).toBe("server");
    });
  });
});

describe("the reader arriving between the first draw and its effect (INC-1366)", () => {
  afterEach(() => {
    vi.doUnmock("@/lib/load-once");
    vi.resetModules();
  });

  it("FR-U21 a reader that lands after the provisional draw, before the effect, still gives the final reading", async () => {
    vi.resetModules();
    const gate = { open: false };
    vi.doMock("@/lib/load-once", async (importOriginal) => {
      const actual = await importOriginal<typeof import("@/lib/load-once")>();
      return {
        loadOnce: <T>(fetchModule: () => Promise<T>) => {
          const inner = actual.loadOnce(fetchModule);
          return { ready: () => (gate.open ? inner.ready() : null), load: inner.load };
        },
      };
    });
    const fresh = await import("./failure-reason");
    await fresh.loadFailureReader();
    const { result } = renderHook(() => {
      const reading = fresh.useFailureKind(coded("permissionDenied"));
      // A layout effect runs after the draw and before the passive effect: the reader lands there.
      useLayoutEffect(() => {
        gate.open = true;
      }, []);
      return reading;
    });
    await waitFor(() => expect(result.current.kind).toBe("noAccess"));
    expect(result.current.diagnostic).not.toContain("(reader pending)");
  });
});

describe("the rate family (INC-1280)", () => {
  it("FR-U16 RATE_FAMILY words only the gate code rateLimited, with its until words", async () => {
    const { RATE_FAMILY } = await import("./failure-reason");
    expect(RATE_FAMILY).toEqual({
      words: { rateLimited: "failure.rateLimitedSoon" },
      when: { rateLimited: "failure.rateLimited" },
    });
  });
});

describe("the photo tile's refusals by construction (LS2)", () => {
  it("FRC-1 signedOutReading and offlineReading are the signed-out and network readings, and a notice reports neither", async () => {
    expect(signedOutReading()).toEqual({
      kind: "signedOut",
      diagnostic: "signedOut",
      until: undefined,
    });
    expect(offlineReading()).toEqual({
      kind: "network",
      diagnostic: "unreachable",
      until: undefined,
    });
    await loadFailureReader();
    reports.report.mockClear();
    const failure = Object.assign(new Error("x"), { status: 503 });
    for (const reading of [signedOutReading(), offlineReading()])
      renderHook(() => useNoticeReport(failure, reading));
    await loadFailureReader();
    expect(reports.report).not.toHaveBeenCalled();
  });
});

describe("noteFailure (INC-1946)", () => {
  afterEach(() => onlineManager.setOnline(true));
  it("FR-U22 a failed action is logged once and reported once when the server failed; a refusal, nothing and an offline device are not reported", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    reports.report.mockClear();
    const failed = withStatus(503, "upstream unavailable");
    noteFailure("[x] save failed", failed);
    expect(log.mock.calls).toEqual([["[x] save failed", failed]]);
    await waitFor(() => expect(reports.report).toHaveBeenCalledTimes(1));
    expect(reports.report).toHaveBeenCalledWith({ kind: "notice", code: "503", error: failed });
    for (const error of [coded("permissionDenied"), coded("stepUpRequired"), null, undefined])
      noteFailure("[x] save failed", error);
    onlineManager.setOnline(false);
    noteFailure("[x] save failed", withStatus(500));
    await loadFailureReader();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(reports.report).toHaveBeenCalledTimes(1);
    log.mockRestore();
  });
});
