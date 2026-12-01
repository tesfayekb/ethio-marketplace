import { readFileSync } from "node:fs";
import { join } from "node:path";

import { walkFiles } from "../conformance/kit";
import { droppedObjects, tableCreatesOf } from "../conformance/migration-reader";
import { seededVocabulary } from "../conformance/perm-vocabulary";
import { REGISTER_FILE, type RegisterEvidence } from "./permission-register";

/**
 * The permission register's evidence read from the tree (cursor bundle C9): the register file, the
 * tables of schema public the migrations leave standing (every CREATE TABLE less the tables a later
 * file drops) and the resources they seed less the ones they retire. The static and the live mode both
 * read it from the tree, so one allowlist serves both (INC-1072).
 */
export function declaredRegisterEvidence(root: string): RegisterEvidence {
  const created = new Set<string>();
  for (const file of walkFiles([join(root, "supabase", "migrations")], { ext: ["sql"] }))
    for (const table of tableCreatesOf(readFileSync(file, "utf8"))) created.add(table.name);
  const dropped = droppedObjects(root);
  const vocabulary = seededVocabulary(root);
  return {
    text: readFileSync(join(root, REGISTER_FILE), "utf8"),
    tables: new Set([...created].filter((table) => !dropped.has(table))),
    resources: new Set([...vocabulary.resources.keys()].filter((r) => !vocabulary.retired.has(r))),
  };
}
