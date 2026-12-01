/** The hook's lex (INC-1377, DEC-527, DEC-534; split out of refuse-env-print.ts, cursor bundle C4 E5 — no change of behaviour). */
import type { Segment, Word } from "./hook-types";

/** Matching close of an opening bracket at `from` (a `(` or a backtick), or -1. */
function closeOf(text: string, from: number): number {
  if (text[from] === "`") return text.indexOf("`", from + 1);
  let depth = 0;
  for (let i = from; i < text.length; i += 1) {
    if (text[i] === "\\") i += 1;
    else if (text[i] === "'") {
      // A single-quoted string holds no operator: `awk '{ print ($1) }'` closes at its own quote.
      const end = text.indexOf("'", i + 1);
      if (end === -1) return -1;
      i = end;
    } else if (text[i] === '"') {
      let j = i + 1;
      while (j < text.length && text[j] !== '"') j += text[j] === "\\" ? 2 : 1;
      if (j >= text.length) return -1;
      i = j;
    } else if (text[i] === "(") depth += 1;
    else if (text[i] === ")") {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/**
 * Splits a command into segments of words, quote-aware: operators end a segment, a quoted
 * string is one word, a `$(…)` or backtick body is returned in `nested` for its own judgement,
 * and a here-document's body is kept on its segment.
 */
export function lex(command: string): { segments: Segment[]; nested: string[]; ok: boolean } {
  const segments: Segment[] = [];
  const nested: string[] = [];
  let words: Word[] = [];
  let text = "";
  let expands = "";
  let inWord = false;
  let pendingHeredoc: { delimiter: string; quoted: boolean; segment: Segment } | null = null;
  let current: Segment = { words };

  const endWord = () => {
    if (inWord) words.push({ text, expands });
    text = "";
    expands = "";
    inWord = false;
  };
  const endSegment = () => {
    endWord();
    if (words.length > 0 || current.heredoc) segments.push(current);
    words = [];
    current = { words };
  };
  const add = (char: string, expanding: boolean) => {
    text += char;
    expands += expanding ? char : " ";
    inWord = true;
  };

  let i = 0;
  while (i < command.length) {
    const c = command[i] ?? "";
    if (c === "\\") {
      add(command[i + 1] ?? "", false);
      i += 2;
    } else if (c === "'") {
      const end = command.indexOf("'", i + 1);
      if (end === -1) return { segments, nested, ok: false };
      inWord = true;
      text += command.slice(i + 1, end);
      expands += " ".repeat(end - i - 1);
      i = end + 1;
    } else if (c === '"') {
      inWord = true;
      i += 1;
      let closed = false;
      while (i < command.length) {
        const d = command[i] ?? "";
        if (d === "\\") {
          add(command[i + 1] ?? "", false);
          i += 2;
        } else if (d === '"') {
          closed = true;
          i += 1;
          break;
        } else if (d === "`" || (d === "$" && command[i + 1] === "(")) {
          const open = d === "`" ? i : i + 1;
          const end = closeOf(command, open);
          if (end === -1) return { segments, nested, ok: false };
          nested.push(command.slice(open + 1, end));
          add("x", false);
          i = end + 1;
        } else {
          add(d, true);
          i += 1;
        }
      }
      if (!closed) return { segments, nested, ok: false };
    } else if (c === "`" || (c === "$" && command[i + 1] === "(")) {
      const open = c === "`" ? i : i + 1;
      const end = closeOf(command, open);
      if (end === -1) return { segments, nested, ok: false };
      nested.push(command.slice(open + 1, end));
      add("x", false);
      i = end + 1;
    } else if (
      c === "<" &&
      command[i + 1] === "<" &&
      command[i + 2] !== "<" &&
      command[i - 1] !== "<"
    ) {
      // A here-document: `<<DELIM`, `<<-DELIM`, `<<'DELIM'` or `<<"DELIM"` (not `<<<`, a here-string).
      let j = i + 2;
      if (command[j] === "-") j += 1;
      while (command[j] === " " || command[j] === "\t") j += 1;
      const quote = command[j] === "'" || command[j] === '"' ? (command[j] ?? "") : "";
      if (quote) j += 1;
      let delimiter = "";
      while (j < command.length && /[\w.-]/.test(command[j] ?? "")) {
        delimiter += command[j];
        j += 1;
      }
      if (quote && command[j] === quote) j += 1;
      if (delimiter === "") return { segments, nested, ok: false };
      endWord();
      pendingHeredoc = { delimiter, quoted: quote !== "", segment: current };
      i = j;
    } else if (c === "\n") {
      // A line break right after a pipe still pipes into the next line's command.
      const carriesPipe = current.piped === true && words.length === 0 && !inWord;
      endWord();
      if (pendingHeredoc) {
        const lines: string[] = [];
        let k = i + 1;
        let found = false;
        while (k <= command.length) {
          const stop = command.indexOf("\n", k);
          const line = command.slice(k, stop === -1 ? command.length : stop);
          k = stop === -1 ? command.length + 1 : stop + 1;
          if (line.trim() === pendingHeredoc.delimiter) {
            found = true;
            break;
          }
          lines.push(line);
        }
        if (!found) return { segments, nested, ok: false };
        pendingHeredoc.segment.heredoc = {
          body: lines.join("\n"),
          quoted: pendingHeredoc.quoted,
        };
        pendingHeredoc = null;
        endSegment();
        i = k;
      } else {
        endSegment();
        if (carriesPipe) current.piped = true;
        i += 1;
      }
    } else if (c === "|" && command[i + 1] !== "|" && command[i - 1] !== "|") {
      // A single pipe (also `|&`): the next segment reads this one's output.
      endSegment();
      current.piped = true;
      i += command[i + 1] === "&" ? 2 : 1;
    } else if (c === ";" || c === "|" || c === "&" || c === "(" || c === ")") {
      // `>&2` and `2>&1` are redirections, not operators.
      if (c === "&" && (command[i - 1] === ">" || command[i + 1] === ">")) {
        add(c, false);
        i += 1;
      } else {
        endSegment();
        i += 1;
      }
    } else if (c === " " || c === "\t" || c === "\r") {
      endWord();
      i += 1;
    } else if (c === "#" && !inWord) {
      // A comment runs to the end of the line.
      const stop = command.indexOf("\n", i);
      i = stop === -1 ? command.length : stop;
    } else {
      add(c, true);
      i += 1;
    }
  }
  if (pendingHeredoc) return { segments, nested, ok: false };
  endSegment();
  return { segments, nested, ok: true };
}
