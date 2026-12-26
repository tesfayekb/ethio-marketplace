import type { LinkProps } from "@tanstack/react-router";

import { PageTabs } from "@/components/shell/page-tabs";
import {
  doorTarget,
  useMayCall,
  type PermissionedDoor,
  type RowResourceDoor,
} from "@/features/permissions/use-may-call";
import { useI18n, type MessageKey } from "@/i18n";

/** One page of an area: its address, the door its page reads first, its word and its purpose line. */
export type AreaTab = Readonly<{
  id: string;
  to: NonNullable<LinkProps["to"]>;
  door: PermissionedDoor | RowResourceDoor;
  key: MessageKey;
  purpose: MessageKey;
}>;

/**
 * lovable-lx2 part 2a (decision E) — AN AREA'S OWN NAVIGATION, one piece for every area of the
 * console (AI and safety, the Inbox): links, not a console's tab control; each link drawn only for
 * a person its page's door admits, and one available page draws no row.
 * INC-1603: one row at every width that scrolls sideways, the open link in the shared current style.
 * INC-1606: the open page's purpose line above the row, each link's tooltip its page's purpose.
 *
 * Test ids, from `prefix`: the purpose `<prefix>-purpose`, the row `<prefix>-tabs`, a link
 * `<prefix>-tab-<id>`.
 */
export function AreaTabs({
  tabs: all,
  active,
  labelKey,
  prefix,
}: {
  tabs: readonly AreaTab[];
  active: string;
  /** The row's accessible name. */
  labelKey: MessageKey;
  prefix: string;
}) {
  const { t } = useI18n();
  const { mayCall, loading } = useMayCall();
  const tabs = loading ? [] : all.filter((tab) => mayCall(doorTarget(tab.door)));
  const open = all.find((tab) => tab.id === active);
  // INC-1606 — the open page's purpose, its own element outside the row: a one-page viewer reads it too.
  const purpose =
    open === undefined ? null : (
      <p
        data-testid={`${prefix}-purpose`}
        className="min-w-0 break-words text-sm text-muted-foreground"
      >
        {t(open.purpose)}
      </p>
    );
  return (
    <>
      {purpose}
      <PageTabs tabs={tabs} active={active} labelKey={labelKey} prefix={prefix} />
    </>
  );
}

export default AreaTabs;
