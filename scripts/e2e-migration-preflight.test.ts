import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { spawnSync } from "node:child_process";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  appliedVersionsFromLedger,
  capturedKeyAnswers,
  failedAnswer,
  keysOnly,
  keyVerdict,
  proveKeys,
  type KeyProofResult,
  type AskKey,
  type KeyAnswer,
  type LedgerAnswer,
} from "./e2e-migration-preflight";
import { serviceKeyLine } from "../e2e/global-setup";

/**
 * INC-1428 — a staging key replaced on the server is named by its variable. The refused
 * answers are CAPTURED (scripts/fixtures/staging-key-answers/: what ethio-staging said to a
 * random key, once in the publishable key's shape and once in a legacy token's; the command
 * is in the file and in capture.ts.txt). The keys below are made at run time (rule 50, INC-983).
 */

const PUBLISHABLE = "E2E_SUPABASE_PUBLISHABLE_KEY";
const SERVICE = "E2E_SUPABASE_SERVICE_ROLE_KEY";
const REFUSAL =
  " — ethio-staging answered 401 (Invalid API key); replace the copy this run holds with a live key";

const made = () => ({
  [PUBLISHABLE]: `sb_publishable_${randomBytes(16).toString("base64url")}_${randomBytes(6).toString("base64url")}`,
  [SERVICE]: randomBytes(32).toString("base64url"),
});

const envOf = (keys: Record<string, string>): NodeJS.ProcessEnv => ({
  E2E_SUPABASE_URL: "https://staging-ref.example.test",
  ...keys,
});

const captured = capturedKeyAnswers();
const settingsRefusals = captured.map((answer) => answer.settingsRead);
const ledgerRefusals = captured.map((answer) => answer.ledgerCallRaw);

const held = (status: number, body = ""): KeyAnswer => ({ kind: "answered", status, body });

/** An asker that answers each variable as the table says, and records the ledger like the real one. */
function askAs(table: Record<string, KeyAnswer>, ledger?: LedgerAnswer): AskKey {
  return async (entry, _url, _key, kept) => {
    if (ledger && entry.variable === SERVICE) kept.ledger = ledger;
    const answer = table[entry.variable];
    if (!answer) throw new Error(`no answer planned for ${entry.variable}`);
    return answer;
  };
}

