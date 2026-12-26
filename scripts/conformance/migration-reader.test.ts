import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import {
  COMPUTED_BY_HAND,
  declarationsOf,
  droppedObjects,
  dropsOf,
  explainTextProofs,
  functionDropsOf,
  judgesUuid,
  lastDeclarations,
  markFindings,
  orderedMarkChecks,
  randomTexts,
  rawBodyMd5s,
  rawJsonCasts,
  rawSearches,
  spanningLiterals,
  sqlCodeOf,
  staleComputedByHand,
  templateDeclarationsOf,
} from "./migration-reader";
import { TREE_SCAN_MS } from "./kit";

/**
 * P-2 (c) c2b (ruling 1 Q9) — the migration reader on planted SQL: a function's
 * last declaration survives a DROP that comes before it, a computed insertion
 * is not seen (INC-1083, stated), and a comment that names a function is
 * neither a declaration nor a drop.
 */

const temps: string[] = [];
afterEach(() => {
  while (temps.length) rmSync(temps.pop() as string, { recursive: true, force: true });
});

/** A tree of migrations under a temporary root. */
function tree(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), "migration-reader-"));
  temps.push(root);
  for (const [name, text] of Object.entries(files)) {
    const path = join(root, "supabase", "migrations", name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  }
  return root;
}

const fn = (name: string, body: string) =>
  `CREATE OR REPLACE FUNCTION public.${name}(p_id uuid)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
${body}
END $function$;
`;

describe("the migration reader keeps each function's last declaration", () => {
  it("MGR-1 a declaration after a DROP is the last one; a DROP after a declaration forgets it", () => {
    const root = tree({
      "001_a.sql": fn("door", "  RETURN 'one';") + fn("gone", "  RETURN 'gone';"),
      "002_b.sql":
        "DROP FUNCTION IF EXISTS public.door(uuid);\n" +
        fn("door", "  RETURN 'two';") +
        "DROP FUNCTION public.gone(uuid);\n",
    });
    const last = lastDeclarations(root);
    expect([...last.keys()].sort()).toEqual(["door"]);
    expect(last.get("door")?.file).toBe("supabase/migrations/002_b.sql");
    expect(last.get("door")?.body).toContain("'two'");
    expect(last.get("door")?.line).toBe(2);
  });

  it("MGR-2 a computed insertion (a DO block that EXECUTEs a rewritten body) is not seen: the file's text stays the last (INC-1083)", () => {
    const root = tree({
      "001_a.sql": fn("door", "  RETURN 'one';"),
      "002_b.sql":
        "DO $patch$\nDECLARE v_src text;\nBEGIN\n" +
        "  SELECT pg_get_functiondef('public.door(uuid)'::regprocedure) INTO v_src;\n" +
        "  EXECUTE replace(v_src, $q$'one'$q$, $q$'two'$q$);\n" +
        "END $patch$;\n",
    });
    const last = lastDeclarations(root);
    expect(last.get("door")?.file).toBe("supabase/migrations/001_a.sql");
    expect(last.get("door")?.body).toContain("'one'");
    expect(last.get("door")?.body).not.toContain("'two'");
  });

  it("MGR-3 a comment naming a function is neither a declaration nor a drop; a quoted '--' is kept", () => {
    const sql =
      "-- CREATE OR REPLACE FUNCTION public.ghost(p uuid) RETURNS void AS $$ $$;\n" +
      "/* DROP FUNCTION public.door(uuid); */\n" +
      fn("door", "  RETURN '-- not a comment';");
    expect(declarationsOf(sql).map((d) => d.fn)).toEqual(["door"]);
    expect(dropsOf(sql)).toEqual([]);
    expect(sqlCodeOf(sql)).toContain("'-- not a comment'");
    expect(sqlCodeOf(sql)).not.toContain("ghost");
    expect(sqlCodeOf(sql).length).toBe(sql.length);
  });
});

