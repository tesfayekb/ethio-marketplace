import { createHash } from "node:crypto";

import { isE2E } from "@/lib/env-flags";
import { readPass } from "@/server/visitor-pass";

/**
 * Stage 5 (lane R5T, DEC-880, INC-2049) — THE ONE HOME OF A VISITOR'S KEYS. Every key a dial or a
 * counting door is given for a caller who is not signed in is made here, and it is never the
 * internet address as it came: an address is kept as its hash alone. No other file reads the
 * address headers (scripts/conformance/visitor-keys.test.ts).
 *
 *   addressKey  — the hash of the caller's address: the limits that protect a write or a counter.
 *   visitorKey  — the caller's pass when the request carries a valid one (src/server/visitor-pass.ts),
 *                 else the address key: the limits on what a visitor reads, so a person who passed
 *                 the robot check is counted alone and not with everybody behind the same address.
 *   subjectKey  — the hash of a text that is not the address (a typed e-mail address, a chat, a
 *                 browser session id): the limits counted for that subject.
 *
 * `scope` keeps one caller's counts apart under one action (the finder's typing reads): it is part
 * of what is hashed, as it was before this file.
 *
 * EVERY KEY MADE HERE IS 64 HEX CHARACTERS (INC-2016, INC-2061): a counting door may refuse any other
 * form (`consume_catalog_find_rate`), so a pass is kept as the hash of `pass:<id>` (of
 * `<scope>:pass:<id>` with a scope) and never as that text. VK-7 holds the form for all three.
 */
function clientAddress(request: Request): string {
  const testKey = request.headers.get("x-e2e-catalog-find-key")?.trim();
  if (isE2E && testKey) return `e2e:${testKey}`;
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return request.headers.get("cf-connecting-ip")?.trim() || forwarded || "unknown";
}

function sha256(text: string): string {
  return createHash("sha256").update(text).digest("hex");
}

export function addressKey(request: Request, scope?: string): string {
  const address = clientAddress(request);
  return sha256(scope === undefined ? address : `${scope}:${address}`);
}

export type VisitorKey = { key: string; pass: boolean };

export function visitorKey(request: Request, scope?: string): VisitorKey {
  const pass = readPass(request);
  if (pass === null) return { key: addressKey(request, scope), pass: false };
  return {
    key: sha256(scope === undefined ? `pass:${pass}` : `${scope}:pass:${pass}`),
    pass: true,
  };
}

export function subjectKey(text: string): string {
  return sha256(text);
}
