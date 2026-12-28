import { useI18n } from "@/i18n";
import { ownValue } from "@/lib/own-key";

import { CodeWord } from "./inbox-bits";
import type { DraftBody } from "./inbox-service";
import { DRAFT_SOURCE_WORDS, DRAFT_WHY_WORDS } from "./inbox-words";

/**
 * lovable-lx7 — WHERE A DRAFTED ANSWER'S WORDS CAME FROM, in words: each kind of source once, in
 * the order the answer named them. A kind the list does not know is drawn in its plain form. The
 * sources' own keys are never drawn, and nothing here is a link.
 */
export function DraftSources({
  sources,
  testid,
}: {
  sources: DraftBody["sources"];
  testid: string;
}) {
  const { t } = useI18n();
  const kinds = [...new Set(sources.map((source) => source.kind))];
  if (kinds.length === 0) return null;
  return (
    <p data-testid={testid} className="min-w-0 break-words text-sm text-muted-foreground">
      <span className="font-medium text-foreground">{t("admin.inbox.draft.from")}</span>{" "}
      {kinds.map((kind, index) => {
        const key = ownValue(DRAFT_SOURCE_WORDS, kind);
        return (
          <span key={kind}>
            {index === 0 ? "" : ", "}
            {key === undefined ? <code className="font-mono text-xs">{kind}</code> : t(key)}
          </span>
        );
      })}
    </p>
  );
}

/**
 * What a draft without a ready answer is, in words: being drafted; left to a person, with the
 * reason; none could be drafted. A state the screens do not know is drawn as it came. Null for a
 * ready one, whose answer the caller draws.
 */
export function DraftStateLine({ draft, testid }: { draft: DraftBody; testid: string }) {
  const { t } = useI18n();
  if (draft.state === "ready") return null;
  return (
    <p data-testid={testid} data-state={draft.state} className="min-w-0 break-words text-sm">
      {draft.state === "waiting" || draft.state === "claimed" ? (
        t("admin.inbox.draft.pending")
      ) : draft.state === "handed" ? (
        <>
          {t("admin.inbox.draft.handed")} <CodeWord code={draft.why} words={DRAFT_WHY_WORDS} />
        </>
      ) : draft.state === "left" ? (
        t("admin.inbox.draft.left")
      ) : (
        <code className="font-mono text-xs">{draft.state}</code>
      )}
    </p>
  );
}