describe("a compared literal never spans a line break (INC-1089)", () => {
  it("MGR-4 a literal across a line break is found on its lines; a doubled quote, a comment's apostrophe, a backslash pair and a dollar-quoted block are not", () => {
    const spanning =
      "DO $proof$\nBEGIN\n  v := replace(v_src, ',\n    ''caps'', x', '');\nEND $proof$;\n";
    expect(spanningLiterals(spanning)).toEqual([{ line: 3 }, { line: 4 }]);
    const clean =
      "-- it's a comment\n" +
      "/* and it's another */\n" +
      "DO $proof$\nBEGIN\n" +
      "  v := 'it''s' || ',' || chr(10) || '    ''caps'', x';\n" +
      "  w := E',\\n    ''caps''' || '--[^\\n]*';\n" +
      "END $proof$;\n" +
      "COMMENT ON TABLE public.t IS $c$over\ntwo lines$c$;\n";
    expect(spanningLiterals(clean)).toEqual([]);
  });
});

describe("a body's md5 compared with a literal removes the carriage return (INC-1089, rule 30's carrier law)", () => {
  const fixture = (name: string) => readFileSync(join("scripts/fixtures", name), "utf8");

  it("MGR-20 each raw md5 compared with a 32-hex literal is found on its line (a sub-select, a direct call, the reversed form); replace(…, chr(13), ''), a variable, a bare call and a comment are not", () => {
    expect(rawBodyMd5s(fixture("bad-raw-md5-example.sql"))).toEqual([
      { line: 8 },
      { line: 11 },
      { line: 14 },
    ]);
    expect(rawBodyMd5s(fixture("good-raw-md5-example.sql"))).toEqual([]);
  });

  it("MGR-20b the stripped form is the only one passed: a replace that removes another character is found", () => {
    const hex = "'f0e94187c34303e7a846775f129a42ab'";
    expect(
      rawBodyMd5s(
        `DO $p$\nBEGIN\n  IF md5(replace(v, chr(10), '')) <> ${hex} THEN NULL; END IF;\nEND $p$;\n`,
      ),
    ).toEqual([{ line: 3 }]);
    expect(
      rawBodyMd5s(
        `DO $p$\nBEGIN\n  IF md5(replace(v, chr(13), '')) <> ${hex} THEN NULL; END IF;\nEND $p$;\n`,
      ),
    ).toEqual([]);
  });
});

describe("a proof sends no random digits through a door as text (INC-1202)", () => {
  const fixture = (name: string) => readFileSync(join("scripts/fixtures", name), "utf8");

  it("MGR-8 a draw reaching a title, a description or a name is found on its line; letters, other keys, comments and positional arguments are not", () => {
    expect(randomTexts(fixture("bad-random-text-proof-example.sql"))).toEqual([
      { line: 18 },
      { line: 19 },
      { line: 20 },
      { line: 21 },
    ]);
    expect(randomTexts(fixture("good-random-text-proof-example.sql"))).toEqual([]);
    const proof = (body: string) =>
      `DO $proof$\nDECLARE\n  v_hex text := md5(random()::text);\n  v_l uuid := gen_random_uuid();\nBEGIN\n${body}\nEND $proof$;\n`;
    expect(
      randomTexts(
        proof(
          "  PERFORM public.d(v_l, jsonb_build_object('title', translate(v_hex, '0123456789', '9876543210')));",
        ),
      ),
    ).toEqual([{ line: 6 }]);
    expect(
      randomTexts(
        proof("  PERFORM public.d(v_l, 'e2e ' || v_hex, jsonb_build_object('note', v_hex));"),
      ),
    ).toEqual([]);
    expect(
      randomTexts("SELECT jsonb_build_object('title', md5(random()::text));\n" + proof("  NULL;")),
    ).toEqual([]);
  });
});

