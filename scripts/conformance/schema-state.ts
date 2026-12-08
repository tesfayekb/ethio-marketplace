import { readFileSync } from "node:fs";
import { basename, join } from "node:path";

import { sqlCodeOf } from "./migration-reader";
import { walkFiles } from "./kit";

/**
 * Cursor bundle C2b — THE MIGRATIONS' LAST STATE OF `public`'S TABLES, replayed. The reader every
 * SQL census shares (`migration-reader.ts`) keys functions; the censuses of C2b (the markets, the
 * market columns, the schema template, the keys and policies) key tables, columns, keys, indexes,
 * policies and triggers, so they read this one replay of the plain top-level DDL, file by file in
 * stamp order. A statement inside a function body or a `DO` block is not read: dynamic DDL is
 * named by the census that needs it (`dynamicKeys`), never guessed here.
 */

export type Column = { name: string; text: string };
/** What a key does when the row it names is deleted, as the migration declares it (`NO ACTION` when none is written). */
export type DeleteAction = "NO ACTION" | "RESTRICT" | "CASCADE" | "SET NULL" | "SET DEFAULT";
export type Key = {
  table: string;
  name: string;
  columns: string[];
  target: string;
  file: string;
  onDelete: DeleteAction;
};
export type Index = {
  table: string;
  name: string;
  columns: string[];
  unique: boolean;
  where: string | null;
};
export type Policy = {
  table: string;
  name: string;
  command: string;
  roles: string[];
  permissive: boolean;
  using: string | null;
  check: string | null;
  text: string;
  file: string;
};
export type Trigger = { table: string; name: string; fn: string; text: string };
export type TableState = {
  name: string;
  file: string;
  columns: Map<string, Column>;
  rls: boolean;
};
export type SchemaState = {
  tables: Map<string, TableState>;
  keys: Key[];
  indexes: Index[];
  policies: Policy[];
  triggers: Trigger[];
};

const ON_DELETE =
  /\bON\s+DELETE\s+(CASCADE|RESTRICT|NO\s+ACTION|SET\s+NULL(?:\s*\([^)]*\))?|SET\s+DEFAULT(?:\s*\([^)]*\))?)/i;

/** The delete action a key's text declares (INC-1475): the clause `ON DELETE …`, or `NO ACTION` when it has none. */
export function deleteActionOf(text: string): DeleteAction {
  const clause = ON_DELETE.exec(text)?.[1]?.toUpperCase().replace(/\s+/g, " ");
  if (clause === undefined) return "NO ACTION";
  if (clause.startsWith("SET NULL")) return "SET NULL";
  if (clause.startsWith("SET DEFAULT")) return "SET DEFAULT";
  return clause === "CASCADE" || clause === "RESTRICT" ? clause : "NO ACTION";
}

const DOLLAR_BODY = /\$([A-Za-z_][A-Za-z0-9_]*)?\$[\s\S]*?\$\1\$/g;

/** The statements of one file at the top level: comments and every dollar-quoted body blanked. */
export function statementsOf(sql: string): string[] {
  const code = sqlCodeOf(sql).replace(DOLLAR_BODY, (match) => match.replace(/[^\n]/g, " "));
  const statements: string[] = [];
  let from = 0;
  let quoted = false;
  for (let at = 0; at < code.length; at += 1) {
    const ch = code[at];
    if (ch === "'") quoted = !quoted;
    else if (ch === ";" && !quoted) {
      statements.push(code.slice(from, at).replace(/\s+/g, " ").trim());
      from = at + 1;
    }
  }
  statements.push(code.slice(from).replace(/\s+/g, " ").trim());
  return statements.filter((statement) => statement !== "");
}

const NAME = String.raw`(?:public\.)?"?([A-Za-z_][A-Za-z0-9_]*)"?`;
const NAMES = (list: string): string[] =>
  list
    .split(",")
    .map((part) => part.trim().replace(/^"|"$/g, ""))
    .filter((part) => part !== "");

/** The top-level items of a parenthesised list (commas inside nested parentheses do not split). */
export function splitTop(text: string): string[] {
  const items: string[] = [];
  let depth = 0;
  let from = 0;
  let quoted = false;
  for (let at = 0; at < text.length; at += 1) {
    const ch = text[at];
    if (ch === "'") quoted = !quoted;
    else if (quoted) continue;
    else if (ch === "(") depth += 1;
    else if (ch === ")") depth -= 1;
    else if (ch === "," && depth === 0) {
      items.push(text.slice(from, at).trim());
      from = at + 1;
    }
  }
  items.push(text.slice(from).trim());
  return items.filter((item) => item !== "");
}

