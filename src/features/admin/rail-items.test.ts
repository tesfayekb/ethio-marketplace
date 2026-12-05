import { expect, it } from "vitest";
import type { NavItem } from "@/config/panels.types";
import { doorPermission } from "@/features/permissions/use-may-call";
import { ADMIN_LEGAL_KEY } from "./legal/use-legal";
import { LEGAL_REVIEW_OVERDUE_KEY } from "./nav-alerts";
import { ADMIN_NAV_ITEMS } from "./rail-items";

const all = (items: readonly NavItem[]): NavItem[] =>
  items.flatMap((item) => [item, ...all(item.children ?? [])]);

it("gives the legal entry the legalReview alert, Operations the jobsAttention alert, and no other entry an alert", () => {
  const items = all(ADMIN_NAV_ITEMS);
  expect(items.filter((item) => item.path === "/admin/legal").map((item) => item.alert)).toEqual([
    "legalReview",
  ]);
  expect(
    items.filter((item) => item.path === "/admin/operations").map((item) => item.alert),
  ).toEqual(["jobsAttention"]);
  expect(
    items
      .filter((item) => item.alert !== undefined)
      .map((item) => item.path)
      .sort(),
  ).toEqual(["/admin/legal", "/admin/operations"]);
});

it("keeps the legal review mark under the admin legal query key", () => {
  expect(LEGAL_REVIEW_OVERDUE_KEY.slice(0, ADMIN_LEGAL_KEY.length)).toEqual([...ADMIN_LEGAL_KEY]);
});

it("places the Monetisation group right after Listings with its one entry and no alert (P-1b, D290)", () => {
  const groups = ADMIN_NAV_ITEMS.map((item) => item.id);
  const listings = groups.indexOf("ad-group-listings");
  expect(listings).toBeGreaterThan(-1);
  expect(groups[listings + 1]).toBe("ad-group-monetisation");
  const group = ADMIN_NAV_ITEMS[listings + 1];
  expect(group?.children?.map((child) => child.path)).toEqual(["/admin/monetisation"]);
  expect(group?.children?.[0]?.alert).toBeUndefined();
  expect(all(ADMIN_NAV_ITEMS).map((item) => item.path)).not.toContain("/admin/packages");
  expect(all(ADMIN_NAV_ITEMS).map((item) => item.path)).not.toContain("/admin/coverage");
});

it("SAF-M3 the Emergency stop menu item has the stop's own permission uf:A34.1", () => {
  const stop = all(ADMIN_NAV_ITEMS).find((item) => item.path === "/admin/safety-stop");
  expect(stop?.id).toBe("ad-safetyStop");
  expect(stop?.requiredPermission).toBe(doorPermission("admin_stop_screening"));
  expect(stop?.icon).toBeDefined();
});
