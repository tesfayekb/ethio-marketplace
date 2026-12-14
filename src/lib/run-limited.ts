/**
 * INC-1612 — THE ONE RUNNER of a staff action over a list: `work` is called once per item, in the
 * list's order, with at most `limit` calls in flight at once (1 runs them one after another).
 * A `work` that throws stops new starts; the calls already in flight settle, then the first
 * failure is thrown. A caller that must go on past a failed item catches inside `work` (F4: it
 * names the item). AWL-1 (run-limited.census.test.ts) refuses a staff loop that awaits one call per
 * item past a failure outside this runner.
 */
export async function runLimited<T>(
  items: readonly T[],
  limit: number,
  work: (item: T, index: number) => Promise<void>,
): Promise<void> {
  if (!Number.isInteger(limit) || limit < 1) throw new RangeError(`runLimited limit ${limit}`);
  let next = 0;
  let failure: { error: unknown } | null = null;
  const lane = async () => {
    while (failure === null && next < items.length) {
      const index = next;
      next += 1;
      try {
        await work(items[index] as T, index);
      } catch (error) {
        failure ??= { error };
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, lane));
  if (failure !== null) throw (failure as { error: unknown }).error;
}
