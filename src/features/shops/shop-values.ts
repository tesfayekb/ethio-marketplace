import type { MessageKey } from "@/i18n";
import { ownValue } from "@/lib/own-key";
export const SHOP_ROLES = {
  owner: "shop.role.owner",
  manager: "shop.role.manager",
  agent: "shop.role.agent",
} as const satisfies Record<string, MessageKey>;
export const SHOP_STATES = {
  open: "shop.state.open",
  closed: "shop.state.closed",
  suspended: "shop.state.suspended",
} as const satisfies Record<string, MessageKey>;
export const SHOP_OWNER = "owner";
export const SHOP_MANAGER = "manager";
export const SHOP_AGENT = "agent";
export const SHOP_OPEN = "open";
export const SHOP_CLOSED = "closed";
export const SHOP_SUSPENDED = "suspended";
export const SHOP_MEMBERS_RIGHT = "members";
export const SHOP_MESSAGES_RIGHT = "messages";
export const SHOP_ACTIVITY_WORDS = {
  opened: "shop.activity.opened",
  closed: "shop.activity.closed",
  reopened: "shop.activity.reopened",
  suspended: "shop.activity.suspended",
  member_added: "shop.activity.memberAdded",
  role_set: "shop.activity.roleSet",
  member_removed: "shop.activity.memberRemoved",
  member_left: "shop.activity.memberLeft",
  assigned: "shop.activity.assigned",
  unassigned: "shop.activity.unassigned",
} as const satisfies Record<string, MessageKey>;
export function shopWord(
  map: Readonly<Record<string, MessageKey>>,
  value: string,
  t: (key: MessageKey) => string,
): string {
  const key = ownValue(map, value);
  return key === undefined ? value : t(key);
}
