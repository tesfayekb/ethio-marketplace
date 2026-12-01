import { sqlCodeOf } from "../conformance/migration-reader";
import { splitTopLevel } from "./identity";

/** door_context's arguments, read by name (moved out of judge.ts, cursor bundle C9, so the permission register can read them without a cycle). */

export type ContextArg = { literal: string } | { expression: string } | null;

/** The six arguments of the `door_context(` call that opens at `start`, or null when it never closes. */
function callAt(body: string, start: number): { args: ContextArg[]; end: number } | null {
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
  return { args, end };
}

/** The first `door_context(...)` call of a body's code (comments blanked): its six arguments, literal, NULL or an expression. */
export function doorContextCall(body: string): ContextArg[] | null {
  return doorContextCalls(body)[0] ?? null;
}

/** Every `door_context(...)` call of a body's code (comments blanked), in order: an add-or-edit door makes two, one per act. */
export function doorContextCalls(text: string): ContextArg[][] {
  const body = sqlCodeOf(text);
  const calls: ContextArg[][] = [];
  const pattern = /\bdoor_context\s*\(/g;
  let from = 0;
  for (;;) {
    pattern.lastIndex = from;
    const found = pattern.exec(body);
    if (found === null) break;
    const call = callAt(body, found.index);
    if (call === null) break;
    calls.push(call.args);
    from = call.end + 1;
  }
  return calls;
}

export const literalOf = (arg: ContextArg | undefined): string | null =>
  arg !== null && arg !== undefined && "literal" in arg ? arg.literal : null;