describe("a proof's listing text carries no random digits (INC-1414)", () => {
  // The shape of 20261129145400's proof: the title is the tag, the tag is the draw, the row is
  // inserted by column list, and a staff edit later re-reads the stored title.
  const listing = (
    tag: string,
    columns = "id, title, description",
    values = "gen_random_uuid(), v_tag || ' live', 'scratch'",
  ) =>
    "DO $proof$\nDECLARE\n  v_hex text := replace(gen_random_uuid()::text, '-', '');\n  v_tag text;\nBEGIN\n" +
    `  v_tag := 'e2e-mig-c2b5-' || ${tag};\n` +
    `  INSERT INTO public.listings (${columns})\n  VALUES (${values});\nEND $proof$;\n`;

  it("MGR-15 red on the landed line 182 (digits kept), green on the corrected line (digits mapped to letters)", () => {
    expect(randomTexts(listing("substr(v_hex, 1, 10)"))).toEqual([{ line: 8 }]);
    expect(
      randomTexts(listing("translate(substr(v_hex, 1, 10), '0123456789', 'ghijklmnop')")),
    ).toEqual([]);
  });

  it("MGR-15b judges each row of a multi-row VALUES by its column's place, and a description as well as a title", () => {
    const rows =
      "(gen_random_uuid(), v_tag || ' a', 'fixed text'),\n  (gen_random_uuid(), 'fixed title', v_tag),\n  (gen_random_uuid(), 'fixed title', 'fixed text')";
    expect(randomTexts(listing("substr(v_hex, 1, 10)", "id, title, description", rows))).toEqual([
      { line: 8 },
      { line: 9 },
    ]);
  });

  it("MGR-15c reads neither a draw in a column that is not title or description, a literal title, nor another table", () => {
    expect(
      randomTexts(
        listing("substr(v_hex, 1, 10)", "id, slug, title", "v_tag, v_tag, 'fixed title'"),
      ),
    ).toEqual([]);
    const roles = listing("substr(v_hex, 1, 10)").replace("public.listings", "public.roles");
    expect(randomTexts(roles)).toEqual([]);
  });
});

describe("the reader knows what the migrations dropped (DEC-357)", () => {
  it("MGR-5 a dropped function or table is dropped; one re-created after its drop, or never dropped, is not", () => {
    const root = tree({
      "001_a.sql":
        fn("gone", "  RETURN 'x';") +
        fn("back", "  RETURN 'x';") +
        fn("kept", "  RETURN 'x';") +
        "CREATE TABLE public.gone_table (id uuid);\nCREATE TABLE IF NOT EXISTS public.back_table (id uuid);\n",
      "002_b.sql":
        "DROP FUNCTION public.gone(uuid);\nDROP FUNCTION IF EXISTS public.back(uuid);\n" +
        "DROP TABLE public.gone_table, public.back_table CASCADE;\n" +
        "-- DROP FUNCTION public.kept(uuid);\n" +
        "DO $proof$ BEGIN DROP TABLE public.kept_scratch; END $proof$;\n",
      "003_c.sql": fn("back", "  RETURN 'y';") + "CREATE TABLE public.back_table (id uuid);\n",
    });
    expect(dropsOf(readFileSync(join(root, "supabase/migrations/002_b.sql"), "utf8"))).toEqual([
      { name: "gone", kind: "function", offset: 0 },
      { name: "back", kind: "function", offset: 33 },
      { name: "gone_table", kind: "table", offset: 76 },
      { name: "back_table", kind: "table", offset: 76 },
    ]);
    expect([...droppedObjects(root)].sort()).toEqual(["gone", "gone_table"]);
    expect([...lastDeclarations(root).keys()].sort()).toEqual(["back", "kept"]);
  });
});

