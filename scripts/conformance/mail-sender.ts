import ts from "typescript";
import { exactWord } from "../lib/pattern";
import { codeOf, visitTs } from "./kit";

/**
 * Stage 3 a2 (DEC-656, DEC-700) — THE NOTICE SENDER'S FOUR RULES, read by
 * mail-sender.test.ts as CF-NSEND-1…4. No allowance line: a bypass is moved or
 * the rule's own file is changed in the same turn, never excused.
 *
 *  1  Only src/server/mail/resend.ts names the provider's host or the secret
 *     RESEND_API_KEY: a second file that does is a second adapter. Each of the
 *     other two secrets has its one reader too: RESEND_WEBHOOK_SECRET in
 *     src/server/mail/svix.ts, MAIL_LINK_SECRET in src/server/mail/link-token.ts
 *     (ruling 2, F7).
 *  2  Each of the four service-only doors has exactly one caller file: the job
 *     claims and records, the delivery route records a delivery, the off-link
 *     route switches a mail off. (src/integrations/supabase/types.ts is the
 *     platform's own generated list of every function; it is no caller.)
 *  3  The renderer's input type has no member that can carry a person's or a
 *     message's words, and the renderer is a leaf: it imports nothing that
 *     reads the database or the environment.
 *  4  The three files that touch an address — the job and the two routes —
 *     never log it and never answer with it.
 */
export type Finding = { file: string; line: number; what: string };
export type Entry = { file: string; text: string };

const lineOf = (text: string, index: number): number => text.slice(0, index).split("\n").length;

export const ADAPTER_FILE = "src/server/mail/resend.ts";
export const RENDERER_FILE = "src/server/mail/render.ts";
export const DOOR_CALLERS: Readonly<Record<string, string>> = {
  notice_outbox_claim: "src/server/jobs/notice-send.ts",
  notice_outbox_record: "src/server/jobs/notice-send.ts",
  notice_delivery_record: "src/routes/api/public/mail-events.ts",
  notice_unsubscribe: "src/routes/api/public/unsubscribe.ts",
};
export const ADDRESS_FILES: readonly string[] = [
  "src/server/jobs/notice-send.ts",
  "src/routes/api/public/mail-events.ts",
  "src/routes/api/public/unsubscribe.ts",
];
/** The platform-generated list of every function; it names doors without calling them. */
const GENERATED_TYPES = "src/integrations/supabase/types.ts";

/** Each secret's one reader (the provider's host is the adapter's, too). */
export const SECRET_READERS: ReadonlyArray<readonly [name: string, reader: string]> = [
  ["RESEND_API_KEY", ADAPTER_FILE],
  ["RESEND_WEBHOOK_SECRET", "src/server/mail/svix.ts"],
  ["MAIL_LINK_SECRET", "src/server/mail/link-token.ts"],
];

/** CF-NSEND-1 — the provider's host and each secret, in their one file. */
export function providerNamers(entries: Entry[]): Finding[] {
  const found: Finding[] = [];
  const pattern = /RESEND_API_KEY|RESEND_WEBHOOK_SECRET|MAIL_LINK_SECRET|\bresend\.com\b/gi;
  for (const { file, text } of entries) {
    const code = codeOf(text);
    for (const match of code.matchAll(pattern)) {
      const named = match[0].toUpperCase();
      const reader = SECRET_READERS.find(([name]) => name === named)?.[1] ?? ADAPTER_FILE;
      if (file === reader) continue;
      found.push({
        file,
        line: lineOf(code, match.index ?? 0),
        what: `names ${match[0]} outside ${reader}`,
      });
    }
  }
  return found;
}

/** CF-NSEND-2 — each door's one caller. */
export function doorCallers(entries: Entry[]): Finding[] {
  const found: Finding[] = [];
  for (const { file, text } of entries) {
    if (file === GENERATED_TYPES) continue;
    const code = codeOf(text);
    for (const [door, caller] of Object.entries(DOOR_CALLERS)) {
      if (file === caller) continue;
      for (const match of code.matchAll(exactWord(door, "g")))
        found.push({
          file,
          line: lineOf(code, match.index ?? 0),
          what: `${door} named outside ${caller}`,
        });
    }
  }
  return found;
}

