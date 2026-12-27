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
import { BASE_LANGUAGE, useI18n, type MessageKey } from "@/i18n";
import { useLanguageName } from "@/i18n/language-name";
import { ownValue } from "@/lib/own-key";

import { answerKey } from "./answer-key";
import { INBOX_LIMITS } from "./inbox-refusals";
import type { HelpTopicInput, HelpTopicRow } from "./inbox-service";
import { TOPIC_KIND_WORDS } from "./inbox-words";
import { MarketChoice } from "./market-choice";
import { TOPIC_KINDS, orderOf } from "./place-rules";

/**
 * lovable-lx6 (item 4) — A HELP TOPIC'S EDITOR, new or changed: its name in each of the site's
 * languages (the base language is required; each at most 60 characters), the kind of request it
 * opens, its order, its markets and whether it is on. A new topic's key is made from its base name
 * by code (answer-key.ts) and never typed; one whose key a topic already has is refused here, since
 * the door SETS a topic by its key and would write over the one that stands. A changed topic keeps
 * its key, and every stored field it does not show: a name in a language the site no longer lists
 * and a market the list no longer holds are sent back as they came. A topic is never deleted: it
 * is switched off. The limits are said before any call; the door's refusal stands above the
 * buttons and the typed words stay.
 */
export function TopicEditor({
  topic,
  taken,
  languages,
  markets,
  busy,
  refusal,
  onCancel,
  onSave,
}: {
  /** The topic as it stands, or null for a new one. */
  topic: HelpTopicRow | null;
  /** The keys of the topics on the list. */
  taken: readonly string[];
  /** The site's languages, by code. */
  languages: readonly string[];
  /** The site's markets, by code. */
  markets: readonly string[];
  busy: boolean;
  refusal: string | null;
  onCancel: () => void;
  onSave: (input: HelpTopicInput) => void;
}) {
  const { t } = useI18n();
  const languageName = useLanguageName();
  const id = useId();
  const [names, setNames] = useState<Readonly<Record<string, string>>>(topic?.names ?? {});
  const [kind, setKind] = useState(topic?.kind ?? TOPIC_KINDS[0]);
  const [order, setOrder] = useState(String(topic?.sort ?? 0));
  const [countries, setCountries] = useState<readonly string[]>(topic?.countries ?? []);
  const [on, setOn] = useState(topic?.on ?? true);
  const [tried, setTried] = useState(false);

  // The base language first, then the site's others; the base is asked even if the list lacks it.
  const shown = [BASE_LANGUAGE, ...languages.filter((code) => code !== BASE_LANGUAGE)];
  const typed = (code: string) => (ownValue(names, code) ?? "").trim();
  const base = typed(BASE_LANGUAGE);
  const key = topic === null ? answerKey(base) : topic.key;
  const onList = topic === null && key !== null && taken.includes(key);
  const tooLong = (code: string) => typed(code).length > INBOX_LIMITS.topicName;
  const badBase = base.length < 1 || tooLong(BASE_LANGUAGE) || key === null || onList;
  const baseWords: MessageKey = onList
    ? "admin.inbox.topics.error.taken"
    : "admin.inbox.topics.error.name";
  const badOther = shown.some((code) => code !== BASE_LANGUAGE && tooLong(code));
  const sort = orderOf(order);
  // A kind this build has no word for stays the topic's own: it is offered as it came.
  const kinds = TOPIC_KINDS.some((one) => one === kind) ? TOPIC_KINDS : [...TOPIC_KINDS, kind];

  const save = () => {
    setTried(true);
    if (badBase || badOther || sort === null || key === null) return;
    // Every stored name is kept; a shown language left blank names none.
    const kept = Object.fromEntries(
      Object.entries({ ...names })
        .map(([code, text]) => [code, text.trim()] as const)
        .filter(([code, text]) => text !== "" || !shown.includes(code)),
    );
    onSave({ key, names: kept, kind, sort, countries, on });
  };

  return (
    <AlertDialog
      open
      onOpenChange={(next) => {
        if (!next && !busy) onCancel();
      }}
    >
      <AlertDialogContent data-testid="inbox-topic-editor" bands size="narrow">
        <PanelHeader>
          <AlertDialogTitle>
            {t(topic === null ? "admin.inbox.topics.new" : "admin.inbox.topics.change")}
          </AlertDialogTitle>
          <AlertDialogDescription>{t("admin.section.inboxAnswers.body")}</AlertDialogDescription>
        </PanelHeader>
        <PanelBody>
          <div className="min-w-0 space-y-3">
            {shown.map((code) => {
              const isBase = code === BASE_LANGUAGE;
              const bad = isBase ? badBase : tooLong(code);
              return (
                <Field
                  key={code}
                  id={`${id}-name-${code}`}
                  field={`name-${code}`}
                  label={`${t("admin.inbox.topics.name")} — ${languageName(code)}`}
                  required={isBase}
                  refusal={
                    tried && bad ? { field: `name-${code}`, reason: "badValue:names" } : null
                  }
                  family={{
                    words: { badValue: isBase ? baseWords : "admin.inbox.topics.error.name" },
                  }}
                  refusalTestId={`inbox-topic-name-${code}-refusal`}
                >
                  {(control) => (
                    <Input
                      {...control}
                      data-testid={`inbox-topic-name-${code}`}
                      value={ownValue(names, code) ?? ""}
                      disabled={busy}
                      onChange={(event) => setNames({ ...names, [code]: event.target.value })}
                    />
                  )}
                </Field>
              );
            })}
            <Field
              id={`${id}-kind`}
              field="kind"
              label={t("admin.inbox.topics.col.kind")}
              required
              marked={false}
              refusal={null}
            >
              {(control) => (
                <NativeSelect
                  {...control}
                  data-testid="inbox-topic-kind"
                  className="w-full"
                  value={kind}
                  disabled={busy}
                  onChange={(event) => setKind(event.target.value)}
                >
                  {kinds.map((one) => {
                    const word = ownValue(TOPIC_KIND_WORDS, one);
                    return (
                      <option key={one} value={one}>
                        {word === undefined ? one : t(word)}
                      </option>
                    );
                  })}
                </NativeSelect>
              )}
            </Field>
            <Field
              id={`${id}-order`}
              field="order"
              label={t("admin.inbox.topics.col.order")}
              required
              marked={false}
              refusal={tried && sort === null ? { field: "order", reason: "badValue:sort" } : null}
              family={{ words: { badValue: "admin.inbox.topics.error.order" } }}
              refusalTestId="inbox-topic-order-refusal"
            >
              {(control) => (
                <Input
                  {...control}
                  data-testid="inbox-topic-order"
                  inputMode="numeric"
                  value={order}
                  disabled={busy}
                  onChange={(event) => setOrder(event.target.value)}
                />
              )}
            </Field>
            <MarketChoice
              id={`${id}-markets`}
              testid="inbox-topic-markets"
              markets={markets}
              value={countries}
              disabled={busy}
              onChange={setCountries}
            />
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
                  data-testid="inbox-topic-on"
                  checked={on}
                  disabled={busy}
                  onCheckedChange={setOn}
                />
              )}
            </Field>
            <ActionMessage tone="error" testid="inbox-topic-problem" text={refusal} />
          </div>
        </PanelBody>
        <PanelFooter>
          <AlertDialogCancel disabled={busy} data-testid="inbox-topic-cancel">
            {t("common.cancel")}
          </AlertDialogCancel>
          <Button
            type="button"
            className="min-h-11"
            data-testid="inbox-topic-save"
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

export default TopicEditor;
