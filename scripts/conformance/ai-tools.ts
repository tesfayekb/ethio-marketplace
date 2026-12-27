import ts from "typescript";

import { codeOf, visitTs } from "./kit";

/**
 * Cursor stage 3 x3 (contract 17, DEC-739, CF-AIT) — NO MODEL IS GIVEN A TOOL, AN ADDRESS TO READ OR
 * A WAY TO FETCH ONE. A person's words reach a model as quoted material; a model that could call
 * something or open an address could be steered by them. Read over every file of the gateway and every
 * file that calls `aiCall`: no object in them names a request key that would hand a model either.
 */

/** The request keys, of any provider, that give a model a tool or an address. */
export const TOOL_KEYS: readonly string[] = [
  "tools",
  "tool_choice",
  "toolChoice",
  "toolConfig",
  "tool_config",
  "functions",
  "functionDeclarations",
  "function_declarations",
  "googleSearch",
  "google_search",
  "googleSearchRetrieval",
  "retrieval",
  "urlContext",
  "url_context",
  "codeExecution",
  "code_execution",
  "fileData",
  "file_data",
  "fileUri",
  "file_uri",
  "image_url",
  "imageUrl",
];

/** Whether a file is one the census reads: the gateway's own, or a caller of the gateway. */
export function reachesAModel(file: string, text: string): boolean {
  return file.startsWith("src/server/ai/") || /\baiCall\s*\(/.test(codeOf(text));
}

/** Each object key of a file that would give a model a tool or an address. */
export function toolFindings(file: string, text: string): Array<{ line: number; key: string }> {
  const found: Array<{ line: number; key: string }> = [];
  visitTs(
    file,
    (node, source) => {
      if (!ts.isPropertyAssignment(node) && !ts.isShorthandPropertyAssignment(node)) return;
      const name = node.name;
      const key = ts.isIdentifier(name) || ts.isStringLiteralLike(name) ? name.text : null;
      if (key !== null && TOOL_KEYS.includes(key))
        found.push({ line: source.getLineAndCharacterOfPosition(name.pos).line + 1, key });
    },
    text,
  );
  return found;
}
