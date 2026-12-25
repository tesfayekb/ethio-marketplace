import { expect, it } from "vitest";
import { amBase } from "@/i18n/locales/am-base";
import { enBase } from "@/i18n/locales/en-base";
import { doorAsks, isRowResourceDoor, stepUpOf } from "@/features/permissions/use-may-call";
import { ADMIN_GROUPS, ADMIN_SECTIONS, type AdminGroupId, sectionForPath } from "./sections";

// ANM-1 (ACT-025) — a menu group's name tells what it holds: the group that
// holds the AI section names AI, in English and in Amharic alike, so a person
// sees AI is inside without opening it. Admin menu by relation: the group is
// "AI and safety" and the section "AI features", so the shared words are AI's
// own ("AI"; "ሰው ሰራሽ አስተውሎት"), in both the group's name and the section's title.
it("ANM-1 the group holding the AI section names it in English and Amharic", () => {
  const ai = ADMIN_SECTIONS.find((section) => section.id === "ai");
  expect(ai).toBeDefined();
  if (!ai || !ai.group) return;
  const group = ADMIN_GROUPS[ai.group as AdminGroupId];
  for (const [catalog, words] of [
    [enBase, "AI"],
    [amBase, "ሰው ሰራሽ አስተውሎት"],
  ] as const) {
    const groupName: string = catalog[group.titleKey as keyof typeof catalog];
    const sectionTitle: string = catalog[ai.titleKey as keyof typeof catalog];
    expect(groupName).toContain(words);
    expect(sectionTitle).toContain(words);
  }
});

it("SEC-ER-1 the errors entry sits between Operations and Audit in System, with the error groups' door", () => {
  const ids = ADMIN_SECTIONS.map((section) => section.id);
  const at = ids.indexOf("errors");
  expect(ids.slice(at - 1, at + 2)).toEqual(["operations", "errors", "audit"]);
  const errors = ADMIN_SECTIONS[at];
  expect(errors?.door).toBe("admin_error_groups");
  expect(errors !== undefined && "group" in errors ? errors.group : null).toBe("system");
});

// PL1 — a section names the door its page reads first: a read, which asks no step-up. The ruled
// stop-only section is the one exception: its page has no first read and its entry names Stop.
// lovable-lx2 part 2a — a row-resource door (a letter desk's cases) is a read here: the map lists
// such a door by its permissions alone, and the section names its reader.
it("SEC-RD-1 every section's door is a read except Emergency stop's ruled write gate", () => {
  for (const section of ADMIN_SECTIONS) {
    if (isRowResourceDoor(section.door)) {
      expect(section.door, section.id).toBe("admin_cases");
      expect(doorAsks(section.door).every((one) => one.endsWith(":view"))).toBe(true);
      continue;
    }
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

it("SAF-X-M1 Exceptions resolves independently of Overview with its own reader uf:A35.1", () => {
  const section = sectionForPath("/admin/safety/exceptions");
  expect(section?.id).toBe("safetyExceptions");
  expect(section?.door).toBe("admin_screening_exceptions");
  expect(section !== null && "group" in section ? section.group : null).toBe("services");
  expect(sectionForPath("/admin/safety")?.id).toBe("safety");
});

it("SAF-L-M1 Decision log resolves independently after Exceptions with its own reader uf:A36.1", () => {
  const section = sectionForPath("/admin/safety/log");
  expect(section?.id).toBe("safetyLog");
  expect(section?.door).toBe("admin_screening_log");
  const ids = ADMIN_SECTIONS.map((entry) => entry.id);
  expect(ids[ids.indexOf("safetyExceptions") + 1]).toBe("safetyLog");
  expect(enBase["admin.section.safetyLog.title"]).toBe("Decision log");
  for (const catalog of [enBase, amBase]) {
    expect(catalog["admin.section.safetyLog.title"]).not.toBe("");
    expect(catalog["admin.section.safetyLog.body"]).not.toBe("");
  }
});

// Stage 3 (LS3A, DEC-686) — the notice control page: one entry under AI and safety, gated by the
// matrix's read (services:view), its words in the base catalogue (the rail draws outside the
// strings gate). The Amharic words arrive with the lane's words turn.
it("NCS-1 Notification control is the first area of Admin settings, the list's last section, with the matrix's door, and resolves its own path; System keeps its three (DEC-702) uf:A42.1", () => {
  const section = sectionForPath("/admin/notices");
  expect(section?.id).toBe("noticeControl");
  expect(section?.door).toBe("admin_notice_matrix");
  expect(section !== null && "group" in section ? section.group : null).toBe("settings");
  const of = (group: AdminGroupId) =>
    ADMIN_SECTIONS.filter((entry) => "group" in entry && entry.group === group).map(
      (entry) => entry.id,
    );
  expect(of("settings")).toEqual(["noticeControl"]);
  expect(of("system")).toEqual(["operations", "errors", "audit"]);
  expect(ADMIN_SECTIONS.at(-1)?.id).toBe("noticeControl");
  expect(ADMIN_GROUPS.settings).toEqual({ id: "settings", titleKey: "admin.nav.group.settings" });
  expect(enBase["admin.nav.group.settings"]).toBe("Admin settings");
  expect(enBase["admin.section.noticeControl.title"]).toBe("Notification control");
  expect(enBase["admin.section.noticeControl.body"]).not.toBe("");
  // The staff notices page keeps its own section and path beside it.
  expect(sectionForPath("/admin/safety/notices")?.id).toBe("safetyNotices");
});