/** The text of the parentheses that open at `open` in `text`. */
function groupAt(text: string, open: number): string {
  let depth = 0;
  let quoted = false;
  for (let at = open; at < text.length; at += 1) {
    const ch = text[at];
    if (ch === "'") quoted = !quoted;
    else if (quoted) continue;
    else if (ch === "(") depth += 1;
    else if (ch === ")") {
      depth -= 1;
      if (depth === 0) return text.slice(open + 1, at);
    }
  }
  return text.slice(open + 1);
}

/** A policy's expressions, each by its keyword: `USING (…)` and `WITH CHECK (…)`. */
export function policyClauses(rest: string): { using: string | null; check: string | null } {
  const clause = (keyword: RegExp): string | null => {
    const at = keyword.exec(rest);
    return at === null ? null : groupAt(rest, at.index + at[0].length - 1).trim();
  };
  return { using: clause(/\bUSING\s*\(/i), check: clause(/\bWITH\s+CHECK\s*\(/i) };
}

/** A policy's text as the censuses read it: its two expressions, rebuilt from the last statements. */
function policyText(using: string | null, check: string | null): string {
  return [using === null ? "" : `USING (${using})`, check === null ? "" : `WITH CHECK (${check})`]
    .filter((part) => part !== "")
    .join(" ");
}

const TABLE_LEVEL =
  /^(?:CONSTRAINT\b|PRIMARY\s+KEY\b|UNIQUE\b|FOREIGN\s+KEY\b|CHECK\b|EXCLUDE\b|LIKE\b)/i;

export function replayDdl(files: Array<{ file: string; sql: string }>): SchemaState {
  const state: SchemaState = {
    tables: new Map(),
    keys: [],
    indexes: [],
    policies: [],
    triggers: [],
  };
  const dropKeys = (table: string, name: string) => {
    state.keys = state.keys.filter((key) => !(key.table === table && key.name === name));
  };
  const addKey = (
    file: string,
    table: string,
    name: string,
    columns: string[],
    target: string,
    declared: string,
  ) => {
    state.keys.push({ table, name, columns, target, file, onDelete: deleteActionOf(declared) });
  };
  const addIndex = (
    table: string,
    name: string,
    columns: string[],
    unique: boolean,
    where: string | null,
  ) => {
    state.indexes = state.indexes.filter(
      (index) => !(index.table === table && index.name === name),
    );
    state.indexes.push({ table, name, columns, unique, where });
  };
  const constraint = (file: string, table: string, item: string, columnOf?: string) => {
    const named = /^CONSTRAINT\s+"?([A-Za-z_][A-Za-z0-9_]*)"?\s+(.*)$/is.exec(item);
    const name = named?.[1];
    const rest = named?.[2] ?? item;
    const pk = /^PRIMARY\s+KEY\s*\(([^)]*)\)/i.exec(rest);
    if (pk !== null) addIndex(table, name ?? `${table}_pkey`, NAMES(pk[1] ?? ""), true, null);
    const unique = /^UNIQUE\s*(?:NULLS\s+(?:NOT\s+)?DISTINCT\s*)?\(([^)]*)\)/i.exec(rest);
    if (unique !== null)
      addIndex(
        table,
        name ?? `${table}_${NAMES(unique[1] ?? "").join("_")}_key`,
        NAMES(unique[1] ?? ""),
        true,
        null,
      );
    const fk = /^FOREIGN\s+KEY\s*\(([^)]*)\)\s*REFERENCES\s+(?:(\w+)\.)?"?([A-Za-z_]\w*)"?/i.exec(
      rest,
    );
    if (fk !== null) {
      const columns = NAMES(fk[1] ?? "");
      addKey(
        file,
        table,
        name ?? `${table}_${columns.join("_")}_fkey`,
        columns,
        fk[2] === undefined || fk[2] === "public" ? (fk[3] ?? "") : `${fk[2]}.${fk[3] ?? ""}`,
        rest,
      );
    }
    void columnOf;
  };
  for (const { file, sql } of files) {
    for (const statement of statementsOf(sql)) {
      const create =
        /^CREATE\s+(?:UNLOGGED\s+)?TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:(\w+)\.)?"?([A-Za-z_]\w*)"?\s*\(/i.exec(
          statement,
        );
      if (create !== null && (create[1] === undefined || create[1] === "public")) {
        const table = create[2] ?? "";
        const body = groupAt(statement, statement.indexOf("(", create[0].length - 1));
        const columns = new Map<string, Column>();
        for (const item of splitTop(body)) {
          if (TABLE_LEVEL.test(item)) {
            constraint(file, table, item);
            continue;
          }
          const column = /^"?([A-Za-z_][A-Za-z0-9_]*)"?\s+(.*)$/s.exec(item);
          if (column === null) continue;
          const name = column[1] ?? "";
          columns.set(name, { name, text: column[2] ?? "" });
          const text = column[2] ?? "";
          if (/\bPRIMARY\s+KEY\b/i.test(text)) addIndex(table, `${table}_pkey`, [name], true, null);
          else if (/\bUNIQUE\b/i.test(text))
            addIndex(table, `${table}_${name}_key`, [name], true, null);
          const reference = /\bREFERENCES\s+(?:(\w+)\.)?"?([A-Za-z_]\w*)"?/i.exec(text);
          if (reference !== null)
            addKey(
              file,
              table,
              `${table}_${name}_fkey`,
              [name],
              reference[1] === undefined || reference[1] === "public"
                ? (reference[2] ?? "")
                : `${reference[1]}.${reference[2] ?? ""}`,
              text,
            );
        }
        state.tables.set(table, { name: table, file, columns, rls: false });
        continue;
      }
      const drop = /^DROP\s+TABLE\s+(?:IF\s+EXISTS\s+)?(.*?)(?:\s+(?:CASCADE|RESTRICT))?$/i.exec(
        statement,
      );
      if (drop !== null) {
        for (const part of (drop[1] ?? "").split(",")) {
          const name = /^\s*(?:public\.)?"?([A-Za-z_][A-Za-z0-9_]*)"?\s*$/i.exec(part)?.[1];
          if (name === undefined) continue;
          state.tables.delete(name);
          state.keys = state.keys.filter((key) => key.table !== name && key.target !== name);
          state.indexes = state.indexes.filter((index) => index.table !== name);
          state.policies = state.policies.filter((policy) => policy.table !== name);
          state.triggers = state.triggers.filter((trigger) => trigger.table !== name);
        }
        continue;
      }
      const alter =
        /^ALTER\s+TABLE\s+(?:IF\s+EXISTS\s+)?(?:ONLY\s+)?(?:public\.)?"?([A-Za-z_][A-Za-z0-9_]*)"?\s+(.*)$/is.exec(
          statement,
        );
      if (alter !== null) {
        const table = alter[1] ?? "";
        const actions = splitTop(alter[2] ?? "");
        const entry = state.tables.get(table);
        for (const action of actions) {
          if (/^ENABLE\s+ROW\s+LEVEL\s+SECURITY$/i.test(action) && entry !== undefined)
            entry.rls = true;
          else if (/^DISABLE\s+ROW\s+LEVEL\s+SECURITY$/i.test(action) && entry !== undefined)
            entry.rls = false;
          const add =
            /^ADD\s+COLUMN\s+(?:IF\s+NOT\s+EXISTS\s+)?"?([A-Za-z_][A-Za-z0-9_]*)"?\s+(.*)$/is.exec(
              action,
            );
          if (add !== null && entry !== undefined) {
            const name = add[1] ?? "";
            entry.columns.set(name, { name, text: add[2] ?? "" });
            const reference = /\bREFERENCES\s+(?:(\w+)\.)?"?([A-Za-z_]\w*)"?/i.exec(add[2] ?? "");
            if (reference !== null)
              addKey(
                entry.file,
                table,
                `${table}_${name}_fkey`,
                [name],
                reference[1] === undefined || reference[1] === "public"
                  ? (reference[2] ?? "")
                  : `${reference[1]}.${reference[2] ?? ""}`,
                add[2] ?? "",
              );
            continue;
          }
          const dropColumn =
            /^DROP\s+COLUMN\s+(?:IF\s+EXISTS\s+)?"?([A-Za-z_][A-Za-z0-9_]*)"?/i.exec(action);
          if (dropColumn !== null && entry !== undefined) {
            const name = dropColumn[1] ?? "";
            entry.columns.delete(name);
            state.keys = state.keys.filter(
              (key) => !(key.table === table && key.columns.includes(name)),
            );
            state.indexes = state.indexes.filter(
              (index) => !(index.table === table && index.columns.includes(name)),
            );
            continue;
          }
          const rename = /^RENAME\s+COLUMN\s+"?(\w+)"?\s+TO\s+"?(\w+)"?/i.exec(action);
          if (rename !== null && entry !== undefined) {
            const was = entry.columns.get(rename[1] ?? "");
            if (was !== undefined) {
              entry.columns.delete(was.name);
              entry.columns.set(rename[2] ?? "", { name: rename[2] ?? "", text: was.text });
            }
            for (const key of state.keys)
              if (key.table === table)
                key.columns = key.columns.map((c) => (c === rename[1] ? (rename[2] ?? c) : c));
            for (const index of state.indexes)
              if (index.table === table)
                index.columns = index.columns.map((c) => (c === rename[1] ? (rename[2] ?? c) : c));
            continue;
          }
          const dropConstraint =
            /^DROP\s+CONSTRAINT\s+(?:IF\s+EXISTS\s+)?"?([A-Za-z_][A-Za-z0-9_]*)"?/i.exec(action);
          if (dropConstraint !== null) {
            dropKeys(table, dropConstraint[1] ?? "");
            state.indexes = state.indexes.filter(
              (index) =>
                !(index.table === table && index.name === dropConstraint[1] && index.unique),
            );
            continue;
          }
          const addConstraint =
            /^ADD\s+(CONSTRAINT\s+.*|PRIMARY\s+KEY.*|UNIQUE.*|FOREIGN\s+KEY.*)$/is.exec(action);
          if (addConstraint !== null)
            constraint(entry?.file ?? file, table, addConstraint[1] ?? "");
        }
        continue;
      }
      const index =
        /^CREATE\s+(UNIQUE\s+)?INDEX\s+(?:CONCURRENTLY\s+)?(?:IF\s+NOT\s+EXISTS\s+)?(?:"?([A-Za-z_]\w*)"?\s+)?ON\s+(?:ONLY\s+)?(?:public\.)?"?([A-Za-z_][A-Za-z0-9_]*)"?\s*(?:USING\s+\w+\s*)?\((.*)$/is.exec(
          statement,
        );
      if (index !== null) {
        const table = index[3] ?? "";
        const rest = `(${index[4] ?? ""}`;
        const columns = splitTop(groupAt(rest, 0)).map((part) =>
          part.replace(/\s+(?:ASC|DESC|NULLS\s+\w+|\w+_ops)\b.*$/is, "").replace(/^"|"$/g, ""),
        );
        const where =
          /\)\s*(?:INCLUDE\s*\([^)]*\)\s*)?WHERE\s+(.*)$/is.exec(rest)?.[1]?.trim() ?? null;
        addIndex(
          table,
          index[2] ?? `${table}_${columns.join("_")}_idx`,
          columns,
          index[1] !== undefined,
          where,
        );
        continue;
      }
      const dropIndex =
        /^DROP\s+INDEX\s+(?:CONCURRENTLY\s+)?(?:IF\s+EXISTS\s+)?(.*?)(?:\s+(?:CASCADE|RESTRICT))?$/i.exec(
          statement,
        );
      if (dropIndex !== null) {
        for (const part of (dropIndex[1] ?? "").split(",")) {
          const name = /^\s*(?:public\.)?"?([A-Za-z_][A-Za-z0-9_]*)"?\s*$/i.exec(part)?.[1];
          if (name !== undefined)
            state.indexes = state.indexes.filter((entry) => entry.name !== name);
        }
        continue;
      }
      const policy =
        /^CREATE\s+POLICY\s+"?([^"\s]+)"?\s+ON\s+(?:public\.)?"?([A-Za-z_][A-Za-z0-9_]*)"?\s*(.*)$/is.exec(
          statement,
        );
      if (policy !== null) {
        const rest = policy[3] ?? "";
        const restrictive = /^AS\s+RESTRICTIVE\b/i.test(rest);
        const clauses = policyClauses(rest);
        const command =
          /\bFOR\s+(ALL|SELECT|INSERT|UPDATE|DELETE)\b/i.exec(rest)?.[1]?.toUpperCase() ?? "ALL";
        const roles = NAMES(
          /\bTO\s+(.*?)(?=\s+(?:USING|WITH\s+CHECK)\b|$)/is.exec(rest)?.[1] ?? "public",
        );
        state.policies.push({
          table: policy[2] ?? "",
          name: policy[1] ?? "",
          command,
          roles,
          permissive: !restrictive,
          ...clauses,
          text: policyText(clauses.using, clauses.check),
          file,
        });
        continue;
      }
      const dropPolicy =
        /^DROP\s+POLICY\s+(?:IF\s+EXISTS\s+)?"?([^"\s]+)"?\s+ON\s+(?:public\.)?"?([A-Za-z_][A-Za-z0-9_]*)"?/i.exec(
          statement,
        );
      if (dropPolicy !== null) {
        state.policies = state.policies.filter(
          (entry) => !(entry.table === dropPolicy[2] && entry.name === dropPolicy[1]),
        );
        continue;
      }
      const alterPolicy =
        /^ALTER\s+POLICY\s+"?([^"\s]+)"?\s+ON\s+(?:public\.)?"?([A-Za-z_][A-Za-z0-9_]*)"?\s+(.*)$/is.exec(
          statement,
        );
      if (alterPolicy !== null) {
        const found = state.policies.find(
          (entry) => entry.table === alterPolicy[2] && entry.name === alterPolicy[1],
        );
        if (found !== undefined) {
          const rest = alterPolicy[3] ?? "";
          const to = /^TO\s+(.*?)(?=\s+(?:USING|WITH\s+CHECK)\b|$)/is.exec(rest)?.[1];
          if (to !== undefined) found.roles = NAMES(to);
          const changed = policyClauses(rest);
          if (changed.using !== null) found.using = changed.using;
          if (changed.check !== null) found.check = changed.check;
          found.text = policyText(found.using, found.check);
        }
        continue;
      }
      const trigger =
        /^CREATE\s+(?:OR\s+REPLACE\s+)?(?:CONSTRAINT\s+)?TRIGGER\s+"?([A-Za-z_]\w*)"?\s+(.*?)\s+ON\s+(?:public\.)?"?([A-Za-z_][A-Za-z0-9_]*)"?\s+(.*?)\s+EXECUTE\s+(?:FUNCTION|PROCEDURE)\s+(?:public\.)?"?([A-Za-z_]\w*)"?\s*(.*)$/is.exec(
          statement,
        );
      if (trigger !== null) {
        const table = trigger[3] ?? "";
        state.triggers = state.triggers.filter(
          (entry) => !(entry.table === table && entry.name === trigger[1]),
        );
        state.triggers.push({
          table,
          name: trigger[1] ?? "",
          fn: trigger[5] ?? "",
          text: `${trigger[2] ?? ""} ${trigger[4] ?? ""} ${trigger[6] ?? ""}`,
        });
        continue;
      }
      const dropTrigger =
        /^DROP\s+TRIGGER\s+(?:IF\s+EXISTS\s+)?"?([A-Za-z_]\w*)"?\s+ON\s+(?:public\.)?"?([A-Za-z_][A-Za-z0-9_]*)"?/i.exec(
          statement,
        );
      if (dropTrigger !== null)
        state.triggers = state.triggers.filter(
          (entry) => !(entry.table === dropTrigger[2] && entry.name === dropTrigger[1]),
        );
    }
  }
  return state;
}

