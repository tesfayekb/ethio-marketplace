/** The hook's hook types (INC-1377, DEC-527, DEC-534; split out of refuse-env-print.ts, cursor bundle C4 E5 — no change of behaviour). */
export type Verdict = { refused: false } | { refused: true; rule: RefusalRule };

export type RefusalRule =
  | "env-listing"
  | "export-listing"
  | "declare-listing"
  | "set-listing"
  | "compgen-variables"
  | "ps-environment"
  | "process-environ"
  | "env-reader"
  | "secret-expansion"
  | "env-file-read"
  | "git-push"
  | "push-unreviewed"
  | "git-forbidden"
  | "gh-forbidden"
  | "database-client"
  | "package-change"
  | "recursive-delete"
  | "download"
  | "code-string"
  | "playwright-direct"
  | "claude-program"
  | "unreadable";

/** A word of a command: its text with quotes removed, and the part a shell would expand. */
export type Word = { text: string; expands: string };

export type Segment = {
  words: Word[];
  piped?: boolean;
  heredoc?: { body: string; quoted: boolean };
};