const NO_WORDS_OF_A_PERSON = new Set(["text", "body", "message", "words_of_person"]);
/** A renderer that is a leaf: no relative import, no server module, nothing that names the database. */
const LEAF_BREAKS = /^\.|supabase|^@\/server\/|^@\/integrations\/|^node:/;
const ENV_READ = /\b(?:process|import\.meta|Deno)\.env\b/;

/** CF-NSEND-3 — the renderer's input type and its imports. */
export function rendererBreaches(entry: Entry): Finding[] {
  const found: Finding[] = [];
  const { file, text } = entry;
  const declared = new Map<string, ts.TypeNode>();
  const imports: Array<{ spec: string; line: number }> = [];
  visitTs(
    file,
    (node, source) => {
      if (ts.isTypeAliasDeclaration(node)) declared.set(node.name.text, node.type);
      if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier))
        imports.push({
          spec: node.moduleSpecifier.text,
          line: source.getLineAndCharacterOfPosition(node.getStart()).line + 1,
        });
    },
    text,
  );
  const input = declared.get("RenderInput");
  if (input === undefined) {
    found.push({ file, line: 1, what: "no type RenderInput" });
  } else {
    const seen = new Set<string>();
    const members = (type: ts.TypeNode): void => {
      if (ts.isTypeLiteralNode(type)) {
        for (const member of type.members) {
          if (!member.name) continue;
          const name = member.name.getText().replace(/^["']|["']$/g, "");
          if (NO_WORDS_OF_A_PERSON.has(name))
            found.push({
              file,
              line: lineOf(text, member.getStart()),
              what: `RenderInput has a member named ${name}`,
            });
          if (ts.isPropertySignature(member) && member.type) members(member.type);
        }
      } else if (ts.isTypeReferenceNode(type)) {
        const name = type.typeName.getText();
        const local = declared.get(name);
        if (local && !seen.has(name)) {
          seen.add(name);
          members(local);
        }
        for (const argument of type.typeArguments ?? []) members(argument);
      } else if (ts.isIntersectionTypeNode(type) || ts.isUnionTypeNode(type)) {
        type.types.forEach(members);
      } else if (ts.isParenthesizedTypeNode(type)) {
        members(type.type);
      }
    };
    members(input);
  }
  for (const { spec, line } of imports)
    if (LEAF_BREAKS.test(spec)) found.push({ file, line, what: `the renderer imports ${spec}` });
  const code = codeOf(text);
  const env = ENV_READ.exec(code);
  if (env)
    found.push({ file, line: lineOf(code, env.index), what: "the renderer reads the environment" });
  return found;
}

const ANSWERS = new Set(["ok"]);
/** The call names that write a log line or a console line. */
const isLogCall = (callee: string): boolean =>
  callee.split(".").some((part) => part === "log" || part === "console" || /^log[A-Z]/.test(part));

/** CF-NSEND-4 — an address never in a log line or in an `ok(` answer of the three files. */
export function addressBreaches(entries: Entry[]): Finding[] {
  const found: Finding[] = [];
  for (const { file, text } of entries) {
    if (!ADDRESS_FILES.includes(file)) continue;
    visitTs(
      file,
      (node, source) => {
        if (!ts.isCallExpression(node)) return;
        const callee = node.expression.getText(source);
        const kind = ANSWERS.has(callee) ? "answers" : isLogCall(callee) ? "logs" : null;
        if (kind === null) return;
        const args = node.arguments.map((argument) => argument.getText(source)).join(" ");
        if (/address/i.test(args))
          found.push({
            file,
            line: source.getLineAndCharacterOfPosition(node.getStart()).line + 1,
            what: `${kind} an address: ${callee}(…)`,
          });
      },
      text,
    );
  }
  return found;
}
