import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  DOOR_PERMISSIONS,
  ROUTE_PERMISSIONS,
  ROW_RESOURCE_DOORS,
} from "./door-permissions.generated";
import {
  doorAsks,
  isRowResourceDoor,
  permissionOf,
  permissionsOf,
  stepUpOf,
  useMayCall,
} from "./use-may-call";
import { usePermissions } from "./usePermissions";

vi.mock("./usePermissions", () => ({ usePermissions: vi.fn() }));

const read = vi.mocked(usePermissions);

function answers(permissions: string[], state: { loading?: boolean; error?: Error } = {}) {
  read.mockReturnValue({
    permissions,
    loading: state.loading ?? false,
    error: state.error ?? null,
    retry: vi.fn(),
    has: (permission: string) => permissions.includes(permission),
  });
}

afterEach(() => read.mockReset());

describe("useMayCall (cursor-bundle-7c Part 3, INC-1281)", () => {
  it("MAYC-1 a door's permission and step-up are the manifest's", () => {
    expect(permissionOf({ door: "admin_reorder_categories" })).toBe(
      DOOR_PERMISSIONS.admin_reorder_categories.permission,
    );
    expect(stepUpOf("admin_reorder_categories")).toBe("none");
    expect(stepUpOf("admin_add_category_pointer")).toBe("row");
    expect(stepUpOf("admin_ai_features")).toBeNull();
  });

  it("MAYC-2 a route's permission is its method's declared one; an OPEN route asks none", () => {
    expect(permissionOf({ route: "/api/translate", method: "POST" })).toBe(
      ROUTE_PERMISSIONS["/api/translate"].POST,
    );
    expect(permissionOf({ route: "/api/admin/categories/import", method: "POST" })).toBe(
      "categories:import",
    );
    expect(permissionOf({ route: "/api/catalog/find", method: "GET" })).toBeNull();
  });

  it("MAYC-3 the person may call what their permissions hold, and only that", () => {
    answers(["categories:update"]);
    const { result } = renderHook(() => useMayCall());
    expect(result.current.mayCall({ door: "admin_reorder_categories" })).toBe(true);
    expect(result.current.mayCall({ door: "admin_add_category_pointer" })).toBe(false);
    expect(result.current.mayCall({ route: "/api/translate", method: "POST" })).toBe(false);
    expect(result.current.mayCall({ route: "/api/catalog/find", method: "GET" })).toBe(true);
  });

  it("MAYC-4 while loading or after a failed read nothing permissioned is allowed, and the state is passed on", () => {
    answers([], { loading: true });
    const loading = renderHook(() => useMayCall()).result.current;
    expect(loading.loading).toBe(true);
    expect(loading.mayCall({ door: "admin_reorder_categories" })).toBe(false);
    const failure = new Error("read failed");
    answers([], { error: failure });
    const failed = renderHook(() => useMayCall()).result.current;
    expect(failed.error).toBe(failure);
    expect(failed.mayCall({ door: "admin_reorder_categories" })).toBe(false);
  });

  it("MAYC-5 the enabled switch reaches the permission read", () => {
    answers([]);
    renderHook(() => useMayCall({ enabled: false }));
    expect(read).toHaveBeenCalledWith({ enabled: false });
  });

  it("MAYC-6 an add-or-edit door answers its create permission, or its update permission by act; a door without one answers its one permission", () => {
    expect(permissionOf({ door: "admin_upsert_attribute" })).toBe("attributes:create");
    expect(permissionOf({ door: "admin_upsert_attribute", act: "update" })).toBe(
      "attributes:update",
    );
    expect(permissionOf({ door: "admin_reorder_categories", act: "update" })).toBe(
      DOOR_PERMISSIONS.admin_reorder_categories.permission,
    );
    answers(["attributes:update"]);
    const { result } = renderHook(() => useMayCall());
    expect(result.current.mayCall({ door: "admin_upsert_attribute" })).toBe(false);
    expect(result.current.mayCall({ door: "admin_upsert_attribute", act: "update" })).toBe(true);
    answers(["attributes:create"]);
    const creator = renderHook(() => useMayCall()).result.current;
    expect(creator.mayCall({ door: "admin_upsert_attribute" })).toBe(true);
    expect(creator.mayCall({ door: "admin_upsert_attribute", act: "update" })).toBe(false);
  });

  // lovable-lx2 part 2a (decision C) — a door whose row names its resource asks any one of a list.
  it("MAYC-7 doorAsks answers a permissioned door's one permission and a row-resource door's whole list, the manifest's", () => {
    expect(doorAsks("admin_reorder_categories")).toEqual([
      DOOR_PERMISSIONS.admin_reorder_categories.permission,
    ]);
    expect(doorAsks("admin_cases")).toEqual([...ROW_RESOURCE_DOORS.admin_cases]);
    expect(isRowResourceDoor("admin_cases")).toBe(true);
    expect(isRowResourceDoor("admin_case_counts")).toBe(false);
    // A name every object carries is no door of the map.
    expect(Object.hasOwn(ROW_RESOURCE_DOORS, "toString")).toBe(false);
  });

  it("MAYC-8 a row-resource door: any one of its list is enough; with the row's resource named, that resource's entry alone", () => {
    expect(permissionsOf({ door: "admin_case_take" })).toEqual([
      ...ROW_RESOURCE_DOORS.admin_case_take,
    ]);
    expect(permissionsOf({ door: "admin_case_take", resource: "privacy_requests" })).toEqual([
      "privacy_requests:work",
    ]);
    // A resource the door has no entry for admits nobody.
    expect(permissionsOf({ door: "admin_case_take", resource: "standing" })).toEqual([]);
    expect(permissionsOf({ door: "admin_ai_decision_review", resource: "screening" })).toEqual([
      "screening:decide",
    ]);
    answers(["privacy_requests:work"]);
    const { mayCall } = renderHook(() => useMayCall()).result.current;
    expect(mayCall({ door: "admin_case_take" })).toBe(true);
    expect(mayCall({ door: "admin_case_take", resource: "privacy_requests" })).toBe(true);
    expect(mayCall({ door: "admin_case_take", resource: "support" })).toBe(false);
    expect(mayCall({ door: "admin_case_take", resource: "standing" })).toBe(false);
    expect(mayCall({ door: "admin_cases" })).toBe(false);
    answers([]);
    expect(renderHook(() => useMayCall()).result.current.mayCall({ door: "admin_cases" })).toBe(
      false,
    );
  });

  it("MAYC-9 permissionOf stays one permission: a row-resource door answers its list's first entry (never looser than the door), and the empty string for a resource it has no entry for", () => {
    expect(permissionOf({ door: "admin_cases" })).toBe(ROW_RESOURCE_DOORS.admin_cases[0]);
    expect(permissionOf({ door: "admin_cases", resource: "support" })).toBe("support:view");
    expect(permissionOf({ door: "admin_cases", resource: "standing" })).toBe("");
    expect(permissionsOf({ route: "/api/feed", method: "GET" })).toBeNull();
    expect(permissionsOf({ door: "admin_reorder_categories" })).toEqual([
      DOOR_PERMISSIONS.admin_reorder_categories.permission,
    ]);
  });
});