/** The migrations of `root`, in stamp order, as the replay reads them. */
export function migrationSources(root: string): Array<{ file: string; sql: string }> {
  return walkFiles([join(root, "supabase", "migrations")], { ext: ["sql"] }).map((path) => ({
    file: basename(path),
    sql: readFileSync(path, "utf8"),
  }));
}

export function schemaState(root: string): SchemaState {
  return replayDdl(migrationSources(root));
}

/**
 * The keys a `DO` block builds by `EXECUTE format('ALTER TABLE … ADD CONSTRAINT … FOREIGN KEY (%I)
 * REFERENCES public.<target> …')` over a `VALUES ('table', 'column'), …` list: their (table, column)
 * pairs, per target. The one dynamic form the censuses of C2b read (file 4 of C2b builds six keys so).
 */
export function dynamicKeys(
  sql: string,
): Array<{ table: string; column: string; target: string; onDelete: DeleteAction }> {
  const keys: Array<{ table: string; column: string; target: string; onDelete: DeleteAction }> = [];
  const code = sqlCodeOf(sql);
  for (const block of code.matchAll(/\bDO\s+(\$[A-Za-z_]*\$)([\s\S]*?)\1/gi)) {
    const text = block[2] ?? "";
    const target = /FOREIGN KEY \(%I\)\s+REFERENCES\s+public\.([A-Za-z_]\w*)/i.exec(text)?.[1];
    if (target === undefined) continue;
    for (const pair of text.matchAll(/\(\s*'([a-z_]+)'\s*,\s*'([a-z_]+)'\s*\)/g))
      keys.push({
        table: pair[1] ?? "",
        column: pair[2] ?? "",
        target,
        onDelete: deleteActionOf(text),
      });
  }
  return keys;
}
