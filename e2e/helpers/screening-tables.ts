import { readFileSync } from "node:fs";
import { join } from "node:path";

import { walkFiles } from "../../scripts/conformance/kit";

/**
 * INC-1575 — THE PIPELINE'S TABLES, READ FROM THE MIGRATIONS, NEVER LISTED BY HAND. Every table the
 * automatic-screening pipeline made is closed to both browser roles (SCP-1), and a list written at the
 * base missed the seven that came later. The tables are the `public.screening_*` ones a migration
 * creates, plus the ones named in PIPELINE_UNPREFIXED, which the pipeline owns under another name.
 * `screening_verdicts` is older than the pipeline and answers a read with no rows, so it is judged on
 * its own terms (OLDER_THAN_PIPELINE) and is never in the list.
 */
const MIGRATIONS = join(process.cwd(), "supabase", "migrations");
const CREATED = /\bCREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?public\.([a-z_][a-z0-9_]*)/gi;

/** The pipeline's tables whose names do not start with `screening_`. */
export const PIPELINE_UNPREFIXED = ["listing_translations"] as const;
/** The table older than the pipeline that SCP-1 judges separately. */
export const OLDER_THAN_PIPELINE = "screening_verdicts";

/** The pipeline's tables named by the SQL of `texts` (a comment names none), sorted, each once. */
export function screeningTablesOf(texts: Iterable<string>): string[] {
  const found = new Set<string>();
  for (const text of texts) {
    const code = text.replace(/--[^\n]*/g, "");
    for (const match of code.matchAll(CREATED)) {
      const name = (match[1] ?? "").toLowerCase();
      const ours = name.startsWith("screening_") || PIPELINE_UNPREFIXED.some((own) => own === name);
      if (ours && name !== OLDER_THAN_PIPELINE) found.add(name);
    }
  }
  return [...found].sort();
}

/** The pipeline's tables, read from every migration of the repository. */
export function screeningTables(): string[] {
  const files = walkFiles([MIGRATIONS], { ext: ["sql"] });
  return screeningTablesOf(files.map((file) => readFileSync(file, "utf8")));
}
