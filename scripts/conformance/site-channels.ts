import ts from "typescript";

import { codeOf, visitTs } from "./kit";

/**
 * cursor-stage3-x3 (contract 5, CF-SCH-1) — A POST SAYS WHAT A VISITOR READS. A post of our channels
 * is built from the ad's public document alone (`public_listing`), and of it only the keys named
 * here: the document is parsed by `Doc` in post-content.ts, which drops every other key, so a
 * contact, a seller or a person can reach a post only by a line added to this list.
 */

export const CONTENT_FILE = "src/server/channels/post-content.ts";

/** Every key of the public document a post may read, by its path. */
export const ALLOWED_KEYS: readonly string[] = [
  "cover_photo_id",
  "is_sold",
  "photos",
  "photos.id",
  "photos.paths",
  "places",
  "places.list",
  "places.list.id",
  "places.list.name_am",
  "places.list.name_en",
  "places.location_id",
  "price",
  "price.amount",
  "price.bp",
  "price.currency",
  "price.mode",
  "price.period",
  "price.unit",
  "price.unit_label",
  "price.unit_label.am",
  "price.unit_label.en",
  "price.unit_text",
  "public_id",
  "title",
  "translation",
];

/** The doors the posts' files may call: the public reader, and the posts' own. */
export const CHANNEL_DOORS: Readonly<Record<string, readonly string[]>> = {
  [CONTENT_FILE]: ["public_listing"],
  "src/server/jobs/channel-posts.ts": [
    "channel_post_record",
    "channel_posts_claim",
    "channel_posts_find",
    "get_entity_bundle",
    "pause_state",
  ],
};

/** The key paths of the zod shape `Doc` declares. */
function documentKeys(text: string): string[] {
  const keys: string[] = [];
  const walk = (node: ts.Node, path: string): void => {
    if (ts.isPropertyAssignment(node)) {
      const key = `${path}${node.name.getText().replace(/^["']|["']$/g, "")}`;
      keys.push(key);
      walk(node.initializer, `${key}.`);
      return;
    }
    ts.forEachChild(node, (child) => walk(child, path));
  };
  visitTs(
    CONTENT_FILE,
    (node) => {
      if (ts.isVariableDeclaration(node) && node.name.getText() === "Doc" && node.initializer)
        walk(node.initializer, "");
    },
    text,
  );
  return keys.sort();
}

/** What lets post-content.ts read more of the document than the list allows. */
export function contentFindings(text: string): string[] {
  const keys = documentKeys(text);
  const found = keys.length === 0 ? ["no Doc shape to read the post's keys from"] : [];
  for (const key of keys)
    if (!ALLOWED_KEYS.includes(key)) found.push(`a post reads the key ${key}`);
  if (/passthrough|looseObject|catchall|\.loose\(/.test(codeOf(text)))
    found.push("a shape that keeps keys it does not name");
  return found;
}

/** The doors and tables a posts' file reads beyond its own. */
export function doorFindings(file: string, text: string): string[] {
  const code = codeOf(text);
  const found = [...code.matchAll(/\.rpc\(\s*["'`]([a-z0-9_]+)["'`]/g)]
    .map((match) => match[1] ?? "")
    .filter((door) => !(CHANNEL_DOORS[file] ?? []).includes(door))
    .map((door) => `${file} calls ${door}`);
  if (/\.from\(\s*["'`]/.test(code)) found.push(`${file} reads a table`);
  return found;
}
