import { splitTopLevel } from "./identity";

/** door_context's arguments, read by name (moved out of judge.ts, cursor bundle C9, so the permission register can read them without a cycle). */

export type ContextArg = { literal: string } | { expression: string } | null;

/** The first `door_context(...)` call of a body: its six arguments, literal, NULL or an expression. */
export function doorContextCall(body: string): ContextArg[] | null {
  const start = body.search(/\bdoor_context\s*\(/);
  if (start < 0) return null;
  const open = body.indexOf("(", start);
  let depth = 0;
  let quote = false;
  let end = -1;
  for (let at = open; at < body.length; at += 1) {
    const ch = body[at];
    if (quote) {
      if (ch === "'") quote = false;
      continue;
    }
    if (ch === "'") quote = true;
    else if (ch === "(") depth += 1;
    else if (ch === ")") {
      depth -= 1;
      if (depth === 0) {
        end = at;
        break;
      }
    }
  }
  if (end < 0) return null;
  const args = splitTopLevel(body.slice(open + 1, end)).map((arg): ContextArg => {
    const text = arg.trim();
    if (/^null$/i.test(text)) return null;
    const literal = /^'([^']*)'(?:::\w+)?$/.exec(text);
    if (literal !== null) return { literal: literal[1] ?? "" };
    return { expression: text };
  });
  while (args.length < 6) args.push(null);
  return args;
}

export const literalOf = (arg: ContextArg | undefined): string | null =>
  arg !== null && arg !== undefined && "literal" in arg ? arg.literal : null;
