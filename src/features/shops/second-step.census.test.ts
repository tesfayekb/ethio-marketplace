import { readFileSync } from "node:fs";

import { describe, expect, it, vi } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "../../../scripts/conformance/kit";

// a test here reads a tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * LSEC3 — A SHOP'S DOOR THAT ASKS THE SECOND STEP IS DRAWN BY THE ONE DRAWER THAT OFFERS IT.
 * The doors below change a shop's people or its state, or read its history: each asks the right
 * `members`, and with it the second step of this sign-in (cursor-stage3-sec1, contract 1). Every
 * source file that calls one of them draws its failure through `ShopFailure`
 * (src/features/shops/shop-failure.tsx), the one place that words `twoStepRequired:session` and
 * offers the code step. A caller that draws such a failure another way leaves a person with a
 * refusal and no step.
 */
const SERVICE = "src/features/shops/shops-service.ts";
const SECOND_STEP: Readonly<Record<string, string>> = {
  readShopActivity: "shop_activity",
  previewShopMember: "shop_member_preview",
  addShopMember: "shop_member_add",
  setShopMemberRole: "shop_member_role_set",
  removeShopMember: "shop_member_remove",
  setShopState: "shop_state_set",
};

/** The text of one exported function of the service, up to the next export. */
function body(service: string, name: string): string {
  const start = service.indexOf(`export async function ${name}(`);
  if (start < 0) return "";
  const next = service.indexOf("\nexport ", start + 1);
  return service.slice(start, next < 0 ? undefined : next);
}

/** Why a source is refused, or nothing: it calls a second-step door and never draws ShopFailure. */
export function stepFindings(name: string, text: string): string[] {
  const calls = Object.keys(SECOND_STEP).filter((fn) => text.includes(fn));
  if (calls.length === 0 || /\bShopFailure\b/.test(text)) return [];
  return [`${name}: calls ${calls.join(", ")} and draws no ShopFailure`];
}

describe("a shop's second step has one drawer (LSEC3)", () => {
  it("SSU-1 each function on the list calls its door in the shops service", () => {
    const service = readFileSync(SERVICE, "utf8");
    for (const [fn, door] of Object.entries(SECOND_STEP))
      expect(body(service, fn), fn).toContain(`"${door}"`);
  });

  it("SSU-2 every caller of a second-step door draws its failure through ShopFailure", () => {
    const sources = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true })
      .map((file) => file.replaceAll("\\", "/"))
      .filter((file) => file !== SERVICE);
    const callers = sources.filter((file) =>
      Object.keys(SECOND_STEP).some((fn) => readFileSync(file, "utf8").includes(fn)),
    );
    expect(callers.length).toBeGreaterThan(0);
    expect(callers.flatMap((file) => stepFindings(file, readFileSync(file, "utf8")))).toEqual([]);
  });

  it("SSU-3 a planted caller with the plain failure notice is refused; one with ShopFailure passes", () => {
    const plain =
      'import { addShopMember } from "./shops-service";\n<FailureNotice error={error} />;';
    expect(stepFindings("x.tsx", plain)).toEqual([
      "x.tsx: calls addShopMember and draws no ShopFailure",
    ]);
    expect(stepFindings("x.tsx", plain.replace("FailureNotice", "ShopFailure"))).toEqual([]);
    expect(stepFindings("x.tsx", 'import { leaveShop } from "./shops-service";')).toEqual([]);
  });
});
