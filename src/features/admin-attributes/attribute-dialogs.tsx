import { TriangleAlert } from "lucide-react";
import { PanelSubject } from "@/components/ui/dialog-parts-facade";
import { useState } from "react";

import { controlClass } from "@/components/forms/control-class";
import { Field } from "@/components/forms/field";
import { useFormGate } from "@/components/forms/use-form-gate";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

import { CutText } from "@/components/ui/cut-text";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import type { CategoryNode } from "@/features/admin-categories/categories-service";
import { CategoryModal } from "@/components/ui/category-modal";
import { useAdminCategories } from "@/features/admin-categories/use-categories";
import { optionBelongsToParent } from "@/features/posting/reset-scope";
import { FailureNotice } from "@/components/shell/failure-notice";
import { MarketScopeField } from "@/features/admin/market-scope-field";
import { useI18n, type MessageKey } from "@/i18n";
import { EVERY_MARKET, scopeIncomplete, type MarketScope } from "@/lib/market-scope";
import { readRefusal } from "@/lib/refusal";

import {
  ATTRIBUTE_TYPES,
  coLinkedFilter,
  optionValues,
  typeHasOptions,
  type AttributeCategory,
  type AttributeOption,
  type AttributeRow,
  type MergeCounts,
} from "./attributes-service";
import {
  useAttributeCategories,
  useDeleteAttribute,
  useLinkAttribute,
  useMergeAttributes,
  useAttributeHolders,
  useRemovedAnswerHolders,
  useUnlinkAttribute,
  useUpsertAttribute,
} from "./use-attributes";
import { ATTRIBUTE_REFUSALS, useAttributeRefusal } from "./attribute-refusals";
import {
  attributeRefusals,
  readAttributeNumbers,
  type AttributeFormField,
  type AttributeFormRefusals,
} from "./attribute-form-values";
import { useAttributeLabel } from "./use-attribute-label";
import { AttributeOptionRows } from "./components/attribute-option-rows";
import {
  AttributeNumberFields,
  AttributeTextFields,
  HELP_TEXT_MAX,
  type NumberFieldsValue,
  type TextFieldsValue,
} from "./components/attribute-v2-fields";

import {
  EMPTY_NUMBER_FIELDS,
  EMPTY_TEXT_FIELDS,
  parsePreset,
  presetToken,
} from "./attributes-service";

/**
 * C3c — THE ATTRIBUTE LIBRARY's write surfaces.
 *
 * Every submit runs through the page's step-up `guard`; the RPC behind it
 * re-checks the permission AND the step-up server-side (F3), so a refusal is a
 * translated line, never a silent no-op (F4). 360-first throughout.
 */

/** A Field's hint line, as the old field drew it. */
function Hint({ children }: { children: string }) {
  return <p className="min-w-0 break-words text-xs text-muted-foreground">{children}</p>;
}

export function AttributeDialogAlert({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" data-testid="attribute-dialog-error" className="text-sm text-destructive">
      {message}
    </p>
  );
}

function DialogActions({
  onCancel,
  onSubmit,
  busy,
  submitTestId,
  submitLabel,
  danger,
}: {
  onCancel: () => void;
  onSubmit: () => void;
  busy: boolean;
  submitTestId: string;
  submitLabel?: string;
  danger?: boolean;
}) {
  const { t } = useI18n();
  const attributeLabel = useAttributeLabel();
  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="touch"
        data-testid="attribute-dialog-cancel"
        onClick={onCancel}
      >
        {t("common.cancel")}
      </Button>
      <Button
        type="button"
        variant={danger ? "destructive" : "default"}
        size="touch"
        data-testid={submitTestId}
        disabled={busy}
        onClick={onSubmit}
      >
        {submitLabel ?? t("common.save")}
      </Button>
    </>
  );
}

/* ------------------------------ definition -------------------------------- */

