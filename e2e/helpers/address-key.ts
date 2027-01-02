import { createHash } from "node:crypto";

/**
 * The key a dial counts a test's own address under: the E2E build reads the header
 * `x-e2e-catalog-find-key` as the address `e2e:<tag>` and keeps its hash (src/server/visitor-key.ts).
 * A test sets or removes its own counter by this key and no other.
 */
export const addressKeyOf = (tag: string): string =>
  createHash("sha256").update(`e2e:${tag}`).digest("hex");

/**
 * The key a dial counts a pass under (`visitorKey`): the hash of `pass:<id>`, of `<scope>:pass:<id>`
 * with a scope. A pass is never kept as that text (INC-2061).
 */
export const passKeyOf = (id: string, scope?: string): string =>
  createHash("sha256")
    .update(scope === undefined ? `pass:${id}` : `${scope}:pass:${id}`)
    .digest("hex");
