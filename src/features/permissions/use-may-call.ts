import { useCallback } from "react";

import { ownValue } from "@/lib/own-key";

import {
  DOOR_PERMISSIONS,
  ROUTE_PERMISSIONS,
  ROW_RESOURCE_DOORS,
  type PermissionedDoor,
  type PermissionedRoute,
} from "./door-permissions.generated";
import { usePermissions } from "./usePermissions";

/**
 * cursor-bundle-7c Part 3 (INC-1281) — A CONTROL SHOWS WHAT ITS DOOR ALLOWS. A control that calls
 * a door names the door, never a copy of its permission: the permission is the manifest's
 * (`door-permissions.generated.ts`, from scripts/doors/manifest.txt). A control that calls a route
 * names the route and its method, answered from the route's own `auth: { staff }` (or its import
 * family's permission); a route that asks none is OPEN and answers yes. Visibility only: every
 * door and route still checks (`door_context`, `defineRoute`).
 *
 * A door the manifest lacks, or one that asks no permission, does not type. While the
 * permissions load, or when their read failed, nothing is allowed: the read's own failure is
 * drawn by the shell's notice, as before (`usePermissions`'s `error`).
 *
 * lovable-lx2 part 2a (decision C) — A DOOR WHOSE ROW NAMES ITS RESOURCE (`ROW_RESOURCE_DOORS`: a
 * letter desk's case, a decision under review) asks any one of several permissions: `doorAsks`
 * answers the list, and a control that knows its row's resource names it (`resource`), so the
 * list's entry of that resource alone decides.
 */

type RouteMethod<R extends PermissionedRoute> = keyof (typeof ROUTE_PERMISSIONS)[R] & string;

export type { PermissionedDoor };

/** A door whose row names the resource it asks: it lists every permission of which one is enough. */
export type RowResourceDoor = keyof typeof ROW_RESOURCE_DOORS;

/** The resources such a row can name: the three letter desks, and the two a decision is reviewed under. */
export type RowResource =
  | "support"
  | "privacy_requests"
  | "legal_requests"
  | "screening"
  | "standing";

/** Whether a door is one whose row names its resource (the generated map's own keys). */
export function isRowResourceDoor(
  door: PermissionedDoor | RowResourceDoor,
): door is RowResourceDoor {
  return Object.hasOwn(ROW_RESOURCE_DOORS, door);
}

/**
 * What a door asks, as a list of which any one is enough: the one permission of a permissioned
 * door, the manifest's list of a row-resource door.
 */
export function doorAsks(door: PermissionedDoor | RowResourceDoor): readonly string[] {
  return isRowResourceDoor(door) ? ROW_RESOURCE_DOORS[door] : [DOOR_PERMISSIONS[door].permission];
}

/** A door of either map as a control's target, for a caller that holds one by its union (each half types on its own). */
export function doorTarget(door: PermissionedDoor | RowResourceDoor): CallTarget {
  if (isRowResourceDoor(door)) return { door };
  return { door };
}

/** A row-resource door's list, or its entry of one resource alone when the row's resource is named. */
function rowResourceAsks(
  door: RowResourceDoor,
  resource: RowResource | undefined,
): readonly string[] {
  const asks: readonly string[] = ROW_RESOURCE_DOORS[door];
  return resource === undefined ? asks : asks.filter((one) => one.startsWith(`${resource}:`));
}

/**
 * An add-or-edit door (`<resource>:create+update`) asks create to add and update to change: its map entry
 * names `update` beside `permission`. A control that changes an existing row says `act: "update"`.
 */
export type CallTarget =
  | { door: PermissionedDoor; act?: "update" }
  | { door: RowResourceDoor; resource?: RowResource }
  | { [R in PermissionedRoute]: { route: R; method: RouteMethod<R> } }[PermissionedRoute];

/** The permission a door asks: the manifest's, never a copy (a door always asks one). */
export function doorPermission(door: PermissionedDoor): string {
  return DOOR_PERMISSIONS[door].permission;
}

/** The permission a door asks for an act: its `update` where the map has one and the act is update, its one permission otherwise. */
function doorPermissionFor(door: PermissionedDoor, act: "update" | undefined): string {
  const entry: { permission: string; update?: string } = DOOR_PERMISSIONS[door];
  return act === "update" ? (entry.update ?? entry.permission) : entry.permission;
}

/**
 * The permission a target asks; null for an OPEN route. A row-resource door asks a LIST
 * (`permissionsOf`); here it answers that list's first entry, so a caller that compares one
 * permission is never looser than the door (a held later entry is not counted), and a resource the
 * door has no entry for answers the empty string, which nobody holds.
 */
export function permissionOf(target: CallTarget): string | null {
  if ("route" in target) {
    const methods: Readonly<Record<string, string | null>> = ROUTE_PERMISSIONS[target.route];
    return ownValue(methods, target.method) ?? null;
  }
  if (isRowResourceDoor(target.door))
    return (
      rowResourceAsks(target.door, "resource" in target ? target.resource : undefined)[0] ?? ""
    );
  return doorPermissionFor(target.door, "act" in target ? target.act : undefined);
}

/** The permissions a target asks, of which any one is enough; null for an OPEN route. */
export function permissionsOf(target: CallTarget): readonly string[] | null {
  if ("door" in target && isRowResourceDoor(target.door))
    return rowResourceAsks(target.door, "resource" in target ? target.resource : undefined);
  const one = permissionOf(target);
  return one === null ? null : [one];
}

/**
 * The door's step-up cell: `row` when the permission's row decides, `none` for a recorded
 * opt-out, null when the manifest names none (a read).
 */
export function stepUpOf(door: PermissionedDoor): "row" | "none" | null {
  return DOOR_PERMISSIONS[door].stepUp;
}

export function useMayCall({ enabled = true }: { enabled?: boolean } = {}) {
  const { permissions, loading, error } = usePermissions({ enabled });
  const mayCall = useCallback(
    (target: CallTarget): boolean => {
      const asks = permissionsOf(target);
      return asks === null || asks.some((one) => permissions.includes(one));
    },
    [permissions],
  );
  return { mayCall, loading, error };
}
