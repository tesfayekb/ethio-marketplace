import { expect, it } from "vitest";
import type { NavItem } from "@/config/panels.types";
import { doorPermission } from "@/features/permissions/use-may-call";
import { ADMIN_LEGAL_KEY } from "./legal/use-legal";
import { LEGAL_REVIEW_OVERDUE_KEY } from "./nav-alerts";
import { ADMIN_NAV_ITEMS } from "./rail-items";
import { ADMIN_SECTIONS, sectionById, sectionGroupId } from "./sections";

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

it("AMR-1 the menu follows the flow of the work: Notifications first, eight groups in order, each child in order, Settings last (admin menu by relation; LS3B)", () => {
  expect(ADMIN_NAV_ITEMS.map((item) => item.id)).toEqual([
    "ad-safetyNotices",
    "ad-group-listings",
    "ad-group-services",
    "ad-group-people",
    "ad-group-categories",
    "ad-group-locations",
    "ad-group-monetisation",
    "ad-group-content",
    "ad-group-system",
    "ad-settings",
  ]);
  expect(ADMIN_NAV_ITEMS.map((item) => item.children?.map((child) => child.path))).toEqual([
    undefined,
    ["/admin/listings", "/admin/screening"],
    [
      "/admin/safety",
      "/admin/safety/exceptions",
      "/admin/safety/log",
      "/admin/safety/readings",
      "/admin/safety/dials",
      "/admin/safety/policy",
      "/admin/safety/words",
      "/admin/safety/languages",
      "/admin/safety/quality",
      "/admin/safety-stop",
      "/admin/ai",
    ],
    ["/admin/users", "/admin/roles"],
    ["/admin/categories", "/admin/attributes", "/admin/images"],
    ["/admin/places", "/admin/countries"],
    ["/admin/monetisation"],
    ["/admin/translations", "/admin/legal"],
    ["/admin/operations", "/admin/errors", "/admin/audit", "/admin/notices"],
    undefined,
  ]);
  expect(ADMIN_NAV_ITEMS.map((item) => item.testid)).toContain("admin-group-services");
  expect(all(ADMIN_NAV_ITEMS).map((item) => item.path)).not.toContain("/admin/packages");
  expect(all(ADMIN_NAV_ITEMS).map((item) => item.path)).not.toContain("/admin/coverage");
});

it("AMR-2 Dials and Policy are entries gated by their own reader doors", () => {
  const items = all(ADMIN_NAV_ITEMS);
  expect(items.find((item) => item.id === "ad-safetyDials")?.requiredPermission).toBe(
    doorPermission("admin_screening_dials"),
  );
  expect(items.find((item) => item.id === "ad-safetyPolicy")?.requiredPermission).toBe(
    doorPermission("admin_screening_policy"),
  );
  expect(items.find((item) => item.id === "ad-safetyWords")?.requiredPermission).toBe(
    doorPermission("admin_screening_words"),
  );
});

it("AMR-3 the menu shows the section's navKey; the home card and heading keep its title", () => {
  const items = all(ADMIN_NAV_ITEMS);
  const label = (id: string) => items.find((item) => item.id === `ad-${id}`)?.labelKey;
  expect(label("safety")).toBe("admin.safety.tabs.overview");
  expect(label("safetyDials")).toBe("admin.safety.tabs.dials");
  expect(label("safetyPolicy")).toBe("admin.safety.tabs.policy");
  expect(label("safetyWords")).toBe("admin.safety.tabs.words");
  expect(sectionById("safetyWords").titleKey).toBe("admin.section.safetyWords.title");
  expect(sectionById("safety").titleKey).toBe("admin.section.safety.title");
  expect(sectionById("safetyDials").titleKey).toBe("admin.section.safetyDials.title");
  expect(label("listings")).toBe(sectionById("listings").titleKey);
});

