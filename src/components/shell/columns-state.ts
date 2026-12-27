import { useTableEntry } from "./table-view-store";

/** Before a key in the kept entry: a column that is off at first, turned on by the person. */
const SHOWN = "+";

/**
 * BUNDLE 11 A2 (D128) — which columns a table hides, for the Columns button (columns-button.tsx).
 * INC-1238 — a reader of the one kept view (table-view-store.ts): per account and table, one copy
 * in memory shared with the table's other hooks. Not known yet, or no account: every column
 * shown, and a choice lasts for the visit.
 *
 * `offAtFirst` (lovable-lx6) — the columns a wide table leaves out until the person turns them on, so
 * that the others keep their room. Such a column's choice is kept the other way round: the entry
 * holds its mark (`+<key>`) once it is shown, and an entry with no mark leaves it out.
 */
export function useHiddenColumns(
  tableId: string,
  offAtFirst: readonly string[] = [],
): [string[], (key: string, visible: boolean) => void] {
  const { entry, setHidden } = useTableEntry(tableId);
  const hidden = [
    ...entry.hidden.filter((key) => !key.startsWith(SHOWN)),
    ...offAtFirst.filter((key) => !entry.hidden.includes(SHOWN + key)),
  ];
  return [
    hidden,
    (key, visible) =>
      offAtFirst.includes(key) ? setHidden(SHOWN + key, !visible) : setHidden(key, visible),
  ];
}

/** The columns a table draws: every locked column, and the others not hidden. */
export function visibleColumns<T extends { key: string }>(
  columns: T[],
  hidden: string[],
  locked: string[],
): T[] {
  return columns.filter((column) => locked.includes(column.key) || !hidden.includes(column.key));
}