describe("a drop names a signature (C2b, file 6)", () => {
  it("MGR-5b a DROP of one form leaves another form of the name declared and live; a DROP with no list, or the same count, removes it", () => {
    const two = "CREATE FUNCTION public.rule(p_a text, p_b timestamptz)";
    const three = "CREATE FUNCTION public.rule(p_a text, p_b timestamptz, p_c numeric(10, 2))";
    const body = "\nRETURNS boolean\nLANGUAGE sql\nAS $function$ SELECT true $function$;\n";
    const dropTwo = "DROP FUNCTION public.rule(text, timestamptz);\n";
    // The three-argument form is declared first in its file, then the two-argument form is dropped.
    const kept = tree({
      "001_a.sql": two + body,
      "002_b.sql": three + body + dropTwo,
    });
    expect([...lastDeclarations(kept).keys()]).toEqual(["rule"]);
    expect(lastDeclarations(kept).get("rule")?.header).toContain("p_c numeric(10, 2)");
    expect([...droppedObjects(kept)]).toEqual([]);
    // The same count removes it, and so does a drop with no list.
    const gone = tree({ "001_a.sql": two + body, "002_b.sql": dropTwo });
    expect([...lastDeclarations(gone).keys()]).toEqual([]);
    expect([...droppedObjects(gone)]).toEqual(["rule"]);
    const bare = tree({ "001_a.sql": three + body, "002_b.sql": "DROP FUNCTION public.rule;\n" });
    expect([...lastDeclarations(bare).keys()]).toEqual([]);
    expect([...droppedObjects(bare)]).toEqual(["rule"]);
    // Planted: the old reader's answer (a drop by name alone) would have emptied `kept`.
    expect(functionDropsOf(dropTwo)).toEqual([{ name: "rule", offset: 0, arity: 2 }]);
    expect(functionDropsOf("DROP FUNCTION public.rule();")[0]?.arity).toBe(0);
  });
});

describe("a body built at run time is computed (INC-1083)", () => {
  it(
    "MGR-6 COMPUTED_BY_HAND: a line stands for its name's last declaration; one the files no longer declare, or whose last event the reader reads, is stale",
    () => {
      expect(staleComputedByHand(process.cwd())).toEqual([]);
      expect(Object.keys(COMPUTED_BY_HAND)).toEqual([]);
      const root = tree({
        "20990101000000_a.sql":
          fn("built", "  RETURN 'x';") +
          fn("later", "  RETURN 'x';") +
          fn("templated", "  RETURN 'x';"),
        "20990101000002_b.sql":
          fn("later", "  RETURN 'y';") +
          "DO $t$ BEGIN EXECUTE format('CREATE OR REPLACE FUNCTION public.templated(%s) RETURNS text LANGUAGE sql AS $b$%s$b$', 'p uuid', 'SELECT 1'); END $t$;\n",
      });
      const since = { since: "20990101000001" };
      const byHand = { built: since, gone: since, later: since, templated: since };
      expect(staleComputedByHand(root, byHand)).toEqual([
        "gone: no migration declares it",
        "later: its last event (supabase/migrations/20990101000002_b.sql) is one the reader reads",
        "templated: its last event (supabase/migrations/20990101000002_b.sql) is one the reader reads",
      ]);
      const built = lastDeclarations(root, byHand).get("built");
      expect(built?.computed).toBe(true);
      expect(built?.body).toBe("");
      expect(built?.file).toBe("supabase/migrations/20990101000000_a.sql");
      expect(lastDeclarations(root, {}).get("built")?.computed).toBeUndefined();
      // Timeout: reads the migrations tree (INC-1394).
    },
    TREE_SCAN_MS,
  );

  it(
    "MGR-7 a DO block's format() template — by its literal name or %I with a literal argument — is the last event; a later declaration, a comment or another format() is not",
    () => {
      const root = tree({
        "001_a.sql":
          fn("named", "  RETURN 'one';") +
          fn("by_ident", "  RETURN 'one';") +
          fn("redone", "  RETURN 'one';"),
        "002_b.sql":
          "DO $t$\nBEGIN\n" +
          "  -- EXECUTE format('CREATE OR REPLACE FUNCTION public.quiet(%s)', 'x');\n" +
          "  RAISE NOTICE '%', format('drift for %s', 'named');\n" +
          "  EXECUTE format('CREATE OR REPLACE FUNCTION public.named(%s) RETURNS %s LANGUAGE plpgsql AS $m$%s$m$', v_args, v_result, v_new);\n" +
          "  EXECUTE format('CREATE FUNCTION public.%I(%s) RETURNS %s LANGUAGE plpgsql AS $m$%s$m$',\n    'by_ident', v_args, v_result, v_new);\n" +
          "  EXECUTE format('CREATE OR REPLACE FUNCTION public.%I(%s) AS $m$%s$m$', 'redone', v_args, v_new);\n" +
          "END $t$;\n",
        "003_c.sql": fn("redone", "  RETURN 'two';"),
      });
      const sql = readFileSync(join(root, "supabase/migrations/002_b.sql"), "utf8");
      expect(templateDeclarationsOf(sql).map((t) => t.fn)).toEqual(["named", "by_ident", "redone"]);
      const last = lastDeclarations(root, {});
      expect([...last.keys()].sort()).toEqual(["by_ident", "named", "redone"]);
      for (const name of ["named", "by_ident"]) {
        expect(last.get(name)?.computed).toBe(true);
        expect(last.get(name)?.body).toBe("");
        expect(last.get(name)?.file).toBe("supabase/migrations/002_b.sql");
      }
      expect(last.get("named")?.line).toBe(5);
      expect(last.get("redone")?.computed).toBeUndefined();
      expect(last.get("redone")?.body).toContain("'two'");
      expect(
        [...lastDeclarations(process.cwd())]
          .filter(([, d]) => d.computed === true)
          .map(([name]) => name)
          .sort(),
      ).toEqual([
        "admin_commit_attribute_import",
        "admin_undo_attribute_import",
        "admin_undo_category_import",
        "attr_import_plan",
        "cat_import_plan",
        "loc_import_plan",
        "public_listing_json",
        "validate_listing_draft",
      ]);
      // Timeout: reads the migrations tree (INC-1394).
    },
    TREE_SCAN_MS,
  );
});

