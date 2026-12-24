import { catalogueOf, type Catalogue } from "../doors/catalogue";

/**
 * Cursor stage 3 x2 — THE PLANTED DATABASE FUNCTION the function-body censuses of this turn prove
 * themselves on: a declaration and its grants, read by the same catalogue as the migrations.
 */
export const PLANTED_FILE = "supabase/migrations/20990101000000_planted.sql";

export type Grants = "service" | "browser" | "anon";

export function plantedFunction(name: string, args: string, body: string, grants: Grants): string {
  const types = args
    .split(",")
    .map((arg) => arg.trim().split(/\s+/)[1] ?? "")
    .join(", ");
  const target = `public.${name}(${types})`;
  const tail =
    grants === "service"
      ? `REVOKE ALL ON FUNCTION ${target} FROM PUBLIC, anon, authenticated;\nGRANT EXECUTE ON FUNCTION ${target} TO service_role;\n`
      : grants === "browser"
        ? `REVOKE ALL ON FUNCTION ${target} FROM PUBLIC, anon;\nGRANT EXECUTE ON FUNCTION ${target} TO authenticated, service_role;\n`
        : `REVOKE ALL ON FUNCTION ${target} FROM PUBLIC;\nGRANT EXECUTE ON FUNCTION ${target} TO anon, authenticated;\n`;
  return (
    `CREATE FUNCTION public.${name}(${args})\n` +
    `RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $f$\n` +
    `BEGIN\n${body}\nEND\n$f$;\n${tail}`
  );
}

export function plantedCatalogue(...sql: string[]): Catalogue {
  return catalogueOf([{ file: PLANTED_FILE, sql: sql.join("\n") }]);
}
