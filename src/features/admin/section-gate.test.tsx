import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { doorPermission } from "@/features/permissions/use-may-call";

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
it("MOS-1 a viewer may open a section exactly when they hold the permission of its page's door", () => {
  for (const section of ADMIN_SECTIONS) {
    const asks = doorPermission(section.door);
    expect(sectionGate([asks])(section.id)).toBe(true);
    expect(sectionGate([])(section.id)).toBe(false);
    expect(sectionGate([`${asks}-not`])(section.id)).toBe(false);
  }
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
    list: ADMIN_SECTIONS.filter((section) => held.includes(doorPermission(section.door))).map(
      (section) => section.id,
    ),
  });
});