describe("one mark per file, in the order of the names (cursor-stage3-b2, ruling 1 point 5)", () => {
  const fixtureDir = (name: string) =>
    readdirSync(join("scripts/fixtures", name))
      .sort()
      .map((file) => ({
        name: file,
        sql: readFileSync(join("scripts/fixtures", name, file), "utf8"),
      }));
  const FIRST = "29990101000000_first.sql";
  const SECOND = "29990101000100_second.sql";
  const marking = (mark: string) =>
    `INSERT INTO public.migration_marks (version) VALUES ('${mark}') ON CONFLICT DO NOTHING;\n`;

  it("MGR-32 a mark two files declare is found on the later-named file; a mark that runs against the names is found on the later-named file from the floor, whatever the earlier file's stamp; ordered marks and a file below the floor are not; a file naming no mark is read as its stamp", () => {
    expect(markFindings(fixtureDir("bad-marks-duplicate-example"), "29990101000000")).toEqual([
      `${SECOND}: declares the mark 29990102000000, which ${FIRST} declares too`,
    ]);
    expect(markFindings(fixtureDir("bad-marks-order-example"), "29990101000000")).toEqual([
      `${SECOND}: sorts after ${FIRST} by name, but its mark 29990102000000 sorts before that file's 29990103000000`,
    ]);
    expect(markFindings(fixtureDir("good-marks-example"), "29990101000000")).toEqual([]);
    // The order is judged from the floor: the same two files, floored after both, are only judged
    // for a shared mark; a shared mark is judged at any stamp.
    expect(markFindings(fixtureDir("bad-marks-order-example"), "29990102000000")).toEqual([]);
    expect(markFindings(fixtureDir("bad-marks-duplicate-example"), "29990102000000")).toHaveLength(
      1,
    );
    // A file at the floor is judged against every file before it, whatever that file's stamp; the
    // list's order is not the names' order.
    const old = { name: "20260101000000_old.sql", sql: marking("29990105000000") };
    const fresh = { name: "29990101000000_fresh.sql", sql: marking("29990104000000") };
    expect(markFindings([fresh, old], "29990101000000")).toEqual([
      `${fresh.name}: sorts after ${old.name} by name, but its mark 29990104000000 sorts before that file's 29990105000000`,
    ]);
    expect(markFindings([fresh, old], "29990102000000")).toEqual([]);
    // A file that names no mark is read as its stamp (scripts/lib/migration-mark.ts).
    const unmarked = { name: "29990101000200_none.sql", sql: "SELECT 1;\n" };
    expect(markFindings([...fixtureDir("good-marks-example"), unmarked], "29990101000000")).toEqual(
      [
        `${unmarked.name}: sorts after ${SECOND} by name, but its mark 29990101000200 sorts before that file's 29990102000100`,
      ],
    );
  });

  it(
    "MGR-32b the tree's own files carry no shared mark and, from the floor, no mark against the names",
    () => {
      const dir = join("supabase", "migrations");
      const files = readdirSync(dir)
        .filter((file) => file.endsWith(".sql"))
        .map((name) => ({ name, sql: readFileSync(join(dir, name), "utf8") }));
      expect(markFindings(files, "20261219010000")).toEqual([]);
      // Timeout: reads the migrations tree (INC-1394).
    },
    TREE_SCAN_MS,
  );
});

