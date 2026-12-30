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
import { BASE_LANGUAGE, useI18n, type MessageKey } from "@/i18n";
import { useLanguageName } from "@/i18n/language-name";

import { answerKey } from "./answer-key";
import { ANSWER_REFUSALS, INBOX_LIMITS } from "./inbox-refusals";
import type { DeskAnswer } from "./inbox-service";
import { NamesNotice } from "./names-notice";

/** What the editor is opened for. */
export type AnswerAsk =
  /** A new question: its first answer is in the site's base language, whose question makes the key. */
  | {
      mode: "new";
      /**
       * lovable-lx7 (item 3): a suggested answer's two texts, filled in; the answer is saved on
       * (the switch is locked), because a suggested answer closes only into one that is on.
       */
      filled?: Readonly<{ question: string; answer: string }>;
    }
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

/**
 * lovable-lx2 part 2a — THE APPROVED ANSWER'S EDITOR: the question (1 to 280 characters), the
 * answer (1 to 2000), its one language, and whether it is on. A new question is written in the
 * site's base language first; its key is made from it by code (answer-key.ts) and never typed. A
 * new question whose key is on the list already is refused here: the door SETS an answer by its
 * key, so it would write over the one that stands (INC-1748). The limits are said before any call;
 * the door's refusal stands above the buttons and the typed words stay.
 */
export function AnswerEditor({
  ask,
  taken,
  busy,
  refusal,
  onCancel,
  onSave,
}: {
  ask: AnswerAsk;
  /** The keys of the questions on the list. */
  taken: readonly string[];
  busy: boolean;
  refusal: string | null;
  onCancel: () => void;
  onSave: (input: AnswerInput) => void;
}) {
  const { t, tv, language } = useI18n();
  const languageName = useLanguageName();
  const id = useId();
  const stored = ask.mode === "change" ? ask.answer : null;
  const filled = ask.mode === "new" ? ask.filled : undefined;
  const [question, setQuestion] = useState(stored?.question ?? filled?.question ?? "");
  const [answer, setAnswer] = useState(stored?.answer ?? filled?.answer ?? "");
  const [on, setOn] = useState(stored?.on ?? true);
  const [chosen, setChosen] = useState(ask.mode === "language" ? (ask.languages[0] ?? "") : "");
  const [tried, setTried] = useState(false);
  const asked = question.trim();
  const given = answer.trim();
  const key =
    ask.mode === "new" ? answerKey(asked) : ask.mode === "change" ? ask.answer.key : ask.key;
  const answerLanguage =
    ask.mode === "new" ? BASE_LANGUAGE : ask.mode === "change" ? ask.answer.language : chosen;
  const onList = ask.mode === "new" && key !== null && taken.includes(key);
  const badQuestion =
    asked.length < 1 || asked.length > INBOX_LIMITS.question || key === null || onList;
  const questionWords: MessageKey = onList
    ? "admin.inbox.answers.error.taken"
    : ask.mode === "new"
      ? "admin.inbox.answers.error.question"
      : "admin.inbox.error.badText";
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
            {ask.mode === "new"
              ? tv("admin.inbox.answers.newBody", { language: languageName(BASE_LANGUAGE) })
              : t("admin.inbox.answers.editBody")}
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
              family={{ words: { badValue: questionWords } }}
              refusalValues={{ max: INBOX_LIMITS.question }}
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
            <NamesNotice text={answer} language={language} />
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
                  disabled={busy || filled !== undefined}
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
