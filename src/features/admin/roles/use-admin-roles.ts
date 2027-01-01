import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { ADMIN_ROLES_KEY, adminRoleKey } from "../detail-keys";
import {
  createRole,
  deleteRole,
  getRole,
  listRolesDetailed,
  setRolePermission,
  updateRole,
  type CreateRoleInput,
} from "./roles-service";

export { ADMIN_ROLES_KEY };

export function useAdminRolesDetailed() {
  return useQuery({
    queryKey: [...ADMIN_ROLES_KEY, "list"],
    queryFn: listRolesDetailed,
    staleTime: 30_000,
  });
}

/** The role's own read; the shell's crumb draws what it fills (detail-keys.ts). */
export function useAdminRole(roleId: string) {
  return useQuery({
    queryKey: adminRoleKey(roleId),
    queryFn: () => getRole(roleId),
    staleTime: 30_000,
  });
}

function useInvalidateRoles() {
  const queryClient = useQueryClient();
  return () => refreshAfterWrite(queryClient, { queryKey: ADMIN_ROLES_KEY });
}

export function useCreateRole() {
  const invalidate = useInvalidateRoles();
  return useMutation({
    mutationFn: (input: CreateRoleInput) => createRole(input),
    onSuccess: invalidate,
  });
}

export function useUpdateRole(roleId: string) {
  const invalidate = useInvalidateRoles();
  return useMutation({
    mutationFn: (input: { displayName: string; description: string }) =>
      updateRole({ roleId, ...input }),
    onSuccess: invalidate,
  });
}

export function useDeleteRole(roleId: string) {
  const invalidate = useInvalidateRoles();
  return useMutation({
    mutationFn: () => deleteRole(roleId),
    onSuccess: invalidate,
  });
}

export function useSetRolePermission(roleId: string) {
  const invalidate = useInvalidateRoles();
  return useMutation({
    mutationFn: (input: { permissionId: string; granted: boolean }) =>
      setRolePermission({ roleId, ...input }),
    // Refetch is the truth (F4): an optimistic tick is never left standing on
    // a server refusal.
    onSettled: invalidate,
  });
}
