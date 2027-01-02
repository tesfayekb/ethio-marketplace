import { useState } from "react";

import { Field } from "@/components/forms/field";
import { controlClass } from "@/components/forms/control-class";
import { useFormGate } from "@/components/forms/use-form-gate";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { useI18n } from "@/i18n";
import { formatCountryName } from "@/lib/reader-locale";

import { SafetyConfirm } from "./safety-confirm";
import {
  WORD_LIMITS,
  WORD_REFUSALS,
  type MarketSwitch,
  type SetScreeningWordInput,
} from "./safety-service";
import { cleanWord, reasonHoldsWord, wordProblem, type WordProblem } from "./word-form";

const PREFIX = "safety-word-editor";

/**
 * Lane LWORDS (INC-1630) — Add a word: the word, its market and the reason. What is typed is
 * cleaned (word-form.ts) and the cleaned word is shown before it is sent; the door judges it. A
 * blank word, a length outside 2 to 64 and a reason that holds the word are refused before any call.
 * Nothing typed here is logged.
 */
export function WordEditor({
  markets,
  marketsAnswered,
  marketsFailed,
  busy,
  refusal,
  onCancel,
  onSave,
}: {
  markets: readonly MarketSwitch[];
  marketsAnswered: boolean;
  marketsFailed: boolean;
  busy: boolean;
  refusal: string | null;
  onCancel: () => void;
  onSave: (input: SetScreeningWordInput) => void;
}) {
  const { t, tv, language } = useI18n();
  const [typed, setTyped] = useState("");
  const [country, setCountry] = useState<string | null>(null);
  const [problem, setProblem] = useState<WordProblem | null>(null);
  const [reasonProblem, setReasonProblem] = useState(false);
  const gate = useFormGate();
  const word = cleanWord(typed);
  const gateRefusal = gate.marks.find((mark) => mark.field === "word") ?? null;
  const localRefusal = problem === null ? null : { field: "word", reason: problem };

  return (
    <SafetyConfirm
      testid={PREFIX}
      open
      title={t("admin.safety.words.addTitle")}
      body={<p className="text-sm">{t("admin.safety.words.addBody")}</p>}
      action={t("admin.safety.words.addAction")}
      busy={busy}
      refusal={reasonProblem ? t("admin.safety.words.error.reasonHoldsWord") : refusal}
      onCancel={onCancel}
      onConfirm={(reason) => {
        setProblem(null);
        setReasonProblem(false);
        if (!gate.try()) return;
        const found = wordProblem(word);
        if (found !== null) {
          setProblem(found);
          return;
        }
        if (reasonHoldsWord(reason, word)) {
          setReasonProblem(true);
          return;
        }
        onSave({ word, country, active: true, reason });
      }}
    >
      <Field
        id={`${PREFIX}-word`}
        field="word"
        label={t("admin.safety.words.col.word")}
        required
        gate={gate}
        blank={word === ""}
        refusal={localRefusal ?? gateRefusal}
        family={WORD_REFUSALS}
        refusalValues={{ max: WORD_LIMITS.max }}
        refusalTestId={`${PREFIX}-word-refusal`}
        hint={
          <div className="space-y-1 text-xs text-muted-foreground">
            <p>{t("admin.safety.words.wordHint")}</p>
            {word === "" ? null : (
              <p data-testid={`${PREFIX}-sent`} className="break-words text-foreground">
                {tv("admin.safety.words.sent", { word })}
              </p>
            )}
          </div>
        }
      >
        {(control) => (
          <Input
            {...control}
            data-testid={`${PREFIX}-word`}
            className={controlClass(
              localRefusal !== null || gateRefusal !== null,
              word === "",
              "dialog",
            )}
            value={typed}
            autoComplete="off"
            disabled={busy}
            onChange={(event) => {
              setTyped(event.target.value);
              setProblem(null);
              setReasonProblem(false);
            }}
          />
        )}
      </Field>
      <Field
        id={`${PREFIX}-market`}
        field="country"
        label={t("admin.safety.words.col.market")}
        required
        marked={false}
        refusal={null}
        hint={
          marketsAnswered ? null : (
            <p
              data-testid={`${PREFIX}-markets-unavailable`}
              className="text-xs text-muted-foreground"
            >
              {t(
                marketsFailed
                  ? "admin.safety.policy.marketsUnavailable"
                  : "admin.safety.policy.marketsLoading",
              )}
            </p>
          )
        }
      >
        {(control) => (
          <NativeSelect
            {...control}
            data-testid={`${PREFIX}-market`}
            className="w-full"
            value={country ?? ""}
            heldLabel={formatCountryName(country ?? "", language)}
            disabled={busy}
            onChange={(event) => setCountry(event.target.value === "" ? null : event.target.value)}
          >
            <option value="">{t("admin.safety.words.everyMarket")}</option>
            {markets.map((market) => (
              <option key={market.country} value={market.country}>
                {formatCountryName(market.country, language)}
              </option>
            ))}
          </NativeSelect>
        )}
      </Field>
      <p data-testid={`${PREFIX}-reason-note`} className="text-sm text-muted-foreground">
        {t("admin.safety.words.reasonNote")}
      </p>
    </SafetyConfirm>
  );
}

export default WordEditor;