describe("a pre-check names marks and never orders them (INC-1739, migration law 17)", () => {
  const check = (condition: string) =>
    `SELECT 1;\nDO $pre$\nBEGIN\n  IF ${condition} THEN\n    RAISE EXCEPTION 'no';\n  END IF;\nEND $pre$;\n`;
  const read = (condition: string) =>
    `EXISTS (SELECT 1 FROM public.migration_marks WHERE ${condition})`;

  it("MGR-37 a mark compared by order is found on its line, in each form; the needed mark, the file's own, an inequality, another table's version, a comment and a read outside a DO block are not", () => {
    for (const ordered of [
      read("version >= '29990101000000'"),
      read("version > '29990101000000'"),
      read("m.version <= '29990101000000'"),
      read("'29990101000000' <= version"),
      read("version BETWEEN '29990101000000' AND '29990102000000'"),
      read("m.version NOT BETWEEN '29990101000000' AND '29990102000000'"),
      "(SELECT max(version) FROM public.migration_marks) > '29990101000000'",
      "'29990101000000' < (SELECT version FROM public.migration_marks ORDER BY version DESC LIMIT 1)",
    ])
      expect(orderedMarkChecks(check(ordered)), ordered).toEqual([{ line: 4 }]);
    for (const named of [
      read("version = '29990101000000'"),
      `NOT ${read("version = '29990101000000'")}`,
      read("version <> '29990101000000'"),
      "EXISTS (SELECT 1 FROM public.legal_documents WHERE version >= 2)",
      `true -- ${read("version >= '29990101000000'")}\n `,
    ])
      expect(orderedMarkChecks(check(named)), named).toEqual([]);
    expect(
      orderedMarkChecks("SELECT max(version) FROM public.migration_marks;\n"),
      "outside a DO block",
    ).toEqual([]);
  });

  it(
    "MGR-37b no file from the floor orders the marks (the floor is the first stamp of the lane that wrote the guard; the files before it are applied on every database)",
    () => {
      const dir = join("supabase", "migrations");
      const judged = readdirSync(dir).filter(
        (file) => file.endsWith(".sql") && file.slice(0, 14) >= "20261223230000",
      );
      expect(judged.length).toBeGreaterThan(0);
      expect(
        judged.flatMap((name) =>
          orderedMarkChecks(readFileSync(join(dir, name), "utf8")).map(
            ({ line }) => `${name}:${line}`,
          ),
        ),
      ).toEqual([]);
      // Timeout: reads the migrations tree (INC-1394).
    },
    TREE_SCAN_MS,
  );
});

