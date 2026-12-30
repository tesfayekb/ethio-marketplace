import { useEffect, useMemo, useState } from "react";

import { controlClass } from "@/components/forms/control-class";
import { Field } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { MarketScopeField } from "@/features/admin/market-scope-field";
import { useScopeWords } from "@/features/admin/use-scope-words";
import { useI18n, type MessageKey } from "@/i18n";
import { scopeIncomplete, scopeText, type MarketScope } from "@/lib/market-scope";
import type { Refusal } from "@/lib/refusal";

import { readLinkDefault } from "../attribute-form-values";
import { ATTRIBUTE_REFUSALS } from "../attribute-refusals";

import {
  optionLabel,
  type AttributeLink,
  type ExampleUse,
  type LinkCellName,
  type VisibleWhen,
} from "../attributes-service";

function defaultText(value: unknown): string {
  return value === null || value === undefined
    ? ""
    : Array.isArray(value)
      ? value.join("|")
      : String(value);
}

/**
 * U6-C1-R3b-3a STEP 3 — EVERY CELL SAYS WHERE IT STANDS.
 *
 * A Save that is always enabled teaches nobody whether anything is pending, and a
 * write that vanishes teaches nobody whether it landed. So each cell carries its
 * own state: Save is SHUT while the cell matches what is stored, OPEN the moment
 * the operator changes it, and shut again with a translated "Saved" caption once
 * the door answers; a refusal is an error caption beside the same button, never a
 * silent nothing (F4).
 */
type CellState = "idle" | "saving" | "saved" | "error";

const CELLS = ["allowed", "default", "condition", "markets", "examples"] as const;
type Cell = (typeof CELLS)[number];

const IDLE_STATES: Record<Cell, CellState> = {
  allowed: "idle",
  default: "idle",
  condition: "idle",
  markets: "idle",
  examples: "idle",
};

const NO_WORDS: Record<Cell, string | null> = {
  allowed: null,
  default: null,
  condition: null,
  markets: null,
  examples: null,
};

const EXAMPLE_USES = [
  ["", "admin.attributes.link.exampleAuto"],
  ["lead", "admin.attributes.link.exampleLead"],
  ["never", "admin.attributes.link.exampleNever"],
] as const satisfies ReadonlyArray<readonly [ExampleUse, MessageKey]>;

function stamp(value: unknown): string {
  return JSON.stringify(value ?? null);
}

