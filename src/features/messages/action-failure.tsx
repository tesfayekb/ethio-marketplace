import type { ReactNode } from "react";

import { FailureNotice } from "@/components/shell/failure-notice";
import { useI18n } from "@/i18n";
import { ownValue } from "@/lib/own-key";
import { readRefusal, refusalCode, refusalText, type RefusalFamily } from "@/lib/refusal";

/**
 * LX1 part 3 — A FAILED ACTION OF A CONVERSATION, A SAVED REPLY OR AN APPEAL, drawn one way. A
 * refusal the action's family words draws that sentence with its one next step (`steps`, by
 * code); every other failure (the dial with its time, a session that ended, a call that did not
 * arrive) goes to the one failure notice, under the family's own "could not" sentence, with Try
 * again where trying again can work.
 */
export function ActionFailure({
  failure,
  family,
  steps,
  values,
  onRetry,
  testid,
}: {
  failure: unknown;
  family: RefusalFamily;
  /** The one next step of each worded code. */
  steps?: Readonly<Record<string, ReactNode>>;
  values?: Record<string, string | number>;
  onRetry: () => void;
  testid: string;
}) {
  const { t, language } = useI18n();
  const code = refusalCode(failure);
  const read = readRefusal(failure, family);
  if (code !== null && read.branch === "family")
    return (
      <div
        role="alert"
        data-testid={testid}
        data-code={code}
        className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-sm text-destructive"
      >
        <span className="min-w-0 break-words">{refusalText(read, t, values, language)}</span>
        {steps === undefined ? null : (ownValue(steps, code) ?? null)}
      </div>
    );
  return (
    <FailureNotice
      error={failure}
      onRetry={onRetry}
      size="line"
      testid={testid}
      subject={family.generic === undefined ? undefined : t(family.generic)}
    />
  );
}

export default ActionFailure;