/** Every line the run writes (stdout and stderr), by capture. */
function captureOutput(): { lines: () => string[] } {
  const written: string[] = [];
  const take = (...parts: unknown[]) => {
    written.push(parts.map((part) => String(part)).join(" "));
  };
  vi.spyOn(console, "log").mockImplementation(take);
  vi.spyOn(console, "error").mockImplementation(take);
  return { lines: () => written.flatMap((entry) => entry.split("\n")) };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("the setup's key line (GSK-1)", () => {
  it("GSK-1 the line says whether the service key is set and holds no length or part of it", () => {
    const key = randomBytes(41).toString("base64url");
    const set = serviceKeyLine(key);
    expect(set).toBe("[e2e:setup] E2E_SUPABASE_SERVICE_ROLE_KEY present = true");
    expect(set).not.toMatch(/length|\(|\b41\b/);
    expect(set).not.toContain(key.slice(0, 4));
    expect(serviceKeyLine("")).toBe("[e2e:setup] E2E_SUPABASE_SERVICE_ROLE_KEY present = false");
    expect(serviceKeyLine(undefined)).toBe(
      "[e2e:setup] E2E_SUPABASE_SERVICE_ROLE_KEY present = false",
    );
  });
});

describe("the staging key proof (INC-1428)", () => {
  it("STK-1 a refused publishable key gives the one line with its variable's name and exit 1", async () => {
    expect(settingsRefusals.length).toBeGreaterThanOrEqual(2);
    for (const refusal of settingsRefusals) {
      const output = captureOutput();
      const code = await keysOnly(
        envOf(made()),
        askAs({ [PUBLISHABLE]: held(refusal.status, refusal.body), [SERVICE]: held(200) }),
      );
      expect(code).toBe(1);
      const line = `STAGING KEY REFUSED: ${PUBLISHABLE}${REFUSAL}`;
      expect(output.lines()).toEqual([line, `::error::${line}`]);
      vi.restoreAllMocks();
    }
  });

  it("STK-2 a refused service key gives its own line and never the degraded notice", async () => {
    for (const refusal of ledgerRefusals) {
      const output = captureOutput();
      const result = await proveKeys(
        envOf(made()),
        askAs({
          [PUBLISHABLE]: held(200, "{}"),
          [SERVICE]: held(refusal.status, refusal.body),
        }),
      );
      expect(result.lines).toEqual([`STAGING KEY REFUSED: ${SERVICE}${REFUSAL}`]);
      expect(result.ledger).toBeNull();
      expect(output.lines().join("\n")).not.toContain("PREFLIGHT DEGRADED");
      vi.restoreAllMocks();
    }
  });

  it("STK-3 an unset or empty variable is named with (unset), whichever it is", async () => {
    const ask = askAs({ [PUBLISHABLE]: held(200, "{}"), [SERVICE]: held(200) });
    const keys = made();
    expect((await proveKeys(envOf({ ...keys, [PUBLISHABLE]: "" }), ask)).lines).toEqual([
      `STAGING KEY REFUSED: ${PUBLISHABLE} — (unset); replace the copy this run holds with a live key`,
    ]);
    const { [SERVICE]: _service, ...onlyPublishable } = keys;
    expect((await proveKeys(envOf(onlyPublishable), ask)).lines).toEqual([
      `STAGING KEY REFUSED: ${SERVICE} — (unset); replace the copy this run holds with a live key`,
    ]);
    expect((await proveKeys(envOf({ [PUBLISHABLE]: "", [SERVICE]: "" }), ask)).lines).toHaveLength(
      2,
    );
  });

  it("STK-4 a transport failure, a deadline and a 5xx give STAGING UNREACHABLE and no key verdict", async () => {
    const keys = made();
    // A server on loopback that answers 503 to everything: the real requests, no stand-in.
    const server = createServer((_req, res) => {
      res.statusCode = 503;
      res.end("upstream unavailable");
    });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const address = server.address();
    const origin =
      typeof address === "object" && address !== null ? `http://127.0.0.1:${address.port}` : "";
    expect(origin).not.toBe("");
    const at = (url: string) => ({ ...envOf(keys), E2E_SUPABASE_URL: url });
    let fiveHundred: KeyProofResult;
    try {
      fiveHundred = await proveKeys(at(origin));
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
    expect(fiveHundred.lines).toEqual([
      `STAGING UNREACHABLE: the settings read (${PUBLISHABLE}) answered 503`,
      `STAGING UNREACHABLE: the ledger call (${SERVICE}) answered 503`,
    ]);
    // A transport failure: the server is closed, nothing listens on its port.
    const failed = await proveKeys(at(origin));
    expect(failed.lines).toHaveLength(2);
    for (const line of failed.lines) {
      expect(line).toMatch(
        /^STAGING UNREACHABLE: the (?:settings read|ledger call) \(E2E_SUPABASE_[A-Z_]+_KEY\) did not reach ethio-staging/,
      );
    }
    // A deadline.
    expect(failedAnswer({ name: "TimeoutError" })).toEqual({
      kind: "failed",
      what: "ran past its 10 s deadline",
    });
    const late = await proveKeys(
      envOf(keys),
      askAs({ [PUBLISHABLE]: failedAnswer({ name: "TimeoutError" }), [SERVICE]: held(200) }),
    );
    expect(late.lines).toEqual([
      `STAGING UNREACHABLE: the settings read (${PUBLISHABLE}) ran past its 10 s deadline`,
    ]);
    // No key verdict anywhere, and the verdict function agrees for every 5xx.
    for (const result of [fiveHundred, failed, late]) {
      expect(result.lines.join("\n")).not.toContain("STAGING KEY REFUSED");
      expect(result.ledger).toBeNull();
    }
    for (const status of [500, 502, 503, 504]) {
      expect(keyVerdict(status, '{"message":"Invalid API key"}')).toEqual({
        kind: "unreachable",
        what: `answered ${status}`,
      });
    }
  });

  it("STK-5 no line the preflight prints holds a key or more than the body's message", async () => {
    const keys = made();
    const jwt = `eyJ${randomBytes(9).toString("base64url")}.eyJ${randomBytes(12).toString("base64url")}.${randomBytes(16).toString("base64url")}`;
    const bodies = [
      JSON.stringify({
        message: `Invalid API key ${keys[PUBLISHABLE]} and token ${jwt} and ${keys[SERVICE]} ${"x".repeat(300)}`,
        hint: "A HINT THAT IS NOT THE MESSAGE",
        details: "DETAILS THAT ARE NOT THE MESSAGE",
      }),
      `Unregistered API key ${keys[PUBLISHABLE]}`,
    ];
    for (const [index, body] of bodies.entries()) {
      const output = captureOutput();
      const code = await keysOnly(
        envOf(keys),
        askAs({ [PUBLISHABLE]: held(401, body), [SERVICE]: held(401, body) }),
      );
      expect(code).toBe(1);
      const printed = output.lines();
      expect(printed.length).toBeGreaterThan(0);
      for (const value of Object.values(keys)) {
        for (let at = 0; at + 8 <= value.length; at += 1) {
          expect(printed.join("\n")).not.toContain(value.slice(at, at + 8));
        }
      }
      expect(printed.join("\n")).not.toContain(jwt.slice(0, 12));
      expect(printed.join("\n")).not.toContain("NOT THE MESSAGE");
      const said = printed[0]?.match(/\((.*)\); replace/)?.[1] ?? "";
      expect(said.length).toBeLessThanOrEqual(120);
      // A JSON body gives its message field (keys masked); a plain-text body has none to give.
      if (index === 0) expect(said).toContain("[masked]");
      else expect(said).toBe("no message");
      vi.restoreAllMocks();
    }
  });

  it("STK-6 the parity step's loop reads a refusal log as fail-at-once and a behind log as wait", async () => {
    const workflow = readFileSync(".github/workflows/ci.yml", "utf8");
    const loop = /if ! grep -q "([^"]+)" preflight\.log; then\n\s+exit 1/.exec(workflow);
    expect(loop?.[1]).toBe("STAGING BEHIND");
    const grepPattern = loop?.[1] ?? "";
    const reads = (log: string) =>
      spawnSync("grep", ["-q", grepPattern], { input: log }).status === 0;

    // The refusal log: what `tee preflight.log` holds after a refused run (both copies of a line).
    const output = captureOutput();
    await keysOnly(
      envOf(made()),
      askAs({
        [PUBLISHABLE]: held(401, '{"message":"Unregistered API key"}'),
        [SERVICE]: held(200),
      }),
    );
    const refusalLog = `${output.lines().join("\n")}\n`;
    expect(refusalLog).toContain("STAGING KEY REFUSED");
    expect(reads(refusalLog)).toBe(false); // no match: `if ! grep` is true, the loop exits 1 at once
    expect(
      reads("STAGING BEHIND: apply 20260101000000_a.sql to ethio-staging before E2E can pass\n"),
    ).toBe(true);
    const unreachable = await proveKeys(
      envOf(made()),
      askAs({ [PUBLISHABLE]: held(503), [SERVICE]: held(200) }),
    );
    expect(reads(`${unreachable.lines.join("\n")}\n`)).toBe(false);
  });

  it("STK-8 a caller that holds one key proves that entry alone, and an unknown name is an error", async () => {
    const asked: string[] = [];
    const ask: AskKey = async (entry) => {
      asked.push(entry.variable);
      const refusal = ledgerRefusals[0];
      if (!refusal) throw new Error("no captured refusal");
      return held(refusal.status, refusal.body);
    };
    const keys = made();
    const { [PUBLISHABLE]: _publishable, ...serviceOnly } = keys;
    const result = await proveKeys(envOf(serviceOnly), ask, [SERVICE]);
    expect(result.lines).toEqual([`STAGING KEY REFUSED: ${SERVICE}${REFUSAL}`]);
    expect(asked).toEqual([SERVICE]);
    await expect(proveKeys(envOf(keys), ask, ["E2E_NO_SUCH_KEY"])).rejects.toThrow(
      "no key proof for E2E_NO_SUCH_KEY",
    );
  });

  it("STK-7 a missing ledger function is still the degraded mode, and only that", async () => {
    // Not captured: a real answer to an absent function needs a real key, which this test never sends.
    // The shape is the one the preflight's own branch reads: the gateway let the key through (404).
    const absent: LedgerAnswer = {
      status: 404,
      rows: null,
      error: {
        message: "Could not find the function public.e2e_migration_ledger without parameters",
        code: "PGRST202",
      },
    };
    const output = captureOutput();
    const result = await proveKeys(
      envOf(made()),
      askAs(
        { [PUBLISHABLE]: held(200, "{}"), [SERVICE]: held(404, JSON.stringify(absent.error)) },
        absent,
      ),
    );
    expect(result.lines).toEqual([]);
    expect(result.ledger).toEqual(absent);
    expect(appliedVersionsFromLedger(absent)).toBeNull();
    const notice = output.lines().filter((line) => line.includes("PREFLIGHT DEGRADED"));
    expect(notice).toHaveLength(1);
    expect(notice[0]).toContain("apply 20260817054246");
    // A held ledger is read as it is.
    expect(appliedVersionsFromLedger({ status: 200, rows: ["1", "2"], error: null })).toEqual([
      "1",
      "2",
    ]);
  });
});