it("AMR-5 the Admin panel's Notifications row is the staff notices section: a top row the menu places first, named Notifications as its page is, carrying the Admin panel's unseen count and its reader door's permission; no other admin row carries a count uf:S6b.9", () => {
  const items = all(ADMIN_NAV_ITEMS);
  const row = items.find((item) => item.id === "ad-safetyNotices");
  expect(row?.path).toBe("/admin/safety/notices");
  expect(row?.labelKey).toBe("nav.notifications");
  expect(row?.unseen).toBe("admin");
  expect(row?.requiredPermission).toBe(doorPermission("admin_screening_notices"));
  expect(sectionById("safetyNotices").titleKey).toBe("nav.notifications");
  expect(ADMIN_NAV_ITEMS[0]?.id).toBe("ad-safetyNotices");
  expect(sectionGroupId(sectionById("safetyNotices"))).toBeNull();
  expect(items.filter((item) => item.unseen !== undefined).map((item) => item.id)).toEqual([
    "ad-safetyNotices",
  ]);
});

it("AMR-6 Notification control is the last entry of System, gated by the matrix's read, with a glyph no sibling shares", () => {
  const items = all(ADMIN_NAV_ITEMS);
  const item = items.find((entry) => entry.id === "ad-noticeControl");
  expect(item?.path).toBe("/admin/notices");
  expect(item?.labelKey).toBe("admin.section.noticeControl.title");
  expect(item?.requiredPermission).toBe(doorPermission("admin_notice_matrix"));
  expect(item?.icon).toBeDefined();
  const siblings = ADMIN_NAV_ITEMS.find((group) => group.id === "ad-group-system")?.children;
  expect(siblings?.at(-1)?.id).toBe("ad-noticeControl");
  expect(siblings?.filter((entry) => entry.icon === item?.icon)).toHaveLength(1);
});

it("AMR-7 Settings is the menu's last row to /admin/settings: no section, no permission of its own, and the sections' list keeps its own order (the staff notices stay after Readings) uf:A43.1", () => {
  const last = ADMIN_NAV_ITEMS.at(-1);
  expect(last?.id).toBe("ad-settings");
  expect(last?.path).toBe("/admin/settings");
  expect(last?.labelKey).toBe("settings.navLabel");
  expect(last?.requiredPermission).toBeUndefined();
  expect(last?.children).toBeUndefined();
  const paths: readonly string[] = ADMIN_SECTIONS.map((section) => section.path);
  expect(paths).not.toContain("/admin/settings");
  const ids: readonly string[] = ADMIN_SECTIONS.map((section) => section.id);
  expect(ids.indexOf("safetyNotices")).toBe(ids.indexOf("safetyReadings") + 1);
  expect(ids.indexOf("safetyDials")).toBe(ids.indexOf("safetyNotices") + 1);
});

it("AMR-4 a group never shares its glyph with one of its children", () => {
  for (const group of ADMIN_NAV_ITEMS) {
    for (const child of group.children ?? []) expect(child.icon, child.id).not.toBe(group.icon);
  }
});

it("SAF-M3 the Emergency stop menu item has the stop's own permission uf:A34.1", () => {
  const stop = all(ADMIN_NAV_ITEMS).find((item) => item.path === "/admin/safety-stop");
  expect(stop?.id).toBe("ad-safetyStop");
  expect(stop?.requiredPermission).toBe(doorPermission("admin_stop_screening"));
  expect(stop?.icon).toBeDefined();
});

it("SAF-X-M2 Exceptions uses its reader door and a distinct rail icon uf:A35.1", () => {
  const items = all(ADMIN_NAV_ITEMS);
  const item = items.find((entry) => entry.id === "ad-safetyExceptions");
  expect(item?.path).toBe("/admin/safety/exceptions");
  expect(item?.requiredPermission).toBe(doorPermission("admin_screening_exceptions"));
  expect(item?.labelKey).toBe("admin.safety.tabs.exceptions");
  expect(item?.icon).toBeDefined();
  expect(item?.icon).not.toBe(items.find((entry) => entry.id === "ad-safety")?.icon);
});

it("SAF-L-M2 Decision log uses its reader door and its own rail icon uf:A36.1", () => {
  const items = all(ADMIN_NAV_ITEMS);
  const item = items.find((entry) => entry.id === "ad-safetyLog");
  expect(item?.path).toBe("/admin/safety/log");
  expect(item?.requiredPermission).toBe(doorPermission("admin_screening_log"));
  expect(item?.labelKey).toBe("admin.safety.tabs.log");
  expect(item?.icon).toBeDefined();
  expect(item?.icon).not.toBe(items.find((entry) => entry.id === "ad-safetyExceptions")?.icon);
});
