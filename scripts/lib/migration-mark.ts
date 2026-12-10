/**
 * THE MARK A MIGRATION DECLARES (INC-094, the declared-mark law, docs/governance/migrations.md rule 9).
 * Every migration's last statement inserts its own 14-digit version into public.migration_marks; the
 * file cannot hold its own filename stamp, so the declared mark is the newest 14-digit literal in the
 * file's `migration_marks` statements, falling back to the filename stamp for the older files where
 * the two coincide. A file's pre-check names the mark before it (`... migration_marks WHERE version =
 * '<previous>'`), which is older than the file's own, so the newest literal is the file's own mark.
 * One reader for the repository (K1): the staging preflight (scripts/e2e-migration-preflight.ts,
 * which then applies DEC-022's healer) and the apply workflow (scripts/ci/apply-migrations.ts, DEC-620).
 */

/** The version a file's name starts with: the text before its first underscore. */
export function stampOf(filename: string): string {
  return filename.split("_")[0] ?? "";
}

/** The mark the file declares: its newest `migration_marks` literal, else its filename stamp. */
export function ownMarkOf(sql: string, filename: string): string {
  const marks = [...sql.matchAll(/migration_marks[^;]*?'(\d{14})'/gi)].map((m) => m[1] ?? "");
  return marks.sort().at(-1) ?? stampOf(filename);
}
