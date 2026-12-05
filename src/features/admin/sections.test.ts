import { expect, it } from "vitest";
import { amBase } from "@/i18n/locales/am-base";
import { enBase } from "@/i18n/locales/en-base";
import { stepUpOf } from "@/features/permissions/use-may-call";
import { ADMIN_GROUPS, ADMIN_SECTIONS, type AdminGroupId } from "./sections";

// ANM-1 (ACT-025) — a menu group's name tells what it holds: the group that
// holds the AI section names it, in English and in Amharic alike, so a person
// sees AI is inside without opening it.
it("ANM-1 the group holding the AI section names it in English and Amharic", () => {
  const ai = ADMIN_SECTIONS.find((section) => section.id === "ai");
  expect(ai).toBeDefined();
  if (!ai || !ai.group) return;
  const group = ADMIN_GROUPS[ai.group as AdminGroupId];
  for (const catalog of [enBase, amBase]) {
    const groupName: string = catalog[group.titleKey as keyof typeof catalog];
    const sectionTitle: string = catalog[ai.titleKey as keyof typeof catalog];
    expect(groupName).toContain(sectionTitle);
  }
});

it("SEC-ER-1 the errors entry sits right after audit, with the error groups' door and no group", () => {
  const at = ADMIN_SECTIONS.findIndex((section) => section.id === "errors");
  expect(at).toBeGreaterThan(0);
  expect(ADMIN_SECTIONS[at - 1]?.id).toBe("audit");
  const errors = ADMIN_SECTIONS[at];
  expect(errors?.door).toBe("admin_error_groups");
  expect(errors !== undefined && "group" in errors).toBe(false);
});

// PL1 — a section names the door its page reads first: a read, which asks no step-up. The ruled
// stop-only section is the one exception: its page has no first read and its entry names Stop.
it("SEC-RD-1 every section's door is a read except Emergency stop's ruled write gate", () => {
  for (const section of ADMIN_SECTIONS) {
    expect(stepUpOf(section.door), section.id).toBe(section.id === "safetyStop" ? "row" : null);
  }
});

// Stage 2 screens, part A — the AI and safety area: one entry under Services, gated by the
// overview's read (screening:view), its words in both base catalogues.
it("SAF-M1 the safety entry sits under Services with the overview's door and its own words uf:A31.1", () => {
  const safety = ADMIN_SECTIONS.find((section) => section.id === "safety");
  expect(safety?.path).toBe("/admin/safety");
  expect(safety?.door).toBe("admin_screening_overview");
  expect(safety !== undefined && "group" in safety ? safety.group : null).toBe("services");
  for (const catalog of [enBase, amBase]) {
    expect(catalog["admin.section.safety.title"]).not.toBe("");
    expect(catalog["admin.section.safety.body"]).not.toBe("");
  }
});

it("SAF-M2 Emergency stop is a top-level sibling section with the stop's own gate uf:A34.1", () => {
  const stop = ADMIN_SECTIONS.find((section) => section.id === "safetyStop");
  expect(stop?.path).toBe("/admin/safety-stop");
  expect(stop?.door).toBe("admin_stop_screening");
  expect(stop !== undefined && "group" in stop ? stop.group : null).toBe("services");
  expect(stop?.path.startsWith("/admin/safety/")).toBe(false);
  expect(enBase["admin.section.safetyStop.title"]).toBe("Emergency stop");
  for (const catalog of [enBase, amBase]) {
    expect(catalog["admin.section.safetyStop.title"]).not.toBe("");
    expect(catalog["admin.section.safetyStop.body"]).not.toBe("");
  }
});
