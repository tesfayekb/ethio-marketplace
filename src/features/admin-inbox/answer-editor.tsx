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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/i18n";
import { useLanguageName } from "@/i18n/language-name";

import { answerKey } from "./answer-key";
import { ANSWER_REFUSALS, INBOX_LIMITS } from "./inbox-refusals";
import type { DeskAnswer } from "./inbox-service";

/** What the editor is opened for. */
export type AnswerAsk =
  /** A new question: its first answer is the English one, whose question makes the key. */
  | { mode: "new" }
  /** Another language of a question that exists: the languages it does not have yet. */
  | { mode: "language"; key: string; languages: readonly string[] }
  /** One answer as it stands: every stored field is kept (the language and the key are shown). */
  | { mode: "change"; answer: DeskAnswer };

export type AnswerInput = Readonly<{
  key: string;
  language: string;
  question: string;
  answer: string;
  on: boolean;
}>;

const ENGLISH = "en";

/**
 * lovable-lx2 part 2a — THE APPROVED ANSWER'S EDITOR: the question (1 to 280 characters), the
 * answer (1 to 2000), its one language, and whether it is on. A new question is written in English
 * first; its key is made from it by code (answer-key.ts) and never typed. The limits are said
 * before any call; the door's refusal stands above the buttons and the typed words stay.
 */
