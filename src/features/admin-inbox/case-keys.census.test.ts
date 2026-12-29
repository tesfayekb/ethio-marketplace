import { readFileSync } from "node:fs";

import { expect, it } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "../../../scripts/conformance/kit";

/**
 * lovable-lx9 (INC-1778) — CKC, NOTHING A REQUEST CARRIES IS DROPPED IN SILENCE. The exact Help
 * question a person wrote from was stored and answered by `admin_case`, and the staff page's
 * reader never took it, so no screen showed it. Each key the door's newest text answers is read by
 * the request's reader in inbox-service.ts, or stands here with why no screen draws it.
 */
const FOLDER = "supabase/migrations";
const NOT_DRAWN: Readonly<Record<string, string>> = {
  auto_sent: "sent by the door from cursor-stage3-x5 (contract 3); no staff page draws it yet",
};

/** The keys of the newest `admin_case`: every name that a jsonb_build_object writes. */
function answered(): string[] {
  const texts = walkFiles([FOLDER], { ext: ["sql"] })
    .map((file) => readFileSync(file, "utf8"))
    .filter((text) => /FUNCTION public\.admin_case\(/.test(text));
  const body = /FUNCTION public\.admin_case\([\s\S]*?AS (\$\w*\$)([\s\S]*?)\1/.exec(
    texts.at(-1) ?? "",
  )?.[2];
  const answer = body?.slice(body.indexOf("RETURN jsonb_build_object(")) ?? "";
  return [...new Set([...answer.matchAll(/'([a-z_]+)', /g)].map((found) => found[1] ?? ""))];
}

/** The keys the request's reader takes: its own, and those of a list row and of a draft. */
function taken(source: string): Set<string> {
  const part = (name: string) => {
    const from = source.indexOf(`function ${name}(`);
    return from < 0 ? "" : source.slice(from, source.indexOf("\n}\n", from));
  };
  const text = ["caseOf", "caseRowOf", "draftBodyOf"].map(part).join("\n");
  return new Set([...text.matchAll(/\["([a-z_]+)"\]/g)].map((found) => found[1] ?? ""));
}

const dropped = (source: string) =>
  answered().filter((key) => !taken(source).has(key) && !(key in NOT_DRAWN));

it(
  "CKC-1 every key admin_case answers is read by the staff page or named here with its reason; the reader without the question is refused uf:A43.5",
  () => {
    const source = readFileSync("src/features/admin-inbox/inbox-service.ts", "utf8");
    expect(answered()).toContain("question");
    expect(dropped(source)).toEqual([]);
    const without = source.replace('    question: nstr(answer["question"], door),\n', "");
    expect(without).not.toBe(source);
    expect(dropped(without)).toEqual(["question"]);
  },
  TREE_SCAN_MS,
);
