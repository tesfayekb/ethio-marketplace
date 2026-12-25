import { permissionsOf, type CallTarget } from "./use-may-call";

/**
 * Cursor bundle C1, fix C (INC-1363) — A STAFF PAGE NAMES THE ACTS IT PERFORMS.
 *
 * `staticData: { acts: [{ door: "admin_edit_listing" }] }` on a route declares what its page does,
 * each act named as a control names its call (`CallTarget`, use-may-call.ts) — the permission is
 * the manifest's, never a copy. The /admin layout reads the declared acts of the page the body
 * shows and treats a page none of whose acts the viewer may call as it treats a section they may
 * not see: back to `/admin`, with the notice. The declaration form of
 * `src/components/shell/strings-layers.ts`. Visibility only: every door still checks (law F3).
 *
 * A page that declares no acts opens for every staff member the layout admits; an act on an OPEN
 * route (no permission asked) opens the page for everyone, as `useMayCall` answers yes for it.
 */
declare module "@tanstack/react-router" {
  interface StaticDataRouteOption {
    /** The acts this route's page performs; the page opens when the viewer may call any (INC-1363). */
    acts?: readonly CallTarget[];
  }
}

/** The one stand-in for an act on an open route inside a key (a permission never holds it). */
const OPEN_ACT = "*";
const SEPARATOR = ",";

/**
 * The acts a set of matched routes declare, as one key: each act's permission (`*` for an open
 * one; every permission of a row-resource door's list, of which one is enough), in order, joined;
 * empty when none is declared. A string, so a router state selector
 * keeps its identity while the page stays (the layout re-renders only when the page changes).
 */
export function actsKeyOf(staticData: readonly { acts?: readonly CallTarget[] }[]): string {
  return staticData
    .flatMap((data) => data.acts ?? [])
    .flatMap((act) => permissionsOf(act) ?? [OPEN_ACT])
    .join(SEPARATOR);
}

/** Whether a page declaring `actsKey` opens for a viewer holding `held`: no acts, or one they may call. */
export function mayOpenPage(actsKey: string, held: readonly string[]): boolean {
  if (actsKey === "") return true;
  return actsKey
    .split(SEPARATOR)
    .some((permission) => permission === OPEN_ACT || held.includes(permission));
}
