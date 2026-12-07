/**
 * Stage 2 B3, Part A — WORK AFTER A REQUEST'S ANSWER (SST-1 to SST-3). `afterAnswer`
 * (src/server/after-answer.ts) hands the work's promise to the platform's hook inside a scope that has
 * one, runs the work in the background without one, and never throws: a failure is one line that names
 * the request.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

import { afterAnswer } from "@/server/after-answer";
import { afterHookOf, runInRequestScope, type AfterHook } from "@/server/request-scope";

afterEach(() => vi.restoreAllMocks());

const settle = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

describe("work after the answer (SST-1 to SST-3)", () => {
  it("SST-1 inside a scope with a hook, the work's promise is handed to the hook, and it ends when the work ends", async () => {
    const handed: Promise<void>[] = [];
    const after: AfterHook = (work) => {
      handed.push(work);
    };
    let release: () => void = () => undefined;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    let finished = false;
    runInRequestScope({ id: "req-a", nonce: "n", after }, () => {
      afterAnswer(async () => {
        await gate;
        finished = true;
      });
    });
    expect(handed).toHaveLength(1);
    expect(finished).toBe(false);
    release();
    await handed[0];
    expect(finished).toBe(true);
  });

  it("SST-2 outside a request, or on a platform with no hook, the work runs in the background and nothing waits", async () => {
    const ran: string[] = [];
    afterAnswer(async () => {
      ran.push("outside");
    });
    runInRequestScope({ id: "req-b", nonce: "n", after: null }, () => {
      afterAnswer(async () => {
        ran.push("no hook");
      });
    });
    await settle();
    expect(ran).toEqual(["outside", "no hook"]);
    // the platform's context: a function named waitUntil is the hook, bound to the context; none is none
    const received: unknown[] = [];
    const context = {
      waitUntil(this: unknown, work: Promise<void>) {
        received.push(this === context, work instanceof Promise);
      },
    };
    afterHookOf(context)?.(Promise.resolve());
    expect(received).toEqual([true, true]);
    expect(afterHookOf({})).toBeNull();
    expect(afterHookOf({ waitUntil: "not a function" })).toBeNull();
    expect(afterHookOf(undefined)).toBeNull();
  });

  it("SST-3 a thrown error is one line that names the request and is never thrown; a hook that throws is one line too", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const handed: Promise<void>[] = [];
    expect(() =>
      runInRequestScope(
        {
          id: "req-c",
          nonce: "n",
          after: (work) => {
            handed.push(work);
          },
        },
        () =>
          afterAnswer(async () => {
            throw new Error("start failed");
          }),
      ),
    ).not.toThrow();
    // the promise the hook holds never rejects
    await expect(handed[0]).resolves.toBeUndefined();
    expect(error.mock.calls).toEqual([["[req req-c]", "[after-answer]", "start failed"]]);

    error.mockClear();
    expect(() =>
      runInRequestScope(
        {
          id: "req-d",
          nonce: "n",
          after: () => {
            throw new Error("hook refused");
          },
        },
        () => afterAnswer(async () => undefined),
      ),
    ).not.toThrow();
    await settle();
    expect(error.mock.calls).toEqual([
      ["[req req-d]", "[after-answer] the platform's hook refused:", "hook refused"],
    ]);
  });
});
