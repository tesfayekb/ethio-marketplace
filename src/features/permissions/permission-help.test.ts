import { describe, expect, it } from "vitest";

import {
  DOOR_PERMISSIONS,
  ROUTE_PERMISSIONS,
  ROW_RESOURCE_DOORS,
} from "@/features/permissions/door-permissions.generated";
import { ADMIN_PANEL_PERMISSION } from "@/features/permissions/service";
import { enAdmin } from "@/i18n/locales/en-admin";

/**
 * PL2 — THE ROLE EDITOR SAYS WHAT EACH PERMISSION GOVERNS. Every permission a role can be granted
 * is one the door map asks (`DOOR_PERMISSIONS`: each door's permission and an add-or-edit door's
 * `update`; `ROW_RESOURCE_DOORS`: each permission of a door whose resource is its row's;
 * `ROUTE_PERMISSIONS`: each route method's) or one of the two panel markers (the admin
 * panel's, and the member's account panel, which the user role carries). Each has its help line
 * `admin.roles.perm.help.<resource>.<action>` in en-admin.ts; am-admin.ts is typed by en-admin.ts's
 * keys, so the Amharic line exists with it (the compiler judges it). A help line no such permission
 * names is stale and fails.
 *
 * Limit: a live row that no door, route or marker asks would carry no line and this census would not
 * see it. The permission design (DEC-538) leaves no such row: a row nothing asks stays planned, and
 * planned rows are not drawn.
 */

const ACCOUNT_PANEL = "account_panel:access";
const HELP = "admin.roles.perm.help.";

function askedPermissions(): Set<string> {
  const asked = new Set<string>([ADMIN_PANEL_PERMISSION, ACCOUNT_PANEL]);
  for (const entry of Object.values(DOOR_PERMISSIONS)) {
    const cell: { permission: string; update?: string } = entry;
    asked.add(cell.permission);
    if (cell.update !== undefined) asked.add(cell.update);
  }
  // a door whose resource is its row's (a desk's case, a decision's kind) names every permission it can ask
  for (const permissions of Object.values(ROW_RESOURCE_DOORS)) {
    for (const permission of permissions) asked.add(permission);
  }
  for (const methods of Object.values(ROUTE_PERMISSIONS)) {
    for (const permission of Object.values(methods as Record<string, string | null>)) {
      if (permission !== null) asked.add(permission);
    }
  }
  return asked;
}

function helpKeyOf(permission: string): string {
  const [resource, action] = permission.split(":");
  return `${HELP}${resource}.${action}`;
}

/** The asked permissions whose help line the catalogue lacks. */
function missingHelp(catalog: Readonly<Record<string, string>>, asked: Set<string>): string[] {
  return [...asked].filter((permission) => !(helpKeyOf(permission) in catalog)).sort();
}

/** The catalogue's help lines that name no asked permission. */
function staleHelp(catalog: Readonly<Record<string, string>>, asked: Set<string>): string[] {
  const wanted = new Set([...asked].map(helpKeyOf));
  return Object.keys(catalog)
    .filter((key) => key.startsWith(HELP) && !wanted.has(key))
    .sort();
}

describe("PL2 — every permission a role can hold has its help line", () => {
  it("PHL-1 every permission the door map and the panel markers name has its help line in en-admin.ts", () => {
    expect(missingHelp(enAdmin, askedPermissions())).toEqual([]);
  });

  it("PHL-2 every help line names a permission the door map or a panel marker asks", () => {
    expect(staleHelp(enAdmin, askedPermissions())).toEqual([]);
  });

  it("PHL-3 the census finds a planted missing line and a planted stale line", () => {
    const asked = askedPermissions();
    const [first] = [...asked].sort();
    const planted: Record<string, string> = { [`${HELP}e2e_planted.view`]: "x" };
    for (const permission of asked) {
      if (permission !== first) planted[helpKeyOf(permission)] = "x";
    }
    expect(missingHelp(planted, asked)).toEqual([first]);
    expect(staleHelp(planted, asked)).toEqual([`${HELP}e2e_planted.view`]);
  });
});
