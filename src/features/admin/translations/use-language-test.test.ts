// @vitest-environment jsdom
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { TestCall } from "./language-ai-service";

const state = vi.hoisted(() => ({ call: vi.fn() }));
vi.mock("./language-ai-service", () => ({ callLanguageTest: state.call }));

import { useLanguageTest } from "./use-language-test";

const RUN = "33333333-3333-4333-8333-333333333333";
const step = (stateName: string, done: number): TestCall => ({
  kind: "step",
  step: { run: RUN, state: stateName as "running", done, total: 200, counts: null },
});
const guard = <T>(action: () => T | Promise<T>) => Promise.resolve(action());

function manual() {
  let resolve: (value: TestCall) => void = () => undefined;
  const promise = new Promise<TestCall>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

beforeEach(() => state.call.mockReset());

describe("LTR-3 the test's loop", () => {
  it("LTH-1 sends the run on every call after the first and stops when the state is not running", async () => {
    state.call
      .mockResolvedValueOnce(step("running", 25))
      .mockResolvedValueOnce(step("running", 50))
      .mockResolvedValueOnce(step("passed", 200));
    const onEnded = vi.fn();
    const { result } = renderHook(() => useLanguageTest({ guard, onEnded }));
    act(() => result.current.start("am"));
    await waitFor(() => expect(onEnded).toHaveBeenCalledTimes(1));
    expect(state.call.mock.calls.map(([input]) => (input as { run: string | null }).run)).toEqual([
      null,
      RUN,
      RUN,
    ]);
    expect(result.current.current).toMatchObject({ calling: false, step: { state: "passed" } });
  });

  it("LTH-2 never two calls at once: a second start while one is in flight sends nothing", async () => {
    const first = manual();
    state.call.mockReturnValueOnce(first.promise);
    const { result } = renderHook(() => useLanguageTest({ guard, onEnded: vi.fn() }));
    act(() => result.current.start("am"));
    act(() => result.current.start("ti"));
    act(() => result.current.resume("am", RUN));
    expect(state.call).toHaveBeenCalledTimes(1);
    state.call.mockResolvedValueOnce(step("failed", 200));
    await act(async () => first.resolve(step("running", 25)));
    await waitFor(() => expect(state.call).toHaveBeenCalledTimes(2));
  });

  it("LTH-3 a failed call keeps the run and ends the loop; Continue sends it again", async () => {
    const failure = new Error("providerUnavailable");
    state.call
      .mockResolvedValueOnce(step("running", 25))
      .mockResolvedValueOnce({ kind: "failed", failure, run: RUN });
    const onEnded = vi.fn();
    const { result } = renderHook(() => useLanguageTest({ guard, onEnded }));
    act(() => result.current.start("am"));
    await waitFor(() => expect(result.current.current?.failure).toBe(failure));
    expect(result.current.current).toMatchObject({ run: RUN, calling: false, step: { done: 25 } });
    expect(onEnded).not.toHaveBeenCalled();
    state.call.mockResolvedValueOnce(step("passed", 200));
    act(() => result.current.resume("am", RUN));
    await waitFor(() => expect(onEnded).toHaveBeenCalledTimes(1));
    expect((state.call.mock.calls[2]?.[0] as { run: string }).run).toBe(RUN);
  });

  it("LTH-4 leaving the page aborts the call in flight and says nothing after", async () => {
    const first = manual();
    state.call.mockReturnValueOnce(first.promise);
    const onEnded = vi.fn();
    const { result, unmount } = renderHook(() => useLanguageTest({ guard, onEnded }));
    act(() => result.current.start("am"));
    const signal = (state.call.mock.calls[0]?.[0] as { signal: AbortSignal }).signal;
    unmount();
    expect(signal.aborted).toBe(true);
    await act(async () => first.resolve(step("passed", 200)));
    expect(onEnded).not.toHaveBeenCalled();
    expect(state.call).toHaveBeenCalledTimes(1);
  });
});