export function AttributeEditorDialog({
  attribute,
  attributes,
  mayDepend,
  guard,
  onClose,
}: {
  /** Null in create-mode. */
  attribute: AttributeRow | null;
  /** DEC-045 — the library, so the "Depends on" picker can offer its parents. */
  attributes: AttributeRow[];
  /** F3 convenience only: the RPC refuses a dependency write regardless. */
  mayDepend: boolean;
  guard: GuardFn;
  onClose: () => void;
}) {
  const { t, tv } = useI18n();
  const attributeLabel = useAttributeLabel();
  const upsert = useUpsertAttribute();
  const { message, setMessage, fail } = useAttributeRefusal();
  const [attrKey, setAttrKey] = useState(attribute?.attrKey ?? "");
  const [nameEn, setNameEn] = useState(attribute?.nameEn ?? "");
  const [attrType, setAttrType] = useState(attribute?.attrType ?? "text");
  /**
   * DEC-050 L3b (INC-188) — the options are ROWS carrying every stored field,
   * so a save with no edits sends the stored records back untouched.
   */
  const [optionRows, setOptionRows] = useState<AttributeOption[]>(attribute?.options ?? []);
  const storedValues = (attribute?.options ?? []).map((option) => option.value);
  const [dependsOn, setDependsOn] = useState(attribute?.dependsOnKey ?? "");
  const [preview, setPreview] = useState("");
  /** DEC-339 — the one gate (the key and the name) and the parser's refusals. */
  const gate = useFormGate();
  const [parsed, setParsed] = useState<AttributeFormRefusals>({});
  const refusals = attributeRefusals(gate, parsed);
  const refusalOf = (field: AttributeFormField) => refusals[field] ?? null;

  const [markets, setMarkets] = useState<MarketScope>(attribute?.markets ?? EVERY_MARKET);
  const [helpText, setHelpText] = useState(attribute?.helpTextEn ?? "");
  /**
   * DEC-050 L3a — the v2 cells. A group is UNMOUNTED for the wrong type and its
   * values are cleared when the type changes, so a number's unit can never ride
   * along on a text definition (the door's CHECKs refuse it regardless — F3).
   */
  const [helpTextAm, setHelpTextAm] = useState(attribute?.helpTextAm ?? "");
  const [numberFields, setNumberFields] = useState<NumberFieldsValue>(() => ({
    unit: attribute?.unit ?? "",
    unitAm: attribute?.unitAm ?? "",
    min: attribute?.minBound ?? "",
    max: attribute?.maxBound ?? "",
    decimals:
      attribute?.decimals === null || attribute?.decimals === undefined
        ? ""
        : String(attribute.decimals),
    format: attribute?.format ?? "",
  }));
  const [textFields, setTextFields] = useState<TextFieldsValue>(() => ({
    ...parsePreset(attribute?.preset ?? null),
    maxLength:
      attribute?.maxLength === null || attribute?.maxLength === undefined
        ? ""
        : String(attribute.maxLength),
  }));

  /**
   * DEC-045 LAW — a definition may depend on exactly one OTHER definition of
   * type `single_select`. The picker offers nothing else; the server re-checks
   * the type, the self-reference and the cycle regardless (F3).
   */
  const parents = attributes.filter(
    (row) => row.attrType === "single_select" && row.id !== attribute?.id,
  );
  const parent = parents.find((row) => row.attrKey === dependsOn) ?? null;
  const parentValues = parent === null ? [] : optionValues(parent.options);
  const dependent = typeHasOptions(attrType) && parent !== null;

  /**
   * C3-UX-9 (DEC-057b) — CO-LINKED CANDIDATES ONLY. The door refuses a target
   * that shares no category with this definition, so the picker never offers
   * one: both reads below are the library-wide ones the page already loaded
   * (cache hits, no extra request), and the rule stays the server's (F3).
   */
  const usedBy = useAttributeCategories();
  const { data: categoryRows } = useAdminCategories();
  const coLinked = coLinkedFilter(attribute?.id ?? null, usedBy.data ?? [], categoryRows ?? []);

  /** The number definitions a per-option bound may target (F3: the door judges). */
  const boundsTargets = attributes
    .filter((row) => row.attrType === "number" && coLinked(row.id))
    .map((row) => ({
      attrKey: row.attrKey,
      label: `${attributeLabel(row.id, row.nameEn)} (${row.attrKey})`,
    }));

  /**
   * DEC-057 L3 — the select definitions an option's `allowed` map may target.
   * Cheap exclusions only: itself, its own `depends_on` parent, and any
   * definition that depends on it. Co-linkage, the value list and the ceilings
   * remain the door's judgement (F3), rendered as a named refusal.
   */
  const allowedTargets = attributes
    .filter(
      (row) =>
        (row.attrType === "single_select" || row.attrType === "multi_select") &&
        coLinked(row.id) &&
        row.id !== attribute?.id &&
        row.attrKey !== dependsOn &&
        (attribute === null || row.dependsOnKey !== attribute.attrKey),
    )
    .map((row) => ({
      attrKey: row.attrKey,
      label: `${attributeLabel(row.id, row.nameEn)} (${row.attrKey})`,
      options: row.options,
    }));

  /**
   * The rows exactly as edited: a dependent definition keeps its `parent`, a
   * flat one keeps "". Nothing is recomposed, so nothing is lost (INC-188).
   */
  const composed: AttributeOption[] = optionRows.filter((option) => option.value.trim() !== "");
  /**
   * INC-195 — blank rows never silently vanish into a refused save: the count
   * is named under the rows and the door is not called. The byte-equality law
   * is untouched — a save with no edits has no blank rows to refuse.
   */
  const blankRows = typeHasOptions(attrType)
    ? optionRows.filter((option) => option.value.trim() === "").length
    : 0;
  const [blankCount, setBlankCount] = useState(0);
  /** LWM part 2 — answers whose country choice names no country; a filtered row counts too. */
  const [unscoped, setUnscoped] = useState<string[]>([]);
  /**
   * Bundle 7's named item (block S56) — the values this save removes from the
   * stored options, and how many listings hold one. A stored row is locked (it
   * can only be switched off, which keeps it and its words on those listings),
   * so a save removes answers when the type changes to one without options:
   * every stored value goes. A missing stored row would count the same way.
   */
  const storedHasOptions = attribute !== null && typeHasOptions(attribute.attrType);
  const removedValues = !storedHasOptions
    ? []
    : typeHasOptions(attrType)
      ? storedValues.filter((value) => !composed.some((option) => option.value === value))
      : storedValues;
  const removedHolders = useRemovedAnswerHolders(attribute?.id ?? null, removedValues);

  /** Empty is null. */
  const text = (raw: string): string | null => (raw.trim() === "" ? null : raw.trim());
  const isNumber = attrType === "number";
  const isText = attrType === "text";

  const submit = () => {
    setMessage(null);
    setBlankCount(0);
    setParsed({});
    if (blankRows > 0) {
      setBlankCount(blankRows);
      return;
    }
    const open = typeHasOptions(attrType)
      ? composed.filter((option) => scopeIncomplete(option.markets ?? EVERY_MARKET))
      : [];
    setUnscoped(open.map((option) => option.value));
    if (open.length > 0) return;
    // DEC-339 — a blank key or name is the gate's, refused under its own Field.
    if (!gate.try()) return;
    // The one parser: blank is null to the door; an unreadable answer is refused here.
    const numbers = readAttributeNumbers({
      decimals: isNumber && numberFields.format !== "year" ? numberFields.decimals : "",
      maxLength: isText ? textFields.maxLength : "",
    });
    if (!numbers.ok) {
      setParsed(numbers.refusals);
      return;
    }
    void guard(async () => {
      try {
        await upsert.mutateAsync({
          id: attribute?.id ?? null,
          attrKey: attrKey.trim(),
          nameEn: nameEn.trim(),
          attrType,
          options: composed,
          helpTextEn: helpText,
          dependsOnKey: dependent ? dependsOn : null,
          helpTextAm,
          unit: isNumber ? text(numberFields.unit) : null,
          // "" clears the stored Amharic unit; a non-number sends nothing.
          unitAm: isNumber ? numberFields.unitAm.trim() : null,
          minBound: isNumber ? text(numberFields.min) : null,
          maxBound: isNumber ? text(numberFields.max) : null,
          decimals: isNumber ? (numberFields.format === "year" ? 0 : numbers.decimals) : null,
          format: isNumber ? text(numberFields.format) : null,
          preset: isText ? presetToken(textFields) : null,
          maxLength: isText ? numbers.maxLength : null,
          markets,
        });
        onClose();
      } catch (error) {
        fail(error);
      }
    }).catch(fail);
  };

  return (
    <CategoryModal
      testid="attribute-edit-dialog"
      openedBy={attribute === null ? "create-button" : "row-edit"}
      title={
        attribute === null ? t("admin.attributes.create.title") : t("admin.attributes.edit.title")
      }
      onClose={onClose}
      description={t("admin.attributes.edit.description")}
      size="default"
      subject={
        attribute === null ? undefined : (
          <PanelSubject
            title={attributeLabel(attribute.id, attribute.nameEn)}
            lines={[attribute.attrKey]}
          />
        )
      }
      footer={
        <DialogActions
          onCancel={onClose}
          onSubmit={submit}
          busy={upsert.isPending}
          submitTestId="attribute-edit-submit"
        />
      }
    >
      {/* UX-2 PART 4 — key and name are different KINDS of thing, and the form
          now says which is which before an operator guesses. */}
      <Field
        id="attribute-key"
        field="attrKey"
        label={t("admin.attributes.field.key")}
        required
        hint={<Hint>{t("admin.attributes.field.keyHelp")}</Hint>}
        refusal={refusalOf("attrKey")}
        family={ATTRIBUTE_REFUSALS}
        gate={gate}
        blank={attrKey.trim() === ""}
      >
        {(control) => (
          <Input
            {...control}
            className={controlClass(refusalOf("attrKey") !== null, false, "dialog")}
            data-testid="attribute-key"
            value={attrKey}
            onChange={(event) => setAttrKey(event.target.value)}
          />
        )}
      </Field>
      <Field
        id="attribute-name"
        field="nameEn"
        label={t("admin.attributes.field.name")}
        required
        hint={<Hint>{t("admin.attributes.field.nameHelp")}</Hint>}
        refusal={refusalOf("nameEn")}
        family={ATTRIBUTE_REFUSALS}
        gate={gate}
        blank={nameEn.trim() === ""}
      >
        {(control) => (
          <Input
            {...control}
            className={controlClass(refusalOf("nameEn") !== null, false, "dialog")}
            data-testid="attribute-name"
            value={nameEn}
            onChange={(event) => setNameEn(event.target.value)}
          />
        )}
      </Field>
      <Field
        id="attribute-type"
        label={t("admin.attributes.field.type")}
        required
        refusal={null}
        family={ATTRIBUTE_REFUSALS}
      >
        {(control) => (
          <NativeSelect
            {...control}
            data-testid="attribute-type"
            className="w-full"
            value={attrType}
            onChange={(event) => {
              const next = event.target.value;
              setAttrType(next);
              // DEC-050 L3a — a group that no longer applies leaves no residue.
              if (next !== "number") setNumberFields(EMPTY_NUMBER_FIELDS);
              if (next !== "text") setTextFields(EMPTY_TEXT_FIELDS);
            }}
          >
            {ATTRIBUTE_TYPES.map((option) => (
              <option key={option} value={option}>
                {t(`admin.attributes.type.${option}` as MessageKey)}
              </option>
            ))}
          </NativeSelect>
        )}
      </Field>

      {/* DEC-045 — the dependency picker; hidden without the write permission. */}
      {mayDepend && typeHasOptions(attrType) ? (
        <Field
          id="attribute-depends-on"
          label={t("admin.attributes.field.dependsOn")}
          required={false}
          hint={<Hint>{t("admin.attributes.field.dependsOnHelp")}</Hint>}
          refusal={null}
          family={ATTRIBUTE_REFUSALS}
        >
          {(control) => (
            <NativeSelect
              {...control}
              data-testid="attribute-depends-on"
              className="w-full"
              value={dependsOn}
              onChange={(event) => {
                setDependsOn(event.target.value);
                setPreview("");
              }}
            >
              <option value="">{t("admin.attributes.dependsOn.none")}</option>
              {parents.map((row) => (
                <option key={row.id} value={row.attrKey}>
                  {`${attributeLabel(row.id, row.nameEn)} (${row.attrKey})`}
                </option>
              ))}
            </NativeSelect>
          )}
        </Field>
      ) : null}

      {/* DEC-050 L3b — ONE ROW PER OPTION, flat or grouped by parent value. */}
      {typeHasOptions(attrType) ? (
        <div className="min-w-0 space-y-3" data-testid="attribute-options">
          {dependent && parentValues.length === 0 ? (
            <p className="text-sm text-muted-foreground" data-testid="attribute-parent-empty">
              {t("admin.attributes.dependsOn.parentEmpty")}
            </p>
          ) : (
            <AttributeOptionRows
              rows={optionRows}
              storedValues={storedValues}
              targets={boundsTargets}
              allowedTargets={allowedTargets}
              parentValues={parentValues}
              dependent={dependent}
              blankCount={blankCount}
              unscoped={unscoped}
              onChange={(next) => {
                setBlankCount(0);
                setUnscoped([]);
                setOptionRows(next);
              }}
            />
          )}

          {/* THE CASCADE, previewed where it is authored. */}
          {dependent ? (
            <>
              <Field
                id="attribute-cascade-parent"
                label={t("admin.attributes.dependsOn.previewLabel")}
                required={false}
                refusal={null}
                family={ATTRIBUTE_REFUSALS}
              >
                {(control) => (
                  <NativeSelect
                    {...control}
                    data-testid="attribute-cascade-parent"
                    className="w-full"
                    value={preview}
                    onChange={(event) => setPreview(event.target.value)}
                  >
                    <option value="">{t("admin.attributes.dependsOn.previewNone")}</option>
                    {parentValues.map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </NativeSelect>
                )}
              </Field>
              <ul data-testid="attribute-cascade-child" className="space-y-1">
                {optionRows
                  .filter(
                    // INC-609 — the seller's list: the shared Other under every
                    // parent; a switched-off option is not offered.
                    (option) =>
                      preview !== "" &&
                      option.active !== false &&
                      optionBelongsToParent(option, preview),
                  )
                  .map((option) => (
                    <li
                      key={option.value}
                      data-testid={`attribute-cascade-option-${option.value}`}
                      className="text-sm text-muted-foreground"
                    >
                      {option.value}
                    </li>
                  ))}
              </ul>
            </>
          ) : null}
        </div>
      ) : null}

      {/* DEC-050 L3a — one group per type, mounted only for that type. */}
      {isNumber ? (
        <AttributeNumberFields
          value={numberFields}
          onChange={setNumberFields}
          decimalsRefusal={refusalOf("decimals")}
        />
      ) : null}
      {isText ? (
        <AttributeTextFields
          value={textFields}
          onChange={setTextFields}
          maxLengthRefusal={refusalOf("maxLength")}
        />
      ) : null}

      <MarketScopeField
        id="attribute-markets"
        value={markets}
        onChange={setMarkets}
        gate={gate}
        family={ATTRIBUTE_REFUSALS}
      />
      <Field
        id="attribute-help"
        label={t("admin.attributes.field.help")}
        required={false}
        hint={<Hint>{tv("admin.attributes.field.helpCounter", { count: helpText.length })}</Hint>}
        refusal={null}
        family={ATTRIBUTE_REFUSALS}
      >
        {(control) => (
          <Input
            {...control}
            className={controlClass(false, false, "dialog")}
            data-testid="attribute-help"
            maxLength={HELP_TEXT_MAX}
            value={helpText}
            onChange={(event) => setHelpText(event.target.value)}
          />
        )}
      </Field>
      <Field
        id="attribute-help-am"
        label={t("admin.attributes.field.helpAm")}
        required={false}
        hint={<Hint>{tv("admin.attributes.field.helpCounter", { count: helpTextAm.length })}</Hint>}
        refusal={null}
        family={ATTRIBUTE_REFUSALS}
      >
        {(control) => (
          <Input
            {...control}
            className={controlClass(false, false, "dialog")}
            data-testid="attribute-help-am"
            maxLength={HELP_TEXT_MAX}
            value={helpTextAm}
            onChange={(event) => setHelpTextAm(event.target.value)}
          />
        )}
      </Field>
      {removedValues.length > 0 && removedHolders.known && removedHolders.total > 0 ? (
        <p data-testid="attribute-edit-removed-holders" className="text-sm text-foreground">
          {tv("admin.attributes.edit.removedHolders", { count: removedHolders.total })}
        </p>
      ) : null}
      {removedValues.length > 0 && removedHolders.failed ? (
        <FailureNotice
          error={removedHolders.error}
          testid="attribute-dialog-error"
          size="line"
          subject={t("admin.attributes.links.error")}
          onRetry={removedHolders.refetchFailed}
        />
      ) : null}
      <AttributeDialogAlert message={message} />
    </CategoryModal>
  );
}

/* -------------------------------- delete ---------------------------------- */

/**
 * THE BLAST-RADIUS LAW. A definition that is still linked cannot be deleted;
 * the copy NAMES the count so the operator knows exactly how much work the
 * refusal represents before they type the key.
 */
export function DeleteAttributeDialog({
  attribute,
  guard,
  onClose,
}: {
  attribute: AttributeRow;
  guard: GuardFn;
  onClose: () => void;
}) {
  const { t, tv } = useI18n();
  const attributeLabel = useAttributeLabel();
  const remove = useDeleteAttribute();
  const { message, setMessage, fail } = useAttributeRefusal();
  const [typed, setTyped] = useState("");
  /** The blast radius owns the single message slot whenever it is present. */
  const [blastCount, setBlastCount] = useState<number | null>(
    attribute.usageCount > 0 ? attribute.usageCount : null,
  );

  /**
   * C3e — the linked-refusal (`deleteHasLinks:<n>`, F1-4a) is not a generic
   * error line: it re-states the BLAST RADIUS with the server's own count, in
   * the same amber line the operator read before typing the key.
   */
  const failDelete = (error: unknown) => {
    const read = readRefusal(error, ATTRIBUTE_REFUSALS);
    const count = read.tail ?? "";
    if (read.key === ATTRIBUTE_REFUSALS.words.deleteHasLinks && /^\d+$/.test(count)) {
      // F4 / AT5-ONE-MESSAGE: clear the generic error state so the node is
      // removed entirely; only the amber blast-radius line renders.
      setMessage(null);
      setBlastCount(Number(count));
      return;
    }
    setBlastCount(null);
    fail(error);
  };

  const submit = () => {
    setMessage(null);
    void guard(async () => {
      try {
        await remove.mutateAsync({ id: attribute.id, confirmKey: typed.trim() });
        onClose();
      } catch (error) {
        failDelete(error);
      }
    }).catch(failDelete);
  };

  return (
    <CategoryModal
      testid="attribute-delete-dialog"
      openedBy="row-delete"
      title={t("admin.attributes.delete.title")}
      onClose={onClose}
      description={t("admin.attributes.delete.hint")}
      size="narrow"
      subject={
        <PanelSubject
          title={attributeLabel(attribute.id, attribute.nameEn)}
          lines={[attribute.attrKey]}
        />
      }
      tone={"danger"}
      icon={<TriangleAlert />}
      footer={
        <DialogActions
          onCancel={onClose}
          onSubmit={submit}
          busy={remove.isPending}
          submitTestId="attribute-delete-submit"
          submitLabel={t("admin.attributes.action.delete")}
          danger
        />
      }
    >
      {blastCount !== null ? (
        <p role="status" data-testid="attribute-delete-blast" className="text-sm text-warning">
          {tv("admin.attributes.delete.blastRadius", { count: blastCount })}
        </p>
      ) : null}
      <Field
        id="attribute-delete-confirm"
        label={tv("admin.attributes.delete.confirmLabel", { key: attribute.attrKey })}
        required
        refusal={null}
        family={ATTRIBUTE_REFUSALS}
      >
        {(control) => (
          <Input
            {...control}
            className={controlClass(false, false, "dialog")}
            data-testid="attribute-delete-confirm"
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
          />
        )}
      </Field>
      {blastCount === null ? <AttributeDialogAlert message={message} /> : null}
    </CategoryModal>
  );
}

/* --------------------------------- merge ---------------------------------- */

/**
 * THE CURATION DOOR (condition × 15). The operator ticks the duplicates, picks
 * the survivor, and the confirmation states — before anything moves — how many
 * links travel and how many definitions disappear.
 */
export function MergeAttributesDialog({
  attributes,
  guard,
  onClose,
}: {
  attributes: AttributeRow[];
  guard: GuardFn;
  onClose: () => void;
}) {
  const { t, tv } = useI18n();
  const attributeLabel = useAttributeLabel();
  const merge = useMergeAttributes();
  const { message, setMessage, fail } = useAttributeRefusal();
  const [sourceIds, setSourceIds] = useState<string[]>([]);
  const [targetId, setTargetId] = useState("");
  const [counts, setCounts] = useState<MergeCounts | null>(null);

  const target = attributes.find((row) => row.id === targetId) ?? null;
  const sources = attributes.filter((row) => sourceIds.includes(row.id) && row.id !== targetId);
  const movingLinks = sources.reduce((total, row) => total + row.usageCount, 0);

  const toggle = (id: string, on: boolean) =>
    setSourceIds((prev) => (on ? [...prev, id] : prev.filter((entry) => entry !== id)));

  const submit = () => {
    setMessage(null);
    if (target === null) {
      setMessage(t("admin.attributes.error.mergeNoTarget"));
      return;
    }
    if (sources.length === 0) {
      setMessage(t("admin.attributes.error.mergeNoSources"));
      return;
    }
    void guard(async () => {
      try {
        const result = await merge.mutateAsync({
          targetId: target.id,
          sourceIds: sources.map((row) => row.id),
        });
        setCounts(result);
        setSourceIds([]);
      } catch (error) {
        fail(error);
      }
    }).catch(fail);
  };

  return (
    <CategoryModal
      testid="attribute-merge-dialog"
      openedBy="toolbar-merge"
      title={t("admin.attributes.merge.title")}
      onClose={onClose}
      description={t("admin.attributes.merge.hint")}
      size="default"
      subject={
        <PanelSubject
          title={attributes.map((row) => attributeLabel(row.id, row.nameEn)).join(" · ")}
        />
      }
      tone={"danger"}
      icon={<TriangleAlert />}
      footer={
        <DialogActions
          onCancel={onClose}
          onSubmit={submit}
          busy={merge.isPending}
          submitTestId="attribute-merge-submit"
          submitLabel={t("admin.attributes.action.merge")}
          /* Bundle 11 B3 (G29) — a merge removes the duplicates' definitions. */
          danger
        />
      }
    >
      <Field
        id="attribute-merge-target"
        label={t("admin.attributes.merge.target")}
        required
        refusal={null}
        family={ATTRIBUTE_REFUSALS}
      >
        {(control) => (
          <NativeSelect
            {...control}
            data-testid="attribute-merge-target"
            className="w-full"
            value={targetId}
            onChange={(event) => setTargetId(event.target.value)}
          >
            <option value="">{t("admin.attributes.merge.targetNone")}</option>
            {attributes.map((row) => (
              <option key={row.id} value={row.id}>
                {`${attributeLabel(row.id, row.nameEn)} (${row.attrKey})`}
              </option>
            ))}
          </NativeSelect>
        )}
      </Field>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-foreground">
          {t("admin.attributes.merge.sources")}
        </legend>
        <div className="space-y-1">
          {attributes
            .filter((row) => row.id !== targetId)
            .map((row) => (
              <Field
                key={row.id}
                id={`attribute-merge-source-${row.attrKey}`}
                label={
                  /* D104 (bundle 11 B3) — a cut name keeps its first five characters. */
                  <span className="min-w-0">
                    <CutText
                      text={`${attributeLabel(row.id, row.nameEn)} (${row.attrKey}) · ${row.usageCount}`}
                    />
                  </span>
                }
                required={false}
                layout="choice"
                refusal={null}
                family={ATTRIBUTE_REFUSALS}
              >
                {(control) => (
                  <Checkbox
                    {...control}
                    data-testid={`attribute-merge-source-${row.attrKey}`}
                    checked={sourceIds.includes(row.id)}
                    onCheckedChange={(next) => toggle(row.id, next === true)}
                  />
                )}
              </Field>
            ))}
        </div>
      </fieldset>

      {target !== null && sources.length > 0 ? (
        <p
          role="status"
          data-testid="attribute-merge-confirm"
          className="text-sm text-muted-foreground"
        >
          {tv("admin.attributes.merge.confirm", {
            n: movingLinks,
            target: attributeLabel(target.id, target.nameEn),
            m: sources.length,
          })}
        </p>
      ) : null}

      {counts === null ? null : (
        <p role="status" data-testid="attribute-merge-result" className="text-sm text-foreground">
          {tv("admin.attributes.merge.result", {
            moved: counts.moved,
            folded: counts.folded,
            removed: counts.removed,
          })}
        </p>
      )}

      <AttributeDialogAlert message={message} />
    </CategoryModal>
  );
}

/* ------------------------- assign from the library ------------------------ */

/**
 * C3-UX-1 PART C — ASSIGN FROM THE LIBRARY.
 *
 * The per-category link manager, pre-scoped to ONE attribute: the operator
 * picks the category instead of the attribute. The same gated door does the
 * write (`admin_link_attribute`, `categories:update` + step-up), so a duplicate
 * link is refused by the server with its own translated line (F3/F4), and the
 * row's "Used by" count re-reads from the mutation's invalidation.
 */
export function AssignAttributeDialog({
  attribute,
  categories,
  guard,
  onClose,
}: {
  attribute: AttributeRow;
  categories: CategoryNode[];
  guard: GuardFn;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const attributeLabel = useAttributeLabel();
  const link = useLinkAttribute();
  const { message, setMessage, fail } = useAttributeRefusal();
  const [needle, setNeedle] = useState("");
  const [categoryId, setCategoryId] = useState("");

  const query = needle.trim().toLowerCase();
  const options = categories.filter(
    (row) =>
      query === "" ||
      row.nameEn.toLowerCase().includes(query) ||
      row.slug.toLowerCase().includes(query),
  );

  const submit = () => {
    setMessage(null);
    if (categoryId === "") {
      setMessage(t("admin.attributes.error.assignNoCategory"));
      return;
    }
    void guard(async () => {
      try {
        await link.mutateAsync({
          categoryId,
          attributeId: attribute.id,
          isRequired: false,
          isFilterable: true,
          displayOrder: null,
        });
        onClose();
      } catch (error) {
        fail(error);
      }
    }).catch(fail);
  };

  return (
    <CategoryModal
      testid="attribute-assign-dialog"
      openedBy="row-assign"
      title={`${t("admin.attributes.assign.title")} — ${attributeLabel(attribute.id, attribute.nameEn)}`}
      onClose={onClose}
      description={t("admin.attributes.assign.hint")}
      size="default"
      subject={
        <PanelSubject
          title={attributeLabel(attribute.id, attribute.nameEn)}
          lines={[attribute.attrKey]}
        />
      }
      footer={
        <DialogActions
          onCancel={onClose}
          onSubmit={submit}
          busy={link.isPending}
          submitTestId="attribute-assign-submit"
          submitLabel={t("admin.attributes.action.assign")}
        />
      }
    >
      <Field
        id="attribute-assign-search"
        label={t("admin.attributes.assign.searchPlaceholder")}
        labelHidden
        required={false}
        layout="inline"
        refusal={null}
        family={ATTRIBUTE_REFUSALS}
      >
        {(control) => (
          <Input
            {...control}
            className={controlClass(false, false, "dialog")}
            data-testid="attribute-assign-search"
            placeholder={t("admin.attributes.assign.searchPlaceholder")}
            value={needle}
            onChange={(event) => setNeedle(event.target.value)}
          />
        )}
      </Field>
      <Field
        id="attribute-assign-picker"
        label={t("admin.attributes.assign.category")}
        required
        refusal={null}
        family={ATTRIBUTE_REFUSALS}
      >
        {(control) => (
          <NativeSelect
            {...control}
            data-testid="attribute-assign-picker"
            className="w-full"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
          >
            <option value="">{t("admin.attributes.assign.pickNone")}</option>
            {options.map((row) => (
              <option key={row.id} value={row.id}>
                {`${"\u00b7 ".repeat(row.depth)}${row.nameEn} (${row.slug})`}
              </option>
            ))}
          </NativeSelect>
        )}
      </Field>
      <AttributeDialogAlert message={message} />
    </CategoryModal>
  );
}

/* --------------------- C3-UX-1c — remove from category -------------------- */

/**
 * PART C — REMOVE FROM CATEGORY. The inverse of "Assign to category": the
 * operator picks one of the categories the definition is CURRENTLY linked to
 * and the confirmation names it before the write. The door is the existing
 * `admin_unlink_attribute` (its permission + step-up, re-checked
 * server-side), so the chips and the blast radius both re-read from the
 * mutation's invalidation.
 */
export function RemoveAttributeCategoryDialog({
  attribute,
  links,
  guard,
  onClose,
}: {
  attribute: AttributeRow;
  links: AttributeCategory[];
  guard: GuardFn;
  onClose: () => void;
}) {
  const { t, tv } = useI18n();
  const attributeLabel = useAttributeLabel();
  const unlink = useUnlinkAttribute();
  const { message, setMessage, fail } = useAttributeRefusal();
  const [linkId, setLinkId] = useState(links.length === 1 ? (links[0]?.linkId ?? "") : "");

  const chosen = links.find((row) => row.linkId === linkId) ?? null;
  /** ES1 — listings that hold an answer through the chosen link; read before the confirm. */
  const holders = useAttributeHolders(attribute.id, chosen?.linkId ?? null);
  const holdersKnown = chosen !== null && holders.data !== undefined;

  const submit = () => {
    setMessage(null);
    if (chosen === null) {
      setMessage(t("admin.attributes.error.removeNoCategory"));
      return;
    }
    void guard(async () => {
      try {
        await unlink.mutateAsync(chosen.linkId);
        onClose();
      } catch (error) {
        fail(error);
      }
    }).catch(fail);
  };

  return (
    <CategoryModal
      testid="attribute-remove-dialog"
      openedBy="row-remove"
      title={`${t("admin.attributes.remove.title")} — ${attributeLabel(attribute.id, attribute.nameEn)}`}
      onClose={onClose}
      description={t("admin.attributes.remove.hint")}
      size="narrow"
      subject={
        <PanelSubject
          title={attributeLabel(attribute.id, attribute.nameEn)}
          lines={[attribute.attrKey]}
        />
      }
      tone={"danger"}
      icon={<TriangleAlert />}
      footer={
        links.length === 0 ? null : (
          <DialogActions
            onCancel={onClose}
            onSubmit={submit}
            busy={unlink.isPending || (chosen !== null && !holdersKnown)}
            danger
            submitTestId="attribute-remove-submit"
            submitLabel={t("admin.attributes.action.remove")}
          />
        )
      }
    >
      {links.length === 0 ? (
        <p data-testid="attribute-remove-none" className="text-sm text-muted-foreground">
          {t("admin.attributes.remove.none")}
        </p>
      ) : (
        <>
          <Field
            id="attribute-remove-picker"
            label={t("admin.attributes.remove.category")}
            required
            refusal={null}
            family={ATTRIBUTE_REFUSALS}
          >
            {(control) => (
              <NativeSelect
                {...control}
                data-testid="attribute-remove-picker"
                className="w-full"
                value={linkId}
                onChange={(event) => setLinkId(event.target.value)}
              >
                <option value="">{t("admin.attributes.remove.pickNone")}</option>
                {links.map((row) => (
                  <option key={row.linkId} value={row.linkId}>
                    {`${row.nameEn} (${row.categorySlug})`}
                  </option>
                ))}
              </NativeSelect>
            )}
          </Field>
          {chosen === null ? null : (
            <p data-testid="attribute-remove-confirm" className="text-sm text-foreground">
              {tv("admin.attributes.remove.confirm", {
                attribute: attributeLabel(attribute.id, attribute.nameEn),
                category: chosen.nameEn,
              })}
            </p>
          )}
          {chosen !== null && (holders.data ?? 0) > 0 ? (
            <p data-testid="attribute-remove-holders" className="text-sm text-foreground">
              {tv("admin.attributes.remove.holders", { count: holders.data ?? 0 })}
            </p>
          ) : null}
          {chosen !== null && holders.isError ? (
            <FailureNotice
              error={holders.error}
              testid="attribute-dialog-error"
              size="line"
              subject={t("admin.attributes.links.error")}
              onRetry={() => void holders.refetch()}
            />
          ) : null}
        </>
      )}
      <AttributeDialogAlert message={message} />
    </CategoryModal>
  );
}
