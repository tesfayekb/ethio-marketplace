import { describe, expect, it } from "vitest";

import { ADMIN_SECTIONS } from "@/features/admin/sections";

import { TABS } from "./safety-tabs";

type Place = Readonly<{ path: string; door: string }>;

/** INC-1577 — every page of the AI and safety menu group is one of the area's tabs, and back. */
function residue(sections: readonly (Place & { group?: string })[], tabs: readonly Place[]) {
  const area = sections.filter((section) => section.group === "services");
  const same = (a: Place, b: Place) => a.path === b.path && a.door === b.door;
  return [
    ...area
      .filter((section) => !tabs.some((tab) => same(tab, section)))
      .map((s) => `section ${s.path}`),
    ...tabs
      .filter((tab) => !area.some((section) => same(tab, section)))
      .map((t) => `tab ${t.path}`),
  ];
}

const tabs = TABS.map((tab) => ({ path: tab.to, door: tab.door }));
const sections = ADMIN_SECTIONS.map((section) => ({
  path: section.path,
  door: section.door,
  ...("group" in section && typeof section.group === "string" ? { group: section.group } : {}),
}));

describe("safety tabs census (INC-1577)", () => {
  it("SAT-1 every AI and safety section has its tab with the same path and door, and every tab its section", () => {
    expect(residue(sections, tabs)).toEqual([]);
  });

  it("SAT-2 a planted section of the group without a tab fails, and so does a planted tab without a section", () => {
    const planted = { path: "/admin/safety/planted", door: "admin_screening_tests" };
    expect(residue([...sections, { ...planted, group: "services" }], tabs)).toEqual([
      "section /admin/safety/planted",
    ]);
    expect(residue(sections, [...tabs, planted])).toEqual(["tab /admin/safety/planted"]);
  });
});