describe("a proof never judges an index by the text of an EXPLAIN (cursor-stage3-b2, ruling 2 point 3)", () => {
  const fixture = (name: string) => readFileSync(join("scripts/fixtures", name), "utf8");
  const proof = (body: string) => `DO $proof$\nDECLARE\n  v text;\nBEGIN\n${body}\nEND $proof$;\n`;

  it("MGR-33 a proof that reads an EXPLAIN and matches text with a pattern is found on its first EXPLAIN; a catalogue read, a pattern with no EXPLAIN, a comment and a file outside a proof are not", () => {
    expect(explainTextProofs(fixture("bad-explain-text-proof-example.sql"))).toEqual([{ line: 9 }]);
    expect(explainTextProofs(fixture("good-explain-text-proof-example.sql"))).toEqual([]);
    // Each pattern form is a comparison; each is found once, on its block's first EXPLAIN.
    for (const test of [
      "v ILIKE '%idx%'",
      "v SIMILAR TO '%idx%'",
      "v ~ 'idx'",
      "v !~* 'idx'",
      "position('idx' in v) > 0",
      "strpos(v, 'idx') > 0",
      "regexp_match(v, 'idx') IS NOT NULL",
    ])
      expect(
        explainTextProofs(
          proof(`  EXECUTE 'explain select 1' INTO v;\n  IF ${test} THEN NULL; END IF;`),
        ),
      ).toEqual([{ line: 5 }]);
    // An EXPLAIN that is read and matched in a block of its own is one finding; a second block
    // that only matches names is none.
    expect(
      explainTextProofs(
        proof("  EXECUTE 'EXPLAIN SELECT 1' INTO v;\n  IF v LIKE 'x' THEN NULL; END IF;") +
          proof("  IF v LIKE 'x' THEN NULL; END IF;"),
      ),
    ).toEqual([{ line: 5 }]);
    expect(explainTextProofs(proof("  EXECUTE 'EXPLAIN SELECT 1' INTO v;"))).toEqual([]);
    expect(
      explainTextProofs(proof("  -- EXPLAIN (v LIKE 'x')\n  IF v = 'x' THEN NULL; END IF;")),
    ).toEqual([]);
    expect(explainTextProofs("EXPLAIN SELECT 1 WHERE 'a' LIKE 'a';\n" + proof("  NULL;"))).toEqual(
      [],
    );
  });
});

