import type { ReactNode } from "react";

import { Section } from "@/components/layout/section";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";

import { DraftSources, DraftStateLine } from "./draft-bits";
import type { DraftBody } from "./inbox-service";

/** What the request's box does with a drafted answer; absent where the box may not answer. */
export type DraftActs = Readonly<{
  busy: boolean;
  /** A refused send, in the door's words. */
  problem: string | null;
  /** Sends the text unchanged, by the box's own send and client id. */
  send: (text: string) => void;
  /** Puts the text in the box and the focus with it; asks before replacing typed words. */
  edit: (text: string) => void;
}>;

/**
 * lovable-lx7 (item 1) — THE AI'S DRAFTED ANSWER ON A REQUEST, between the messages and the box:
 * a ready one with its text and where its words came from, "Send this answer" and "Edit first"
 * where the box may answer the person (`acts`); a draft on its way, one the AI left to a person
 * with the reason, or none that could be drafted, each in one line. The text is plain text,
 * never HTML and never a link. `marks` is "Is it right?" (draft-mark.tsx).
 */
export function DraftCard({
  draft,
  acts,
  marks,
}: {
  draft: DraftBody;
  acts: DraftActs | null;
  marks: ReactNode;
}) {
  const { t } = useI18n();
  const text = draft.state === "ready" ? draft.text : null;
  return (
    <Section title={t("admin.inbox.draft.title")} testid="inbox-draft" data-state={draft.state}>
      <div className="mt-3 min-w-0 space-y-3">
        <DraftStateLine draft={draft} testid="inbox-draft-state" />
        {text === null ? null : (
          <>
            <p className="text-sm text-muted-foreground">{t("admin.inbox.draft.byAi")}</p>
            <p
              data-testid="inbox-draft-text"
              className="min-w-0 whitespace-pre-wrap break-words rounded-md bg-muted p-3 text-sm"
            >
              {text}
            </p>
            <DraftSources sources={draft.sources} testid="inbox-draft-sources" />
            {acts === null ? null : (
              <div className="min-w-0 space-y-2">
                <div className="flex min-w-0 flex-wrap gap-2">
                  <Button
                    type="button"
                    className="min-h-11"
                    data-testid="inbox-draft-send"
                    disabled={acts.busy}
                    onClick={() => acts.send(text)}
                  >
                    {t("admin.inbox.draft.send")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-11"
                    data-testid="inbox-draft-edit"
                    disabled={acts.busy}
                    onClick={() => acts.edit(text)}
                  >
                    {t("admin.inbox.draft.edit")}
                  </Button>
                </div>
                <ActionMessage tone="error" testid="inbox-draft-problem" text={acts.problem} />
              </div>
            )}
          </>
        )}
        {marks}
      </div>
    </Section>
  );
}

export default DraftCard;