export function AnswerEditor({
  ask,
  busy,
  refusal,
  onCancel,
  onSave,
}: {
  ask: AnswerAsk;
  busy: boolean;
  refusal: string | null;
  onCancel: () => void;
  onSave: (input: AnswerInput) => void;
}) {
  const { t, language } = useI18n();
  const languageName = useLanguageName();
  const id = useId();
  const stored = ask.mode === "change" ? ask.answer : null;
  const [question, setQuestion] = useState(stored?.question ?? "");
  const [answer, setAnswer] = useState(stored?.answer ?? "");
  const [on, setOn] = useState(stored?.on ?? true);
  const [chosen, setChosen] = useState(ask.mode === "language" ? (ask.languages[0] ?? "") : "");
  const [tried, setTried] = useState(false);
  const asked = question.trim();
  const given = answer.trim();
  const key =
    ask.mode === "new" ? answerKey(asked) : ask.mode === "change" ? ask.answer.key : ask.key;
  const answerLanguage =
    ask.mode === "new" ? ENGLISH : ask.mode === "change" ? ask.answer.language : chosen;
  const badQuestion = asked.length < 1 || asked.length > INBOX_LIMITS.question || key === null;
  const badAnswer = given.length < 1 || given.length > INBOX_LIMITS.answer;
  const title = t(
    ask.mode === "new"
      ? "admin.inbox.answers.new"
      : ask.mode === "language"
        ? "admin.inbox.answers.addLanguage"
        : "admin.inbox.answers.change",
  );
  return (
    <AlertDialog
      open
      onOpenChange={(next) => {
        if (!next && !busy) onCancel();
      }}
    >
      <AlertDialogContent data-testid="inbox-answer-editor" bands size="narrow">
        <PanelHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>
            {t(ask.mode === "new" ? "admin.inbox.answers.newBody" : "admin.inbox.answers.editBody")}
          </AlertDialogDescription>
        </PanelHeader>
        <PanelBody>
          <div className="min-w-0 space-y-3">
            <Field
              id={`${id}-language`}
              field="language"
              label={t("admin.inbox.support.col.language")}
              required
              marked={false}
              refusal={null}
            >
              {(control) =>
                ask.mode === "language" ? (
                  <NativeSelect
                    {...control}
                    data-testid="inbox-answer-language"
                    className="w-full"
                    value={chosen}
                    disabled={busy}
                    onChange={(event) => setChosen(event.target.value)}
                  >
                    {ask.languages.map((code) => (
                      <option key={code} value={code}>
                        {languageName(code)}
                      </option>
                    ))}
                  </NativeSelect>
                ) : (
                  <Input
                    {...control}
                    data-testid="inbox-answer-language"
                    readOnly
                    value={languageName(answerLanguage)}
                  />
                )
              }
            </Field>
            <Field
              id={`${id}-question`}
              field="question"
              label={t("admin.inbox.answers.col.question")}
              required
              refusal={
                tried && badQuestion ? { field: "question", reason: "badValue:question" } : null
              }
              family={{ words: { badValue: "admin.inbox.answers.error.question" } }}
              refusalTestId="inbox-answer-question-refusal"
            >
              {(control) => (
                <Textarea
                  {...control}
                  data-testid="inbox-answer-question"
                  rows={2}
                  value={question}
                  disabled={busy}
                  onChange={(event) => setQuestion(event.target.value)}
                />
              )}
            </Field>
            <Field
              id={`${id}-answer`}
              field="answer"
              label={t("admin.inbox.answers.col.answer")}
              required
              refusal={tried && badAnswer ? { field: "answer", reason: "badValue:answer" } : null}
              family={{ words: { badValue: "admin.inbox.answers.error.answer" } }}
              refusalTestId="inbox-answer-answer-refusal"
            >
              {(control) => (
                <Textarea
                  {...control}
                  data-testid="inbox-answer-answer"
                  rows={6}
                  value={answer}
                  disabled={busy}
                  onChange={(event) => setAnswer(event.target.value)}
                />
              )}
            </Field>
            <Field
              id={`${id}-on`}
              field="on"
              label={t("admin.inbox.answers.on")}
              required={false}
              refusal={null}
              layout="inline"
            >
              {(control) => (
                <Switch
                  {...control}
                  data-testid="inbox-answer-on"
                  checked={on}
                  disabled={busy}
                  onCheckedChange={setOn}
                />
              )}
            </Field>
            <ActionMessage tone="error" testid="inbox-answer-problem" text={refusal} />
          </div>
        </PanelBody>
        <PanelFooter>
          <AlertDialogCancel disabled={busy} data-testid="inbox-answer-cancel">
            {t("common.cancel")}
          </AlertDialogCancel>
          <Button
            type="button"
            className="min-h-11"
            data-testid="inbox-answer-save"
            disabled={busy}
            onClick={() => {
              setTried(true);
              if (badQuestion || badAnswer || key === null || answerLanguage === "") return;
              onSave({ key, language: answerLanguage, question: asked, answer: given, on });
            }}
          >
            {t("admin.inbox.answers.save")}
          </Button>
        </PanelFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** Deleting removes every language of the question; the confirm says so. */
export function AnswerDelete({
  question,
  busy,
  refusal,
  onCancel,
  onConfirm,
}: {
  question: string;
  busy: boolean;
  refusal: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const { t } = useI18n();
  return (
    <AlertDialog
      open
      onOpenChange={(next) => {
        if (!next && !busy) onCancel();
      }}
    >
      <AlertDialogContent data-testid="inbox-answer-delete" bands size="narrow">
        <PanelHeader tone="danger">
          <AlertDialogTitle>{t("admin.inbox.answers.deleteTitle")}</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="min-w-0 space-y-1">
              <p className="min-w-0 break-words font-medium">{question}</p>
              <p>{t("admin.inbox.answers.deleteBody")}</p>
            </div>
          </AlertDialogDescription>
        </PanelHeader>
        <PanelBody>
          <ActionMessage tone="error" testid="inbox-answer-delete-problem" text={refusal} />
        </PanelBody>
        <PanelFooter>
          <AlertDialogCancel disabled={busy} data-testid="inbox-answer-delete-cancel">
            {t("common.cancel")}
          </AlertDialogCancel>
          <Button
            type="button"
            variant="destructive"
            className="min-h-11"
            data-testid="inbox-answer-delete-go"
            disabled={busy}
            onClick={onConfirm}
          >
            {t("admin.inbox.answers.deleteGo")}
          </Button>
        </PanelFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