export function AttributeLinkCells({
  row,
  siblings,
  onSave,
}: {
  row: AttributeLink;
  siblings: AttributeLink[];
  /**
   * Resolves TRUE when the door accepted the write; otherwise the refusal's own words (bundle 10b,
   * D50), or null when it has none to give (the caption then reads the generic save-failed line).
   */
  onSave: (input: {
    allowedOptions?: string[];
    defaultValue?: unknown;
    visibleWhen?: VisibleWhen;
    clearCells?: LinkCellName[];
    markets?: MarketScope;
    exampleUse?: ExampleUse;
  }) => Promise<true | string | null>;
}) {
  const { t, tv } = useI18n();
  /** D50 — each cell's last refusal, in its code's words. */
  const [words, setWords] = useState<Record<Cell, string | null>>(NO_WORDS);
  const scopeWords = useScopeWords();
  const [markets, setMarkets] = useState<MarketScope>(row.markets);
  const [exampleUse, setExampleUse] = useState<ExampleUse>(row.exampleUse);
  const [allowed, setAllowed] = useState<string[]>(row.allowedOptions ?? []);
  const [defaultValue, setDefaultValue] = useState(defaultText(row.defaultValue));
  const [conditionKey, setConditionKey] = useState(row.visibleWhen?.key ?? "");
  const [conditionValues, setConditionValues] = useState<string[]>(row.visibleWhen?.in ?? []);
  /** INC-381 — the optional second pair; both must hold for the row to be asked. */
  const [andKey, setAndKey] = useState(row.visibleWhen?.and?.key ?? "");
  const [andValues, setAndValues] = useState<string[]>(row.visibleWhen?.and?.in ?? []);
  const [states, setStates] = useState<Record<Cell, CellState>>(IDLE_STATES);
  /** DEC-339 — the parser's refusal of a typed default, under its Field; nothing is sent. */
  const [defaultRefusal, setDefaultRefusal] = useState<Refusal | null>(null);
  /**
   * WHAT IS STORED, as this editor last saw it: the row when it arrived, and the
   * accepted value after each write. Dirtiness is measured against THIS, so a
   * successful save leaves the cell clean even before the roster refetches.
   */
  const [baseline, setBaseline] = useState({
    allowed: stamp([...(row.allowedOptions ?? [])].sort()),
    default: defaultText(row.defaultValue),
    condition: stamp(row.visibleWhen),
    markets: scopeText(row.markets),
    examples: row.exampleUse,
  });

  useEffect(() => {
    setAllowed(row.allowedOptions ?? []);
    setDefaultValue(defaultText(row.defaultValue));
    setConditionKey(row.visibleWhen?.key ?? "");
    setConditionValues(row.visibleWhen?.in ?? []);
    setAndKey(row.visibleWhen?.and?.key ?? "");
    setAndValues(row.visibleWhen?.and?.in ?? []);
    setMarkets(row.markets);
    setExampleUse(row.exampleUse);
    setDefaultRefusal(null);
    setBaseline({
      allowed: stamp([...(row.allowedOptions ?? [])].sort()),
      default: defaultText(row.defaultValue),
      condition: stamp(row.visibleWhen),
      markets: scopeText(row.markets),
      examples: row.exampleUse,
    });
  }, [row]);

  const conditionOptions = useMemo(
    () => siblings.find((sibling) => sibling.attrKey === conditionKey)?.options ?? [],
    [conditionKey, siblings],
  );
  const andOptions = useMemo(
    () => siblings.find((sibling) => sibling.attrKey === andKey)?.options ?? [],
    [andKey, siblings],
  );
  const conditionSiblings = siblings.filter(
    (sibling) => sibling.attrKey !== row.attrKey && sibling.options.length > 0,
  );
  const isSelect = row.attrType === "single_select" || row.attrType === "multi_select";
  const effectiveOptions =
    allowed.length === 0
      ? row.options
      : row.options.filter((option) => allowed.includes(option.value));

  const conditionNow: VisibleWhen | null =
    conditionKey === "" || conditionValues.length === 0
      ? null
      : andKey === "" || andValues.length === 0
        ? { key: conditionKey, in: conditionValues }
        : { key: conditionKey, in: conditionValues, and: { key: andKey, in: andValues } };
  const dirty: Record<Cell, boolean> = {
    allowed: stamp([...allowed].sort()) !== baseline.allowed,
    default: defaultValue !== baseline.default,
    condition: stamp(conditionNow) !== baseline.condition,
    markets: !scopeIncomplete(markets) && scopeText(markets) !== baseline.markets,
    examples: exampleUse !== baseline.examples,
  };

  const save = (
    cell: Cell,
    input: Parameters<typeof onSave>[0],
    accepted: Partial<typeof baseline>,
  ) => {
    setStates((prev) => ({ ...prev, [cell]: "saving" }));
    void onSave(input).then((answer) => {
      const ok = answer === true;
      setWords((prev) => ({ ...prev, [cell]: ok ? null : answer }));
      setStates((prev) => ({ ...prev, [cell]: ok ? "saved" : "error" }));
      if (ok) setBaseline((prev) => ({ ...prev, ...accepted }));
    });
  };

  /** One caption for every cell, so no cell can report differently. */
  const caption = (cell: Cell) =>
    states[cell] === "saved" && !dirty[cell] ? (
      <span
        role="status"
        aria-live="polite"
        data-testid={`category-attribute-cell-saved-${cell}-${row.attrKey}`}
        className="text-xs text-muted-foreground"
      >
        {t("admin.attributes.links.saved")}
      </span>
    ) : states[cell] === "error" ? (
      <span
        role="alert"
        data-testid={`category-attribute-cell-error-${cell}-${row.attrKey}`}
        className="text-xs text-destructive"
      >
        {words[cell] ?? t("admin.attributes.link.saveFailed")}
      </span>
    ) : null;

  return (
    <div className="grid gap-3 border-t border-border pt-3 sm:grid-cols-3">
      <fieldset className="space-y-1" disabled={!isSelect}>
        <legend className="text-xs font-medium text-foreground">
          {t("admin.attributes.link.allowedOptions")}
        </legend>
        {row.options.map((option) => (
          <Field
            key={option.value}
            id={`allowed-${row.linkId}-${option.value}`}
            label={optionLabel(option)}
            required={false}
            layout="choice"
            refusal={null}
            family={ATTRIBUTE_REFUSALS}
          >
            {(control) => (
              <Checkbox
                {...control}
                data-testid={`category-attribute-allowed-${row.attrKey}-${option.value}`}
                checked={allowed.includes(option.value)}
                onCheckedChange={(checked) =>
                  setAllowed((previous) =>
                    checked === true
                      ? [...previous, option.value]
                      : previous.filter((value) => value !== option.value),
                  )
                }
              />
            )}
          </Field>
        ))}
        <Button
          type="button"
          variant="outline"
          size="touch"
          data-testid={`category-attribute-save-allowed-${row.attrKey}`}
          disabled={!dirty.allowed || states.allowed === "saving"}
          onClick={() =>
            save(
              "allowed",
              allowed.length === 0
                ? { clearCells: ["allowed_options"] }
                : { allowedOptions: allowed },
              { allowed: stamp([...allowed].sort()) },
            )
          }
        >
          {t("common.save")}
        </Button>
        {caption("allowed")}
      </fieldset>

      <div className="space-y-1">
        <Field
          id={`default-${row.linkId}`}
          field="defaultValue"
          label={t("admin.attributes.link.defaultValue")}
          required={false}
          refusal={defaultRefusal}
          family={ATTRIBUTE_REFUSALS}
        >
          {(control) =>
            row.attrType === "single_select" || row.attrType === "boolean" ? (
              <NativeSelect
                {...control}
                data-testid={`category-attribute-default-${row.attrKey}`}
                className="w-full"
                value={defaultValue}
                onChange={(event) => {
                  setDefaultRefusal(null);
                  setDefaultValue(event.target.value);
                }}
              >
                <option value="">{t("admin.attributes.link.none")}</option>
                {row.attrType === "boolean" ? (
                  <>
                    <option value="true">{t("post.review.yes")}</option>
                    <option value="false">{t("post.review.no")}</option>
                  </>
                ) : (
                  effectiveOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {optionLabel(option)}
                    </option>
                  ))
                )}
              </NativeSelect>
            ) : (
              <Input
                {...control}
                className={controlClass(defaultRefusal !== null, false, "dialog")}
                data-testid={`category-attribute-default-${row.attrKey}`}
                type={
                  row.attrType === "number" ? "number" : row.attrType === "date" ? "date" : "text"
                }
                value={defaultValue}
                onChange={(event) => {
                  setDefaultRefusal(null);
                  setDefaultValue(event.target.value);
                }}
              />
            )
          }
        </Field>
        <Button
          type="button"
          variant="outline"
          size="touch"
          data-testid={`category-attribute-save-default-${row.attrKey}`}
          disabled={!dirty.default || states.default === "saving"}
          onClick={() => {
            if (defaultValue === "") {
              save("default", { clearCells: ["default_value"] }, { default: defaultValue });
              return;
            }
            const typed = readLinkDefault(row.attrType, defaultValue);
            if (!typed.ok) {
              setDefaultRefusal(typed.refusal);
              return;
            }
            save("default", { defaultValue: typed.value }, { default: defaultValue });
          }}
        >
          {t("common.save")}
        </Button>
        {caption("default")}
      </div>

      <fieldset className="space-y-1">
        <legend className="text-xs font-medium text-foreground">
          {t("admin.attributes.link.visibleWhen")}
        </legend>
        <Field
          id={`condition-key-${row.linkId}`}
          label={t("admin.attributes.link.visibleWhen")}
          labelHidden
          required={false}
          layout="inline"
          refusal={null}
          family={ATTRIBUTE_REFUSALS}
        >
          {(control) => (
            <NativeSelect
              {...control}
              data-testid={`category-attribute-condition-key-${row.attrKey}`}
              className="w-full"
              value={conditionKey}
              onChange={(event) => {
                setConditionKey(event.target.value);
                setConditionValues([]);
                setAndKey("");
                setAndValues([]);
              }}
            >
              <option value="">{t("admin.attributes.link.alwaysVisible")}</option>
              {conditionSiblings.map((sibling) => (
                <option key={sibling.attrKey} value={sibling.attrKey}>
                  {sibling.nameEn}
                </option>
              ))}
            </NativeSelect>
          )}
        </Field>
        {conditionOptions.map((option) => (
          <Field
            key={option.value}
            id={`condition-${row.linkId}-${option.value}`}
            label={optionLabel(option)}
            required={false}
            layout="choice"
            refusal={null}
            family={ATTRIBUTE_REFUSALS}
          >
            {(control) => (
              <Checkbox
                {...control}
                data-testid={`category-attribute-condition-${row.attrKey}-${option.value}`}
                checked={conditionValues.includes(option.value)}
                onCheckedChange={(checked) =>
                  setConditionValues((previous) =>
                    checked === true
                      ? [...previous, option.value]
                      : previous.filter((value) => value !== option.value),
                  )
                }
              />
            )}
          </Field>
        ))}
        {conditionKey === "" ? null : (
          <>
            <Field
              id={`condition-and-${row.linkId}`}
              label={t("admin.attributes.link.andWhen")}
              required={false}
              refusal={null}
              family={ATTRIBUTE_REFUSALS}
            >
              {(control) => (
                <NativeSelect
                  {...control}
                  data-testid={`category-attribute-condition-and-key-${row.attrKey}`}
                  className="w-full"
                  value={andKey}
                  onChange={(event) => {
                    setAndKey(event.target.value);
                    setAndValues([]);
                  }}
                >
                  <option value="">{t("admin.attributes.link.andNone")}</option>
                  {conditionSiblings
                    .filter((sibling) => sibling.attrKey !== conditionKey)
                    .map((sibling) => (
                      <option key={sibling.attrKey} value={sibling.attrKey}>
                        {sibling.nameEn}
                      </option>
                    ))}
                </NativeSelect>
              )}
            </Field>
            {andOptions.map((option) => (
              <Field
                key={option.value}
                id={`condition-and-${row.linkId}-${option.value}`}
                label={optionLabel(option)}
                required={false}
                layout="choice"
                refusal={null}
                family={ATTRIBUTE_REFUSALS}
              >
                {(control) => (
                  <Checkbox
                    {...control}
                    data-testid={`category-attribute-condition-and-${row.attrKey}-${option.value}`}
                    checked={andValues.includes(option.value)}
                    onCheckedChange={(checked) =>
                      setAndValues((previous) =>
                        checked === true
                          ? [...previous, option.value]
                          : previous.filter((value) => value !== option.value),
                      )
                    }
                  />
                )}
              </Field>
            ))}
          </>
        )}
        <Button
          type="button"
          variant="outline"
          size="touch"
          data-testid={`category-attribute-save-condition-${row.attrKey}`}
          disabled={!dirty.condition || states.condition === "saving"}
          onClick={() =>
            save(
              "condition",
              conditionNow === null
                ? { clearCells: ["visible_when"] }
                : { visibleWhen: conditionNow },
              { condition: stamp(conditionNow) },
            )
          }
        >
          {t("common.save")}
        </Button>
        {caption("condition")}
      </fieldset>

      <div className="min-w-0 space-y-1">
        <MarketScopeField
          id={`link-markets-${row.linkId}`}
          label={t("admin.attributes.link.markets")}
          value={markets}
          onChange={setMarkets}
          family={ATTRIBUTE_REFUSALS}
        />
        {row.questionMarkets.mode === "every" ? null : (
          <p
            data-testid={`category-attribute-question-markets-${row.attrKey}`}
            className="min-w-0 break-words text-xs text-muted-foreground"
          >
            {tv("admin.attributes.link.questionMarkets", {
              scope: scopeWords(row.questionMarkets),
            })}
          </p>
        )}
        <Button
          type="button"
          variant="outline"
          size="touch"
          data-testid={`category-attribute-save-markets-${row.attrKey}`}
          disabled={!dirty.markets || states.markets === "saving"}
          onClick={() => save("markets", { markets }, { markets: scopeText(markets) })}
        >
          {t("common.save")}
        </Button>
        {caption("markets")}
      </div>

      <div className="min-w-0 space-y-1">
        <Field
          id={`example-use-${row.linkId}`}
          label={t("admin.attributes.link.exampleUse")}
          required={false}
          refusal={null}
          family={ATTRIBUTE_REFUSALS}
        >
          {(control) => (
            <NativeSelect
              {...control}
              data-testid={`category-attribute-example-use-${row.attrKey}`}
              className="w-full"
              value={exampleUse}
              onChange={(event) => {
                const chosen = EXAMPLE_USES.find(([use]) => use === event.target.value);
                if (chosen !== undefined) setExampleUse(chosen[0]);
              }}
            >
              {EXAMPLE_USES.map(([use, words]) => (
                <option key={use} value={use}>
                  {t(words)}
                </option>
              ))}
            </NativeSelect>
          )}
        </Field>
        <Button
          type="button"
          variant="outline"
          size="touch"
          data-testid={`category-attribute-save-examples-${row.attrKey}`}
          disabled={!dirty.examples || states.examples === "saving"}
          onClick={() => save("examples", { exampleUse }, { examples: exampleUse })}
        >
          {t("common.save")}
        </Button>
        {caption("examples")}
      </div>
    </div>
  );
}
