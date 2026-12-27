import { useId, useState } from "react";

import { Field } from "@/components/forms/field";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { PanelBody, PanelFooter, PanelHeader } from "@/components/ui/dialog-parts-facade";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { BASE_LANGUAGE, useI18n } from "@/i18n";
import { useLanguageName } from "@/i18n/language-name";
import { ownValue } from "@/lib/own-key";

import { INBOX_LIMITS } from "./inbox-refusals";
import {
  topicName,
  type AnswerPlaceInput,
  type DeskAnswer,
  type HelpTopicRow,
} from "./inbox-service";
import { MarketChoice } from "./market-choice";
import { orderOf, stepOk } from "./place-rules";

/**
 * lovable-lx6 (item 4) — WHERE AN ANSWER STANDS ON THE HELP PAGE, set ONCE for all its languages
 * (`admin_desk_answer_place`): its topic or "Staff only, not on the Help page", its order inside
 * the topic, its markets, the page its one button opens (a path of our own site that begins with
 * one `/`) and the button's words in each language the answer is written in. A page without words
 * in every language, or words without a page, is refused before the call, and so is a path that is
 * not ours. Every stored field is sent back, changed or not; the door's refusal stands above the
 * buttons and the typed words stay.
 */
export function AnswerPlaceEditor({
  answers,
  topics,
  markets,
  busy,
  refusal,
  onCancel,
  onSave,
}: {
  /** Every language of ONE answer key, as the list holds them. */
  answers: readonly DeskAnswer[];
  topics: readonly HelpTopicRow[];
  /** The site's markets, by code. */
  markets: readonly string[];
  busy: boolean;
  refusal: string | null;
  onCancel: () => void;
  onSave: (input: AnswerPlaceInput) => void;
}) {
  const { t, language } = useI18n();
  const languageName = useLanguageName();
  const id = useId();
  const [first] = answers;
  const [topic, setTopic] = useState(first?.topic ?? "");
  const [order, setOrder] = useState(String(first?.sort ?? 0));
  const [countries, setCountries] = useState<readonly string[]>(first?.countries ?? []);
  const [step, setStep] = useState(first?.step ?? "");
  const [buttons, setButtons] = useState<Readonly<Record<string, string>>>(
    Object.fromEntries(answers.map((row) => [row.language, row.button ?? ""])),
  );
  const [tried, setTried] = useState(false);
  if (first === undefined) return null;

  const path = step.trim();
  const words = (code: string) => (ownValue(buttons, code) ?? "").trim();
  const written = answers.map((row) => row.language);
  const sort = orderOf(order);
  const badPath = path !== "" && !stepOk(path);
  // Both or neither: a page asks words in every language of the answer, and words ask a page.
  const badPair =
    path === ""
      ? written.some((code) => words(code) !== "")
      : written.some((code) => words(code) === "" || words(code).length > INBOX_LIMITS.button);
  // A topic the read does not hold stays the answer's own: it is offered by its key.
  const known = topics.some((one) => one.key === topic);

  const save = () => {
    setTried(true);
    if (sort === null || badPath || badPair) return;
    onSave({
      key: first.key,
      topic: topic === "" ? null : topic,
      sort,
      step: path === "" ? null : path,
      buttons: path === "" ? {} : Object.fromEntries(written.map((code) => [code, words(code)])),
      countries,
    });
  };

  return (
    <AlertDialog
      open
      onOpenChange={(next) => {
        if (!next && !busy) onCancel();
      }}
    >
      <AlertDialogContent data-testid="inbox-answer-place" bands size="narrow">
        <PanelHeader>
          <AlertDialogTitle>{t("admin.inbox.answers.placement.title")}</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <p className="min-w-0 break-words">{first.question}</p>
          </AlertDialogDescription>
        </PanelHeader>
        <PanelBody>
          <div className="min-w-0 space-y-3">
            <Field
              id={`${id}-topic`}
              field="topic"
              label={t("admin.inbox.answers.col.topic")}
              required={false}
              refusal={null}
            >
              {(control) => (
                <NativeSelect
                  {...control}
                  data-testid="inbox-answer-place-topic"
                  className="w-full"
                  value={topic}
                  disabled={busy}
                  onChange={(event) => setTopic(event.target.value)}
                >
                  <option value="">{t("admin.inbox.answers.placement.staffOnly")}</option>
                  {topic === "" || known ? null : <option value={topic}>{topic}</option>}
                  {topics.map((one) => (
                    <option key={one.key} value={one.key}>
                      {topicName(one, language, BASE_LANGUAGE)}
                    </option>
                  ))}
                </NativeSelect>
              )}
            </Field>
            <Field
              id={`${id}-order`}
              field="order"
              label={t("admin.inbox.answers.col.order")}
              required
              marked={false}
              refusal={tried && sort === null ? { field: "order", reason: "badValue:sort" } : null}
              family={{ words: { badValue: "admin.inbox.topics.error.order" } }}
              refusalTestId="inbox-answer-place-order-refusal"
            >
              {(control) => (
                <Input
                  {...control}
                  data-testid="inbox-answer-place-order"
                  inputMode="numeric"
                  value={order}
                  disabled={busy}
                  onChange={(event) => setOrder(event.target.value)}
                />
              )}
            </Field>
            <MarketChoice
              id={`${id}-markets`}
              testid="inbox-answer-place-markets"
              markets={markets}
              value={countries}
              disabled={busy}
              onChange={setCountries}
            />
            <Field
              id={`${id}-step`}
              field="step"
              label={t("admin.inbox.answers.placement.step")}
              required={false}
              hint={
                <p className="text-sm text-muted-foreground">
                  {t("admin.inbox.answers.placement.path")}
                </p>
              }
              refusal={
                tried && badPath
                  ? { field: "step", reason: "badValue:step" }
                  : tried && badPair
                    ? { field: "step", reason: "badValue:buttons" }
                    : null
              }
              family={{
                words: {
                  badValue: badPath
                    ? "admin.inbox.answers.placement.path"
                    : "admin.inbox.answers.placement.pair",
                },
              }}
              refusalTestId="inbox-answer-place-step-refusal"
            >
              {(control) => (
                <Input
                  {...control}
                  data-testid="inbox-answer-place-step"
                  value={step}
                  disabled={busy}
                  onChange={(event) => setStep(event.target.value)}
                />
              )}
            </Field>
            {written.map((code) => (
              <Field
                key={code}
                id={`${id}-button-${code}`}
                field={`button-${code}`}
                label={`${t("admin.inbox.answers.placement.button")} — ${languageName(code)}`}
                required={false}
                refusal={null}
              >
                {(control) => (
                  <Input
                    {...control}
                    data-testid={`inbox-answer-place-button-${code}`}
                    value={ownValue(buttons, code) ?? ""}
                    maxLength={INBOX_LIMITS.button}
                    disabled={busy}
                    onChange={(event) => setButtons({ ...buttons, [code]: event.target.value })}
                  />
                )}
              </Field>
            ))}
            <ActionMessage tone="error" testid="inbox-answer-place-problem" text={refusal} />
          </div>
        </PanelBody>
        <PanelFooter>
          <AlertDialogCancel disabled={busy} data-testid="inbox-answer-place-cancel">
            {t("common.cancel")}
          </AlertDialogCancel>
          <Button
            type="button"
            className="min-h-11"
            data-testid="inbox-answer-place-save"
            disabled={busy}
            onClick={save}
          >
            {t("admin.inbox.answers.save")}
          </Button>
        </PanelFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default AnswerPlaceEditor;
