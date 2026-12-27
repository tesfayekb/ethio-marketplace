import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";
import { ReaderError, readFailed } from "@/lib/reader-failure";
import { rpc } from "@/lib/supabase-door";

/** The one seam for the shop doors. Codes stay open-ended; malformed answers never draw partial rows. */
export const SHOPS_KEY = [AUTH_DERIVED_ROOT, "shops"] as const;
export const MY_SHOPS_KEY = [...SHOPS_KEY, "mine"] as const;
export type Shop = Readonly<{
  id: string;
  name: string | null;
  role: string;
  state: string;
  rights: readonly string[];
  unread: number;
}>;
export type MyShops = Readonly<{ rows: readonly Shop[]; can_open: boolean }>;
export type ShopMember = Readonly<{
  member: string;
  name: string | null;
  role: string;
  me: boolean;
  since: string;
}>;
export type ShopActivity = Readonly<{
  id: string;
  kind: string;
  at: string;
  actor: string | null;
  /** lovable-lx6 (item 8): the staff did it; no staff member is named (`actor` is null). */
  byStaff: boolean;
  member: string | null;
  role: string | null;
  role_before: string | null;
  conversation: string | null;
}>;
export type JoinCode = Readonly<{ code: string; ends_at: string }>;
type ShopDoor =
  | "my_shops"
  | "shop_open"
  | "join_code_make"
  | "shop_members"
  | "shop_member_preview"
  | "shop_member_add"
  | "shop_member_role_set"
  | "shop_member_remove"
  | "shop_leave"
  | "shop_state_set"
  | "shop_activity";
type Raw = Record<string, unknown>;
function malformed(door: string): never {
  throw new ReaderError({ class: "malformed", message: `${door}: answer out of shape` });
}
function record(value: unknown, door: string): Raw {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return malformed(door);
  return value as Raw;
}
function text(value: unknown, door: string): string {
  return typeof value === "string" ? value : malformed(door);
}
function nullable(value: unknown, door: string): string | null {
  return value === null ? null : text(value, door);
}
function flag(value: unknown, door: string): boolean {
  return typeof value === "boolean" ? value : malformed(door);
}
function rows(answer: Raw, door: string): Raw[] {
  const list = answer["rows"];
  if (!Array.isArray(list)) return malformed(door);
  return list.map((row) => record(row, door));
}
async function read<D extends ShopDoor>(
  door: D,
  args?: Parameters<typeof rpc<D>>[1],
): Promise<Raw> {
  const { data, error } = await rpc(door, args);
  if (error) throw readFailed(error);
  const answer = record(data, door);
  if (answer["ok"] === false) throw readFailed(answer);
  return answer;
}
async function write<D extends ShopDoor>(
  door: D,
  args?: Parameters<typeof rpc<D>>[1],
): Promise<Raw> {
  const answer = await read(door, args);
  if (answer["ok"] !== true) return malformed(door);
  return answer;
}
export async function readMyShops(): Promise<MyShops> {
  const door = "my_shops";
  const answer = await read(door);
  return {
    rows: rows(answer, door).map((row) => {
      const rights = row["rights"],
        unread = row["unread"];
      if (
        !Array.isArray(rights) ||
        rights.some((value) => typeof value !== "string") ||
        typeof unread !== "number" ||
        !Number.isInteger(unread) ||
        unread < 0
      )
        return malformed(door);
      return {
        id: text(row["id"], door),
        name: nullable(row["name"], door),
        role: text(row["role"], door),
        state: text(row["state"], door),
        rights: rights as string[],
        unread,
      };
    }),
    can_open: flag(answer["can_open"], door),
  };
}
export async function openShop(): Promise<string> {
  return text((await write("shop_open"))["shop"], "shop_open");
}
/** Deliberately not a query: the one-use code lives only in the page that requested it. */
export async function makeJoinCode(): Promise<JoinCode> {
  const door = "join_code_make",
    answer = await write(door);
  const code = text(answer["code"], door),
    ends_at = text(answer["ends_at"], door);
  if (code.length !== 8 || !Number.isFinite(Date.parse(ends_at))) return malformed(door);
  return { code, ends_at };
}
export async function readShopMembers(shop: string): Promise<readonly ShopMember[]> {
  const door = "shop_members";
  return rows(await read(door, { p_shop: shop }), door).map((row) => ({
    member: text(row["member"], door),
    name: nullable(row["name"], door),
    role: text(row["role"], door),
    me: flag(row["me"], door),
    since: text(row["since"], door),
  }));
}
export async function previewShopMember(shop: string, code: string): Promise<string | null> {
  return nullable(
    (await write("shop_member_preview", { p_shop: shop, p_code: code }))["name"],
    "shop_member_preview",
  );
}
export async function addShopMember(
  shop: string,
  code: string,
  role: string,
): Promise<{ member: string; role: string }> {
  const door = "shop_member_add",
    answer = await write(door, { p_shop: shop, p_code: code, p_role: role });
  return { member: text(answer["member"], door), role: text(answer["role"], door) };
}
export async function setShopMemberRole(
  shop: string,
  member: string,
  role: string,
): Promise<string> {
  return text(
    (await write("shop_member_role_set", { p_shop: shop, p_member: member, p_role: role }))["role"],
    "shop_member_role_set",
  );
}
export async function removeShopMember(shop: string, member: string): Promise<void> {
  await write("shop_member_remove", { p_shop: shop, p_member: member });
}
export async function leaveShop(shop: string): Promise<void> {
  await write("shop_leave", { p_shop: shop });
}
export async function setShopState(shop: string, open: boolean): Promise<string> {
  return text(
    (await write("shop_state_set", { p_shop: shop, p_open: open }))["state"],
    "shop_state_set",
  );
}
export async function readShopActivity(
  shop: string,
  before: string | null,
): Promise<{ items: readonly ShopActivity[]; next: string | null }> {
  const door = "shop_activity",
    cut = before?.lastIndexOf("|") ?? -1;
  const answer = await read(door, {
    p_shop: shop,
    p_before: before === null || cut < 0 ? null : before.slice(0, cut),
    p_before_id: before === null || cut < 0 ? null : before.slice(cut + 1),
    p_limit: 20,
  });
  const items = rows(answer, door).map((row) => ({
    id: text(row["id"], door),
    kind: text(row["kind"], door),
    at: text(row["at"], door),
    actor: nullable(row["actor"], door),
    byStaff: row["by_staff"] === true,
    member: nullable(row["member"], door),
    role: nullable(row["role"], door),
    role_before: nullable(row["role_before"], door),
    conversation: nullable(row["conversation"], door),
  }));
  const last = items.at(-1);
  return {
    items,
    next: flag(answer["more"], door) && last !== undefined ? `${last.at}|${last.id}` : null,
  };
}
