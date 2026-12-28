import { useId, useState } from "react";

import { Field } from "@/components/forms/field";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { noteFailure } from "@/components/shell/failure-reason";
import { useOpenMarkets } from "@/components/shell/location-data";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { PanelBody, PanelFooter, PanelHeader } from "@/components/ui/dialog-parts-facade";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n } from "@/i18n";
import { useLanguageName } from "@/i18n/language-name";
import { formatCountryName } from "@/lib/reader-locale";

import { INBOX_LIMITS, WRITER_REFUSALS, inboxRefusal } from "./inbox-refusals";
import { addPractice } from "./inbox-service";
import { practiceLines } from "./practice-lines";

/**
 * lovable-lx7 (item 2c) — ADD PRACTICE QUESTIONS (`admin_desk_trials_add`, through the second
 * sign-in): one box, a question on each line, at most 1,000 characters each and 100 lines in one
 * call (the door's own limits), with the count under it; one language and one market for all of
 * them, the market chosen by the person (none at first; Add questions without one says so). An empty
 * line is left out; a line too long is named by its number, before any call. No answer is sent to anybody. The door's refusal
 * stands above the buttons and the typed questions stay.
 */
export function PracticeAdd({
  guard,
  onCancel,
  onAdded,
}: {
  guard: GuardFn;
  onCancel: () => void;
  /** The questions were added: how many, as the door answered. */
  onAdded: (count: number) => void;
}) {
  const { t, tv, language, publicLanguages } = useI18n();
  const languageName = useLanguageName();
  const { markets } = useOpenMarkets();
  const id = useId();
  const [text, setText] = useState("");
  const [chosen, setChosen] = useState("");
  const [country, setCountry] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState<string | null>(null);
  const codes = publicLanguages.map((row) => row.code);
  const spoken = chosen !== "" ? chosen : codes.includes(language) ? language : (codes[0] ?? "");
  const { questions, problem } = practiceLines(text);
  const { lines, length } = INBOX_LIMITS.practice;

  const add = async () => {
    setTried(true);
    if (problem !== null || country === "" || spoken === "") return;
    setBusy(true);
    setRefusal(null);
    try {
      const added = await guard(() =>
        addPractice(questions.map((question) => ({ question, language: spoken, country }))),
      );
      onAdded(added);
    } catch (error) {
      const abort = stepUpAbortKey(error);
      if (abort === undefined) noteFailure("[inbox] practice questions failed", error);
      if (abort === null) return;
      setRefusal(
        abort !== undefined ? t(abort) : inboxRefusal(error, WRITER_REFUSALS, t, language).words,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <AlertDialog
      open
      onOpenChange={(next) => {
        if (!next && !busy) onCancel();
      }}
    >
      <AlertDialogContent data-testid="inbox-practice" bands size="narrow">
        <PanelHeader>
          <AlertDialogTitle>{t("admin.inbox.drafts.practice.add")}</AlertDialogTitle>
          <AlertDialogDescription>{t("admin.inbox.drafts.practice.body")}</AlertDialogDescription>
        </PanelHeader>
        <PanelBody>
          <div className="min-w-0 space-y-3">
            <Field
              id={`${id}-box`}
              field="questions"
              label={t("admin.inbox.drafts.practice.box")}
              required
              hint={
                <p data-testid="inbox-practice-count" className="text-sm text-muted-foreground">
                  {tv("admin.inbox.drafts.practice.count", { count: questions.length, max: lines })}
                </p>
              }
              refusal={
                tried && problem !== null ? { field: "questions", reason: problem.reason } : null
              }
              family={{
                words: {
                  none: "admin.inbox.drafts.practice.error.none",
                  tooMany: "admin.inbox.drafts.practice.error.tooMany",
                  tooLong: "admin.inbox.drafts.practice.error.tooLong",
                },
              }}
              refusalValues={
                problem?.reason === "tooLong"
                  ? { line: problem.line, max: length }
                  : problem?.reason === "tooMany"
                    ? { max: lines }
                    : {}
              }
              refusalTestId="inbox-practice-box-refusal"
            >
              {(control) => (
                <Textarea
                  {...control}
                  data-testid="inbox-practice-box"
                  rows={8}
                  value={text}
                  disabled={busy}
                  onChange={(event) => setText(event.target.value)}
                />
              )}
            </Field>
            <Field
              id={`${id}-language`}
              field="language"
              label={t("admin.inbox.drafts.practice.language")}
              required
              marked={false}
              refusal={null}
            >
              {(control) => (
                <NativeSelect
                  {...control}
                  data-testid="inbox-practice-language"
                  className="w-full"
                  value={spoken}
                  disabled={busy}
                  onChange={(event) => setChosen(event.target.value)}
                >
                  {codes.map((code) => (
                    <option key={code} value={code}>
                      {languageName(code)}
                    </option>
                  ))}
                </NativeSelect>
              )}
            </Field>
            <Field
              id={`${id}-market`}
              field="market"
              label={t("admin.inbox.drafts.col.market")}
              required
              refusal={tried && country === "" ? { field: "market", reason: "none" } : null}
              family={{ words: { none: "admin.inbox.drafts.practice.error.market" } }}
              refusalTestId="inbox-practice-market-refusal"
            >
              {(control) => (
                <NativeSelect
                  {...control}
                  data-testid="inbox-practice-market"
                  className="w-full"
                  value={country}
                  disabled={busy}
                  onChange={(event) => setCountry(event.target.value)}
                >
                  <option value="">{t("admin.inbox.drafts.practice.pickMarket")}</option>
                  {markets.map((market) => (
                    <option key={market.code} value={market.code}>
                      {formatCountryName(market.code, language)}
                    </option>
                  ))}
                </NativeSelect>
              )}
            </Field>
            <ActionMessage tone="error" testid="inbox-practice-problem" text={refusal} />
          </div>
        </PanelBody>
        <PanelFooter>
          <AlertDialogCancel disabled={busy} data-testid="inbox-practice-cancel">
            {t("common.cancel")}
          </AlertDialogCancel>
          <Button
            type="button"
            className="min-h-11"
            data-testid="inbox-practice-go"
            disabled={busy || spoken === ""}
            onClick={() => void add()}
          >
            {t("admin.inbox.drafts.practice.go")}
          </Button>
        </PanelFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default PracticeAdd;
