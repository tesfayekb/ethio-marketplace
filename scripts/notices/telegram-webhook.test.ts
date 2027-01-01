import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

/**
 * cursor-stage3-set1 — the operator's script over the moved registration (its own proofs, TGA-7
 * among them, are src/server/telegram/webhook-register.test.ts).
 */
describe("the webhook's script", () => {
  it("SET1-2 the script runs the server's registration and prints its one line; with no origin it calls nothing and ends 1", () => {
    const run = spawnSync("bun", ["--no-env-file", "scripts/notices/telegram-webhook.ts"], {
      encoding: "utf8",
      env: { NODE_ENV: "test", PATH: process.env["PATH"] },
      timeout: 60_000,
    });
    expect(run.stdout.trim()).toBe(
      "name the site's https origin, as the first word after the script",
    );
    expect(run.status).toBe(1);
  }, 70_000);
});
