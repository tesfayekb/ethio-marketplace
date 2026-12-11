import { afterEach, describe, expect, it, vi } from "vitest";
import { errorText } from "./error-text";
import {
  forgetGateList,
  GATE_MEMORY_MS,
  readLanguageGate,
  type GateLanguage,
} from "./language-gate-memory";

const ROWS: GateLanguage[] = [
  { code: "en", rtl: false },
  { code: "am", rtl: false },
];

function deps(read: () => Promise<Response>, at: number) {
  const log = { error: vi.fn(), warn: vi.fn() };
  return {
    log,
    gate: {
      read,
      log,
      describe: errorText,
      now: () => at,
    },
  };
}

const ok = () => Promise.resolve(new Response(JSON.stringify(ROWS), { status: 200 }));
const slow = () => Promise.reject(new Error("upstream ssr language gate timed out after 1500ms"));

afterEach(() => forgetGateList());

describe("the server's language gate (INC-1576)", () => {
  it("LGM-1 a planted slow read is answered from the kept list, with one warn and no error line", async () => {
    await readLanguageGate(deps(ok, 1_000).gate);
    const { log, gate } = deps(slow, 61_000);
    expect(await readLanguageGate(gate)).toEqual(ROWS);
    expect(log.error).not.toHaveBeenCalled();
    expect(log.warn).toHaveBeenCalledTimes(1);
    expect(log.warn.mock.calls[0]).toEqual([
      "[ssr-gate] answered from the list kept 60s ago:",
      "upstream ssr language gate timed out after 1500ms",
    ]);
  });

  it("LGM-2 with nothing kept, a slow read still logs the [ssr-error] line and answers no languages", async () => {
    const { log, gate } = deps(slow, 1_000);
    expect(await readLanguageGate(gate)).toEqual([]);
    expect(log.error).toHaveBeenCalledWith(
      "[ssr-error] /__root gate fetch threw",
      "upstream ssr language gate timed out after 1500ms",
    );
    expect(log.warn).not.toHaveBeenCalled();
  });

  it("LGM-3 a kept list past its life is not used, and a refused status logs its own line", async () => {
    await readLanguageGate(deps(ok, 1_000).gate);
    const refused = () => Promise.resolve(new Response("", { status: 503 }));
    const { log, gate } = deps(refused, 1_000 + GATE_MEMORY_MS + 1);
    expect(await readLanguageGate(gate)).toEqual([]);
    expect(log.error).toHaveBeenCalledWith("[ssr-error] /__root gate fetch failed", 503);
  });
});