describe("a caller's JSON value and a typed search each have one reader in SQL (cursor-s5-c2, CF-SQLC-1, CF-SQLC-2)", () => {
  const fixture = (name: string) => readFileSync(join("scripts/fixtures", name), "utf8");
  const fn = (body: string, name = "e2e_probe") =>
    `CREATE OR REPLACE FUNCTION public.${name}(p_changes jsonb, p_search text)\nRETURNS text\nLANGUAGE plpgsql\nAS $f$\nBEGIN\n${body}\nEND\n$f$;\n`;

  it("MGR-35 each raw cast of a p_ argument's JSON key to a number, a whole number, a boolean, a code or a uuid, and each uuid cast of an element of its arrays, is found on its line, with its function; a helper call, a variable's key, a comment and a proof block are not, and a file below the uuid floor is not judged for the uuid forms", () => {
    expect(rawJsonCasts(fixture("bad-sql-cast-example.sql"))).toEqual([
      { line: 10, fn: "e2e_fixture_cast" },
      { line: 11, fn: "e2e_fixture_cast" },
      { line: 12, fn: "e2e_fixture_cast" },
      { line: 13, fn: "e2e_fixture_cast" },
      { line: 14, fn: "e2e_fixture_cast" },
      { line: 15, fn: "e2e_fixture_cast" },
      { line: 16, fn: "e2e_fixture_cast" },
    ]);
    // the uuid forms are the file's own floor: left out below it, the five others stay
    expect(rawJsonCasts(fixture("bad-sql-cast-example.sql"), { uuid: false })).toHaveLength(5);
    expect(judgesUuid("supabase/migrations/20261221061900_x.sql")).toBe(false);
    expect(judgesUuid("supabase/migrations/20261221062100_x.sql")).toBe(true);
    expect(judgesUuid("supabase/migrations/20270101000000_x.sql")).toBe(true);
    expect(judgesUuid("scripts/fixtures/bad-sql-cast-example.sql")).toBe(true);
    expect(rawJsonCasts(fixture("good-sql-cast-example.sql"))).toEqual([]);
    // each helper type and each spelling is a raw cast; the line is the cast's own
    for (const cast of [
      "(p_changes->>'a')::numeric",
      "(p_changes ->> 'a') :: integer",
      "(p_changes->>'a')::int",
      "(p_changes->>'a')::boolean",
      "(p_changes->>'a')::bool",
      "(p_changes->>'a')::char(3)",
      "(p_changes->>'a')::character( 3 )",
      "(p_changes->>'a')::numeric(12,2)",
      "(p_changes->'o'->>'a')::numeric",
      "CAST(p_changes->>'a' AS numeric)",
      "cast ( p_changes ->> 'a' as boolean )",
      "(p_changes->>'a')::uuid",
      "(p_changes ->> 'a') :: uuid",
      "CAST(p_changes->'o'->>'a' AS uuid)",
      "(SELECT array_agg(DISTINCT x::uuid) FROM jsonb_array_elements_text(p_changes->'a') x)",
      "(SELECT array_agg(y ::uuid) FROM jsonb_array_elements_text ( p_changes ) y)",
    ])
      expect(rawJsonCasts(fn(`  PERFORM ${cast};`)), cast).toEqual([{ line: 6, fn: "e2e_probe" }]);
    for (const clean of [
      "(p_changes->>'a')::uuids_table",
      "(SELECT array_agg(x::text) FROM jsonb_array_elements_text(p_changes->'a') x)",
      "(SELECT array_agg(x::uuid) FROM jsonb_array_elements_text(v_list) x)",
      "(SELECT array_agg(x::uuid) FROM jsonb_array_elements_text(p_changes->'a') y)",
      "(SELECT array_agg(x::uuid) FROM jsonb_array_elements(p_changes->'a') x)",
      "public.json_uuid(p_changes, 'a')",
      "public.json_uuid_array(p_changes, 'a')",
      "(p_changes->>'a')::text",
      "(p_changes->>'a')::timestamptz",
      "(v_row->>'a')::numeric",
      "(p_changes->>v_key)::numeric",
      "(p_changes->>'a')::integers_table",
      "public.json_numeric(p_changes, 'a')",
    ])
      expect(rawJsonCasts(fn(`  PERFORM ${clean};`)), clean).toEqual([]);
    // the four helpers read the JSON themselves; a comment and a DO block name the form and are not found
    expect(
      rawJsonCasts(
        fn("  RETURN (p_changes->>'a')::numeric;", "json_numeric") +
          fn("  RETURN (p_changes->>'a')::boolean;", "json_boolean") +
          fn("  RETURN (p_changes->>'a')::uuid;", "json_uuid") +
          fn(
            "  RETURN (SELECT array_agg(x::uuid) FROM jsonb_array_elements_text(p_changes) x);",
            "json_uuid_array",
          ) +
          "-- (p_changes->>'a')::numeric\n" +
          "DO $p$ BEGIN PERFORM (p_changes->>'a')::numeric; END $p$;\n",
      ),
    ).toEqual([]);
  });

  it("MGR-36 each LIKE '%' || p_… search is found on its line, with its function; the escaped pattern, a fixed word, a prefix search, a comment and a proof block are not", () => {
    expect(rawSearches(fixture("bad-raw-search-example.sql"))).toEqual([
      { line: 8, fn: "e2e_fixture_search" },
      { line: 9, fn: "e2e_fixture_search" },
      { line: 10, fn: "e2e_fixture_search" },
    ]);
    expect(rawSearches(fixture("good-raw-search-example.sql"))).toEqual([]);
    for (const search of [
      "x ILIKE '%' || p_search || '%'",
      "x LIKE '%'||p_search||'%'",
      "x ilike '%' || lower(p_search) || '%'",
      "x ILIKE '%' || btrim(lower(p_search)) || '%'",
    ])
      expect(rawSearches(fn(`  PERFORM 1 WHERE ${search};`)), search).toEqual([
        { line: 6, fn: "e2e_probe" },
      ]);
    for (const clean of [
      "x ILIKE public.like_contains(p_search)",
      "x LIKE '%' || 'word' || '%'",
      "x LIKE p_search || '%'",
      "x = p_search",
    ])
      expect(rawSearches(fn(`  PERFORM 1 WHERE ${clean};`)), clean).toEqual([]);
    expect(
      rawSearches(
        fn("  PERFORM 1 WHERE x ILIKE '%' || p_search || '%';", "like_contains") +
          "-- x ILIKE '%' || p_search || '%'\n" +
          "DO $p$ BEGIN PERFORM 1 WHERE x ILIKE '%' || p_search || '%'; END $p$;\n",
      ),
    ).toEqual([]);
  });
});
