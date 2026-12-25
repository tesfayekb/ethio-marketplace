import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { doorAsks, doorPermission } from "@/features/permissions/use-may-call";

import { useAdminShell } from "./admin-context";
import { AdminShellProvider } from "./admin-shell-provider";
import { sectionGate } from "./section-gate";
import { ADMIN_SECTIONS } from "./sections";
import { useAdminSections } from "./use-admin-sections";

/**
 * PL1 — ONE ANSWER to "may this viewer open that section": they hold the permission of the door
 * the section's page reads first. The menu's list, a link to another section's page and a Guide's
 * next step ask the admin shell's carrier; none types or derives a permission.
 */
it("MOS-1 a viewer may open a section exactly when they hold a permission its page's door asks", () => {
  for (const section of ADMIN_SECTIONS) {
    const asks = doorAsks(section.door);
    expect(asks.length, section.id).toBeGreaterThan(0);
    for (const one of asks) {
      expect(sectionGate([one])(section.id), `${section.id} ${one}`).toBe(true);
      expect(sectionGate([`${one}-not`])(section.id), `${section.id} ${one}`).toBe(false);
    }
    expect(sectionGate([])(section.id)).toBe(false);
  }
});

it("MOS-3 each letter desk's reader alone opens Support, and no other permission does uf:A43.1", () => {
  // Read from the manifest (DPM-7): the list of the row-resource door, one entry for each desk.
  expect(doorAsks("admin_cases")).toHaveLength(3);
  for (const one of doorAsks("admin_cases")) expect(sectionGate([one])("inbox"), one).toBe(true);
  // Another desk's reader, a letter desk's work permission and the console's own entry do not.
  expect(
    sectionGate([
      ...doorAsks("admin_standing_cases"),
      ...doorAsks("admin_case_take"),
      ...doorAsks("admin_case_counts"),
    ])("inbox"),
  ).toBe(false);
});

it("MOS-2 the admin shell's carrier answers it, and the menu's list is the sections it allows", () => {
  const held = [doorPermission("admin_list_monetisation")];
  function Probe() {
    const { mayOpenSection } = useAdminShell();
    const { sections } = useAdminSections();
    return (
      <output data-testid="probe">
        {JSON.stringify({
          monetisation: mayOpenSection("monetisation"),
          countries: mayOpenSection("countries"),
          list: sections.map((section) => section.id),
        })}
      </output>
    );
  }
  render(
    <AdminShellProvider permissions={held} accessDenied={false}>
      <Probe />
    </AdminShellProvider>,
  );
  expect(JSON.parse(screen.getByTestId("probe").textContent ?? "null")).toEqual({
    monetisation: true,
    countries: false,
    list: ADMIN_SECTIONS.filter((section) =>
      doorAsks(section.door).some((one) => held.includes(one)),
    ).map((section) => section.id),
  });
});
