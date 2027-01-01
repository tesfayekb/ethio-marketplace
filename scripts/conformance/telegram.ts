import ts from "typescript";

import { codeOf, visitTs } from "./kit";

/**
 * cursor-stage3-x3 (contracts 2 to 5) — WHAT THE TELEGRAM BOT IS GIVEN, AND WHO MAY KNOW IT.
 *
 * CF-TG-1: a Telegram text is a fixed key of our words and nothing of a notice but its place reaches
 * the adapter. CF-TG-2: no file of the sign-in, session or identity code reads the link's table or
 * its functions: a person's link is never a way to sign in. CF-TG-3: the bot's token, the webhook's
 * secret and the provider's host have one reader file each. CF-TG-4 (cursor-stage3-set1): the
 * webhook is registered by one file, webhook-register.ts.
 */

/** The files that send a message of ours to a person's chat. */
export const SENDERS: readonly string[] = [
  "src/routes/api/public/telegram.ts",
  "src/server/jobs/telegram-send.ts",
];

/** The keys a message may be read by: an event's own subject, the bot's sentences, one button. */
const FIXED_KEYS: ReadonlySet<string> = new Set([
  "`mail.${row.event}.subject`",
  "`mail.bot.${which}`",
  '"mail.open"',
]);

const ADAPTER = "src/server/telegram/bot.ts";

/** The one caller of the adapter's webhook registration. */
export const REGISTRAR = "src/server/telegram/webhook-register.ts";

/** A file that registers the webhook and is not the registration's one place. */
export function secondRegistrar(file: string, text: string): boolean {
  return file !== ADAPTER && file !== REGISTRAR && /\bsetBotWebhook\b/.test(codeOf(text));
}

/** A file that reaches the adapter's plain send and is no sender of ours. */
export function secondSender(file: string, text: string): boolean {
  return file !== ADAPTER && !SENDERS.includes(file) && /\bsendBotMessage\b/.test(codeOf(text));
}

/** What a sender hands the adapter that is not a fixed sentence, a fixed button or the place. */
export function textFindings(file: string, text: string): string[] {
  const found: string[] = [];
  /** name → the source of each initialiser a variable of that name has in the file. */
  const declared = new Map<string, string[]>();
  const sent: ts.ObjectLiteralExpression[] = [];
  visitTs(
    file,
    (node) => {
      if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) {
        const name = node.name.text;
        declared.set(name, [...(declared.get(name) ?? []), node.initializer.getText()]);
      }
      if (
        ts.isCallExpression(node) &&
        /(?:\bsendBotMessage|\.send)$/.test(node.expression.getText())
      )
        for (const argument of Array.from(node.arguments))
          if (ts.isObjectLiteralExpression(argument)) sent.push(argument);
      if (
        (ts.isPropertyAccessExpression(node) && node.name.text === "facts") ||
        (ts.isElementAccessExpression(node) && node.argumentExpression.getText() === '"facts"')
      ) {
        let at: ts.Node | undefined = node;
        while (at && !(ts.isCallExpression(at) && at.expression.getText() === "openHref"))
          at = at.parent;
        if (!at) found.push(`a notice's facts are read outside its place: ${node.getText()}`);
      }
    },
    text,
  );

  const from = (value: ts.Expression, call: (source: string) => boolean): boolean => {
    if (!ts.isIdentifier(value)) return false;
    const sources = declared.get(value.text) ?? [];
    return sources.length > 0 && sources.every(call);
  };
  const fixedWords = (source: string): boolean => {
    const match = /^ownValue\(words, ([\s\S]+)\)$/.exec(source);
    return match !== null && FIXED_KEYS.has(match[1] ?? "");
  };
  const valueOf = (object: ts.ObjectLiteralExpression, key: string): ts.Expression | null => {
    for (const property of Array.from(object.properties)) {
      if (ts.isShorthandPropertyAssignment(property) && property.name.text === key)
        return property.name;
      if (ts.isPropertyAssignment(property) && property.name.getText() === key)
        return property.initializer;
    }
    return null;
  };
  for (const message of sent) {
    const words = valueOf(message, "text");
    if (words === null || !from(words, fixedWords))
      found.push(`the text is no fixed sentence: ${message.getText()}`);
    const button = valueOf(message, "button");
    if (button === null || button.kind === ts.SyntaxKind.NullKeyword) continue;
    const label = ts.isObjectLiteralExpression(button) ? valueOf(button, "label") : null;
    const url = ts.isObjectLiteralExpression(button) ? valueOf(button, "url") : null;
    if (label === null || !from(label, fixedWords))
      found.push(`the button's words are not fixed: ${button.getText()}`);
    if (url === null || !from(url, (source) => source.startsWith("openHref(")))
      found.push(`the button does not open the notice's place: ${button.getText()}`);
  }
  return found;
}

const LINK_OBJECTS = /\b(?:my_telegram|telegram_[a-z_]+)\b/;

/** The files of the sign-in, the session and the identity code. */
export function identityFile(file: string): boolean {
  return (
    /(?:auth|session|sign-?in|sign-?out|signed-in|identity|signature)/i.test(file) ||
    file === "src/server/route.ts" ||
    file === "src/lib/supabase-door.ts" ||
    file.startsWith("src/server/supabase/")
  );
}

/** A file of that code that reads the link's table or one of its functions. */
export function readsLink(file: string, text: string): boolean {
  return identityFile(file) && LINK_OBJECTS.test(codeOf(text));
}

/** Each secret name and the provider's host, with the one file that may name it in code. */
export const ONE_READER: ReadonlyArray<{ needle: string; reader: string }> = [
  { needle: "TELEGRAM_BOT_TOKEN", reader: ADAPTER },
  { needle: "TELEGRAM_WEBHOOK_SECRET", reader: "src/server/telegram/webhook-secret.ts" },
  { needle: "api.telegram.org", reader: ADAPTER },
];

/** The second readers of a file's text. */
export function secondReaders(file: string, text: string): string[] {
  const code = codeOf(text);
  // a longer name holding the secret's (the stand-in's own constant) is another name
  const words: readonly string[] = code.match(/[A-Z0-9_]+/g) ?? [];
  const named = (needle: string): boolean =>
    needle.includes(".") ? code.includes(needle) : words.includes(needle);
  return ONE_READER.filter(({ needle, reader }) => file !== reader && named(needle)).map(
    ({ needle }) => `${file} names ${needle}`,
  );
}
