import { describe, expect, it } from "vitest";

import { runLimited } from "./run-limited";

const tick = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

describe("INC-1612 runLimited", () => {
  it("RLM-1 never more than the limit in flight, and the limit is reached", async () => {
    let inFlight = 0;
    let most = 0;
    await runLimited(
      Array.from({ length: 20 }, (_, i) => i),
      6,
      async () => {
        inFlight += 1;
        most = Math.max(most, inFlight);
        await tick();
        inFlight -= 1;
      },
    );
    expect(most).toBe(6);
    expect(inFlight).toBe(0);
  });

  it("RLM-2 every item once, started in the list's order; a limit of 1 runs one at a time", async () => {
    const started: number[] = [];
    let inFlight = 0;
    let most = 0;
    await runLimited([3, 1, 4, 1, 5], 1, async (item, index) => {
      started.push(index);
      inFlight += 1;
      most = Math.max(most, inFlight);
      await tick();
      expect(item).toBe([3, 1, 4, 1, 5][index]);
      inFlight -= 1;
    });
    expect(started).toEqual([0, 1, 2, 3, 4]);
    expect(most).toBe(1);
  });

  it("RLM-3 a throwing call stops new starts, lets the in-flight settle, then throws", async () => {
    const started: number[] = [];
    const settled: number[] = [];
    await expect(
      runLimited([0, 1, 2, 3, 4, 5, 6, 7], 2, async (item) => {
        started.push(item);
        await tick();
        settled.push(item);
        if (item === 1) throw new Error("refused 1");
      }),
    ).rejects.toThrow("refused 1");
    expect(started.length).toBeLessThan(8);
    expect([...settled].sort()).toEqual([...started].sort());
  });

  it("RLM-4 an empty list calls nothing; a limit below 1 is refused", async () => {
    let calls = 0;
    await runLimited([], 6, async () => {
      calls += 1;
    });
    expect(calls).toBe(0);
    await expect(runLimited([1], 0, async () => undefined)).rejects.toThrow(RangeError);
  });
});
