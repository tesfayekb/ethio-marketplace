import { describe, expect, it } from "vitest";

import {
  callableBy,
  readCatalogue,
  type Catalogue,
  type CatalogueFunction,
} from "../doors/catalogue";
import { TREE_SCAN_MS } from "./kit";
import { sqlCodeOf } from "./migration-reader";
import { plantedCatalogue, plantedFunction } from "./planted-functions";

/**
 * Cursor stage 3 x2 (contract 8) — THE SHOP'S RIGHTS AND THE STAFF'S PERMISSIONS NEVER MEET.
 *
 * - CF-SHOP-1: no shop door's body calls the staff permission functions (`has_permission`, the
 *   staff classes of `door_context`), and no staff door's body asks the shop-right functions;
 * - CF-SHOP-2: every shop door (a browser-callable function that takes a shop and is no staff
 *   door) asks `shop_gate` or `shop_right` on every call; a role or a right passed in is no answer.
 *
 * No allowlist. It reads each function's newest declaration.
 */
const STAFF = /\bhas_permission\s*\(|\bdoor_context\s*\(\s*'staff(?:-reader)?'/i;
const STAFF_DOOR = /\bdoor_context\s*\(\s*'staff(?:-reader)?'/i;
const SHOP_RIGHT = /\bshop_(?:gate|right)\s*\(/i;

const browser = (fn: CatalogueFunction) =>
  callableBy(fn, "anon") || callableBy(fn, "authenticated");
const isShopDoor = (fn: CatalogueFunction, code: string) =>
  browser(fn) && !STAFF_DOOR.test(code) && fn.argNames.includes("p_shop");

export function shopFindings(catalogue: Catalogue): string[] {
  const findings: string[] = [];
  for (const fn of catalogue.functions.values()) {
    const code = sqlCodeOf(fn.body);
    const shop =
      isShopDoor(fn, code) || (browser(fn) && !STAFF_DOOR.test(code) && SHOP_RIGHT.test(code));
    if (shop && STAFF.test(code)) findings.push(`${fn.name} is a shop door that asks staff rights`);
    if (STAFF_DOOR.test(code) && SHOP_RIGHT.test(code))
      findings.push(`${fn.name} is a staff door that asks shop rights`);
    if (isShopDoor(fn, code) && !SHOP_RIGHT.test(code))
      findings.push(`${fn.name} takes a shop and asks no shop right`);
  }
  return findings.sort();
}

describe("the shop's rights (cursor-stage3-x2)", () => {
  it(
    "CF-SHOP-1 no shop door asks a staff permission and no staff door a shop right",
    () => {
      const real = readCatalogue(process.cwd());
      expect([...real.functions.values()].some((fn) => fn.name === "shop_member_add")).toBe(true);
      expect(shopFindings(real)).toEqual([]);
      const planted = plantedCatalogue(
        plantedFunction(
          "shop_probe",
          "p_shop uuid",
          "  PERFORM public.shop_gate(auth.uid(), p_shop, 'members');\n  IF public.has_permission(auth.uid(), 'support', 'work') THEN NULL; END IF;",
          "browser",
        ),
        plantedFunction(
          "admin_probe",
          "p_id uuid",
          "  PERFORM public.door_context('staff', 'support', 'work', NULL, NULL, 'global');\n  PERFORM public.shop_right(auth.uid(), p_id, 'messages');",
          "browser",
        ),
      );
      expect(shopFindings(planted)).toEqual([
        "admin_probe is a staff door that asks shop rights",
        "shop_probe is a shop door that asks staff rights",
      ]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-SHOP-2 every shop door asks the shop's right on each call, never an argument",
    () => {
      const planted = plantedCatalogue(
        plantedFunction(
          "shop_trusting",
          "p_shop uuid, p_role text",
          "  IF p_role = 'owner' THEN UPDATE public.shops SET state = 'closed' WHERE id = p_shop; END IF;",
          "browser",
        ),
      );
      expect(shopFindings(planted)).toEqual(["shop_trusting takes a shop and asks no shop right"]);
    },
    TREE_SCAN_MS,
  );
});
