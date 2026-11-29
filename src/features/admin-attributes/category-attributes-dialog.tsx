import { LoadingState } from "@/components/ui/loading-state";
import { PanelSubject } from "@/components/ui/dialog-parts-facade";
import { collatorFor } from "@/lib/reader-locale";
import { useState } from "react";

import { controlClass } from "@/components/forms/control-class";
import { Field } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CutText } from "@/components/ui/cut-text";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { CategoryModal } from "@/components/ui/category-modal";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { optionBelongsToParent } from "@/features/posting/reset-scope";
import { useI18n } from "@/i18n";
import { useSettling } from "@/lib/use-settling";

import { AttributeDialogAlert } from "./attribute-dialogs";
import { ATTRIBUTE_REFUSALS, useAttributeRefusal } from "./attribute-refusals";
import { AttributeLinkCells } from "./components/attribute-link-cells";
import { FailureNotice } from "@/components/shell/failure-notice";
import { useAttributeLabel } from "./use-attribute-label";
import {
  CARD_ATTRIBUTE_MAXIMUM,
  CARD_ATTRIBUTE_MINIMUM,
  FACT_ATTRIBUTE_MAXIMUM,
  optionLabel,
  type AttributeLink,
} from "./attributes-service";

import {
  ADMIN_ATTRIBUTES_KEY,
  useAdminAttributes,
  useCategoryLinks,
  useEffectiveCategoryLinks,
  useLinkAttribute,
  useSetAttributeLinkOrder,
  useSetCardAttributes,
  useSetFactAttributes,
  useUnlinkAttribute,
  useUpdateAttributeLink,
} from "./use-attributes";

/**
 * C3c PART C — THE PER-CATEGORY LINK MANAGER.
 *
 * Opened from the category editor's "Attributes" verb, so it obeys the
 * return-path law: closing it hands the operator back to the editor, never to
 * a bare roster. Every write goes through the page's step-up `guard`.
 */
export function CategoryAttributesDialog({
  categoryId,
  categoryName,
  guard,
  onClose,
}: {
  categoryId: string;
  categoryName: string;
  guard: GuardFn;
  onClose: () => void;
}) {
  const { t, language } = useI18n();
  // C3-UX-2 — linked names, the card caption and the picker all read the
  // translated label, with the EN definition name as fallback.
  const attributeLabel = useAttributeLabel();
  const links = useCategoryLinks(categoryId);
  /**
   * C3-INH (DEC-044) — the tab lists the category's OWN links (editable) and,
   * below them, the ones inherited from an ancestor: read-only, named by their
   * origin. The two-must-display flag counts the EFFECTIVE card set, because a
   * child that inherits two card attributes already has scannable cards.
   */
  const effective = useEffectiveCategoryLinks(categoryId);
  const inherited = (effective.data ?? []).filter((row) => row.inherited);
  const library = useAdminAttributes();
  const link = useLinkAttribute();
  const unlink = useUnlinkAttribute();
  const updateLink = useUpdateAttributeLink();
  const reorder = useSetAttributeLinkOrder();
  const setCards = useSetCardAttributes();
  const setFacts = useSetFactAttributes();
  /**
   * INC-558's class (turn G3c) — the order and the cards are sent whole,
   * computed from the links read: they wait until that read settles, so a
   * second press never computes from the old list (and undoes the first).
   */
  const settling = useSettling(ADMIN_ATTRIBUTES_KEY);
  const { message, setMessage, fail } = useAttributeRefusal();
  const [picker, setPicker] = useState("");
  const [search, setSearch] = useState("");

  const rows: AttributeLink[] = [...(links.data ?? [])].sort(
    (a, b) =>
      a.displayOrder - b.displayOrder ||
      collatorFor(language).compare(
        attributeLabel(a.attributeId, a.nameEn),
        attributeLabel(b.attributeId, b.nameEn),
      ),
  );
  const linkedIds = new Set(rows.map((row) => row.attributeId));
  const term = search.trim().toLowerCase();
  const candidates = (library.data ?? []).filter(
    (row) =>
      !linkedIds.has(row.id) &&
      (term === "" ||
        attributeLabel(row.id, row.nameEn).toLowerCase().includes(term) ||
        row.attrKey.toLowerCase().includes(term)),
  );

  const carded = rows
    .filter((row) => row.cardRank !== null)
    .sort((a, b) => (a.cardRank ?? 0) - (b.cardRank ?? 0));
  const facted = rows
    .filter((row) => row.factRank !== null)
    .sort((a, b) => (a.factRank ?? 0) - (b.factRank ?? 0));
  const effectiveCardCount =
    carded.length + inherited.filter((row) => row.cardRank !== null).length;

  /**
   * DEC-045 — a dependent link only cascades when its PARENT definition is in
   * the effective set of this category; otherwise there is nothing to choose.
   */
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const effectiveRows = [...rows, ...inherited];
  const cascades = rows
    .filter((row) => row.dependsOnKey !== null)
    .map((child) => {
      const parent = effectiveRows.find((row) => row.attrKey === child.dependsOnKey);
      return {
        child,
        // DEC-045b PART C — the preview speaks in NAMES, never in keys.
        parentLabel:
          parent === undefined
            ? (child.dependsOnKey ?? "")
            : attributeLabel(parent.attributeId, parent.nameEn),
        parentValues: (parent?.options ?? []).map((option) => option.value),
      };
    })
    .filter((entry) => entry.parentValues.length > 0);

  const run = (action: () => Promise<void>) => {
    setMessage(null);
    void guard(async () => {
      try {
        await action();
      } catch (error) {
        fail(error);
      }
    }).catch(fail);
  };

  /**
   * UX-2 PART 5 — THE ATOMIC WRITE SAYS SO. A checkbox that silently persists
   * teaches nobody that the change is already saved, so each Required/Filterable
   * toggle reports "Saved" for a moment after its own write; a failure is the
   * inline error line the dialog already carries (F4 — never a silent success).
   */
  const [savedTag, setSavedTag] = useState<string | null>(null);
  /**
   * The Saved mark belongs to the LAST write and stays until the next one
   * starts (or the dialog closes). A timed disappearance is feedback that can
   * be missed — by a person reading slowly and by a test alike (AT-42).
   */
  const runToggle = (tag: string, action: () => Promise<void>) => {
    setMessage(null);
    setSavedTag(null);
    void guard(async () => {
      try {
        await action();
        setSavedTag(tag);
      } catch (error) {
        fail(error);
      }
    }).catch(fail);
  };

  /**
   * U6-C1-R3b-3a STEP 3 — A CELL WRITE ANSWERS ITS OWN CALLER. The three link
   * cells own their Saved/failed captions, so the dialog hands each write's
   * VERDICT back instead of swallowing it: `true` only when the door accepted,
   * else the refusal's own words (which also land in the dialog's error line, F4; D50).
   */
  const runCell = async (action: () => Promise<void>): Promise<true | string | null> => {
    setMessage(null);
    setSavedTag(null);
    let ok = false;
    let words: string | null = null;
    try {
      await guard(async () => {
        try {
          await action();
          ok = true;
        } catch (error) {
          words = fail(error);
        }
      });
    } catch (error) {
      words = fail(error);
    }
    return ok ? true : words;
  };

  const move = (index: number, delta: number) => {
    const next = [...rows];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    const moved = next[index]!;
    next[index] = next[target]!;
    next[target] = moved;
    run(() => reorder.mutateAsync({ categoryId, orderedLinkIds: next.map((row) => row.linkId) }));
  };

  const toggleCard = (attributeId: string, on: boolean) => {
    const current = carded.map((row) => row.attributeId);
    const next = on
      ? [...current, attributeId].slice(0, CARD_ATTRIBUTE_MAXIMUM)
      : current.filter((entry) => entry !== attributeId);
    run(() => setCards.mutateAsync({ categoryId, orderedAttributeIds: next }));
  };

  const toggleFact = (attributeId: string, on: boolean) => {
    const current = facted.map((row) => row.attributeId);
    const next = on
      ? [...current, attributeId].slice(0, FACT_ATTRIBUTE_MAXIMUM)
      : current.filter((entry) => entry !== attributeId);
    run(() => setFacts.mutateAsync({ categoryId, orderedAttributeIds: next }));
  };

  return (
    <CategoryModal
      testid="category-attributes-dialog"
      openedBy="editor-attributes"
      title={`${t("admin.categories.action.attributes")} — ${categoryName}`}
      onClose={onClose}
      description={t("admin.categories.attributes.description")}
      size="wide"
      subject={<PanelSubject title={categoryName} />}
      footer={
        <Button
          type="button"
          variant="outline"
          size="touch"
          data-testid="category-attributes-close"
          onClick={onClose}
        >
          {t("admin.attributes.links.done")}
        </Button>
      }
    >
      <p className="text-xs text-muted-foreground" data-testid="category-attributes-autosave">
        {t("admin.attributes.links.autosave")}
      </p>
      {/* THE TWO-MUST-DISPLAY CAPTION: what a listing card will actually show. */}
      <p data-testid="category-attributes-card-caption" className="text-sm text-muted-foreground">
        {carded.length === 0
          ? t("admin.attributes.card.none")
          : t("admin.attributes.card.caption").replace(
              "{list}",
              carded.map((row) => attributeLabel(row.attributeId, row.nameEn)).join(" · "),
            )}
      </p>
      <p data-testid="category-attributes-fact-caption" className="text-sm text-muted-foreground">
        {facted.length === 0
          ? t("admin.attributes.fact.none")
          : t("admin.attributes.fact.caption").replace(
              "{list}",
              facted.map((row) => attributeLabel(row.attributeId, row.nameEn)).join(" · "),
            )}
      </p>
      {effectiveCardCount < CARD_ATTRIBUTE_MINIMUM ? (
        <p
          role="status"
          data-testid="category-attributes-needs-card"
          className="text-sm text-amber-600 dark:text-amber-400"
        >
          {t("admin.categories.flag.needsCard")}
        </p>
      ) : null}

      {links.isPending ? (
        <LoadingState label={t("common.loading")} className="text-sm text-muted-foreground" />
      ) : links.isError ? (
        <FailureNotice
          error={links.error}
          testid="category-attributes-links-error"
          subject={t("admin.attributes.links.error")}
          onRetry={() => void links.refetch()}
        />
      ) : rows.length === 0 ? (
        <p data-testid="category-attributes-empty" className="text-sm text-muted-foreground">
          {t("admin.attributes.links.empty")}
        </p>
      ) : (
        <ul className="space-y-2">
          {rows.map((row, index) => (
            <li
              key={row.linkId}
              data-testid={`category-attribute-link-${row.attrKey}`}
              className="space-y-2 rounded-md border border-border p-3"
            >
              <div className="flex min-w-0 items-baseline gap-2">
                <span className="min-w-0 text-sm font-medium">
                  <CutText text={attributeLabel(row.attributeId, row.nameEn)} />
                </span>
                <span className="text-xs text-muted-foreground">{row.attrKey}</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <Field
                  id={`category-attribute-required-${row.linkId}`}
                  label={
                    <>
                      {t("admin.attributes.links.required")}
                      {savedTag === `required:${row.attrKey}` ? (
                        <span
                          role="status"
                          aria-live="polite"
                          data-testid={`category-attribute-required-saved-${row.attrKey}`}
                          className="ms-2 text-xs text-muted-foreground"
                        >
                          {t("admin.attributes.links.saved")}
                        </span>
                      ) : null}
                    </>
                  }
                  required={false}
                  layout="choice"
                  refusal={null}
                  family={ATTRIBUTE_REFUSALS}
                >
                  {(control) => (
                    <Checkbox
                      {...control}
                      data-testid={`category-attribute-required-${row.attrKey}`}
                      checked={row.isRequired}
                      onCheckedChange={(next) =>
                        // FIX-SCAN-1 ISSUE 1 — one atomic write: card_rank and
                        // display_order survive, and a failure cannot lose the link.
                        runToggle(`required:${row.attrKey}`, () =>
                          updateLink.mutateAsync({
                            linkId: row.linkId,
                            isRequired: next === true,
                          }),
                        )
                      }
                    />
                  )}
                </Field>
                <Field
                  id={`category-attribute-filterable-${row.linkId}`}
                  label={
                    <>
                      {t("admin.attributes.links.filterable")}
                      {savedTag === `filterable:${row.attrKey}` ? (
                        <span
                          role="status"
                          aria-live="polite"
                          data-testid={`category-attribute-filterable-saved-${row.attrKey}`}
                          className="ms-2 text-xs text-muted-foreground"
                        >
                          {t("admin.attributes.links.saved")}
                        </span>
                      ) : null}
                    </>
                  }
                  required={false}
                  layout="choice"
                  refusal={null}
                  family={ATTRIBUTE_REFUSALS}
                >
                  {(control) => (
                    <Checkbox
                      {...control}
                      data-testid={`category-attribute-filterable-${row.attrKey}`}
                      checked={row.isFilterable}
                      onCheckedChange={(next) =>
                        runToggle(`filterable:${row.attrKey}`, () =>
                          updateLink.mutateAsync({
                            linkId: row.linkId,
                            isFilterable: next === true,
                          }),
                        )
                      }
                    />
                  )}
                </Field>
                <Field
                  id={`category-attribute-card-${row.linkId}`}
                  label={
                    <>
                      {row.cardRank === null
                        ? t("admin.attributes.card.rankNone")
                        : t("admin.attributes.card.rank").replace("{rank}", String(row.cardRank))}
                    </>
                  }
                  required={false}
                  layout="choice"
                  refusal={null}
                  family={ATTRIBUTE_REFUSALS}
                >
                  {(control) => (
                    <Checkbox
                      {...control}
                      data-testid={`category-attribute-card-${row.attrKey}`}
                      checked={row.cardRank !== null}
                      disabled={
                        settling ||
                        (row.cardRank === null && carded.length >= CARD_ATTRIBUTE_MAXIMUM)
                      }
                      onCheckedChange={(next) => toggleCard(row.attributeId, next === true)}
                    />
                  )}
                </Field>
                <Field
                  id={`category-attribute-fact-${row.linkId}`}
                  label={
                    <>
                      {row.factRank === null
                        ? t("admin.attributes.fact.rankNone")
                        : t("admin.attributes.fact.rank").replace("{rank}", String(row.factRank))}
                    </>
                  }
                  required={false}
                  layout="choice"
                  refusal={null}
                  family={ATTRIBUTE_REFUSALS}
                >
                  {(control) => (
                    <Checkbox
                      {...control}
                      data-testid={`category-attribute-fact-${row.attrKey}`}
                      checked={row.factRank !== null}
                      disabled={
                        settling ||
                        (row.factRank === null && facted.length >= FACT_ATTRIBUTE_MAXIMUM)
                      }
                      onCheckedChange={(next) => toggleFact(row.attributeId, next === true)}
                    />
                  )}
                </Field>
              </div>
              <AttributeLinkCells
                row={row}
                siblings={effectiveRows}
                onSave={(cells) =>
                  runCell(() => updateLink.mutateAsync({ linkId: row.linkId, ...cells }))
                }
              />
              <div className="flex flex-wrap items-center gap-2">
                {/* U6-C1-R3b-3b STEP 2 — THE ORDER IS VISIBLE WHERE IT IS CHANGED.
                    Read-only here: the two buttons remain the way to reorder, and
                    the links file is the way to set many at once. */}
                <span
                  className="text-xs text-muted-foreground"
                  data-testid={`category-attribute-order-${row.attrKey}`}
                  data-order={String(row.displayOrder)}
                >
                  {t("admin.attributes.links.order").replace("{order}", String(row.displayOrder))}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="touch"
                  data-testid={`category-attribute-up-${row.attrKey}`}
                  disabled={settling || index === 0}
                  onClick={() => move(index, -1)}
                >
                  {t("admin.categories.action.up")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="touch"
                  data-testid={`category-attribute-down-${row.attrKey}`}
                  disabled={settling || index === rows.length - 1}
                  onClick={() => move(index, 1)}
                >
                  {t("admin.categories.action.down")}
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="touch"
                  data-testid={`category-attribute-unlink-${row.attrKey}`}
                  onClick={() => run(() => unlink.mutateAsync(row.linkId))}
                >
                  {t("admin.attributes.links.unlink")}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* C3-INH — INHERITED: read-only, no verb, origin named. */}
      {inherited.length === 0 ? null : (
        <ul className="space-y-2" data-testid="category-attributes-inherited">
          {inherited.map((row) => (
            <li
              key={row.linkId}
              data-testid={`category-attribute-inherited-${row.attrKey}`}
              className="space-y-1 rounded-md border border-dashed border-border p-3"
            >
              <div className="flex min-w-0 items-baseline gap-2">
                <span className="min-w-0 text-sm font-medium">
                  <CutText text={attributeLabel(row.attributeId, row.nameEn)} />
                </span>
                <span className="text-xs text-muted-foreground">{row.attrKey}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                {t("admin.attributes.inherited.badge").replace("{origin}", row.originNameEn)}
              </p>
            </li>
          ))}
        </ul>
      )}

      {/* DEC-045 — THE CASCADE, as the poster will meet it: choosing a value of
          the parent attribute narrows the dependent one's options; clearing it
          empties them. Read-only preview — no write happens here. */}
      {cascades.length === 0 ? null : (
        <div className="space-y-3 border-t border-border pt-3" data-testid="category-cascades">
          {cascades.map(({ child, parentLabel, parentValues }) => {
            const childLabel = attributeLabel(child.attributeId, child.nameEn);
            return (
              <div
                key={child.linkId}
                className="space-y-2"
                data-testid={`category-attribute-cascade-${child.attrKey}`}
              >
                <p
                  className="text-sm font-medium"
                  data-testid={`category-attribute-cascade-prompt-${child.attrKey}`}
                >
                  {t("admin.attributes.dependsOn.previewPrompt")
                    .replace("{parent}", parentLabel)
                    .replace("{child}", childLabel)}
                </p>
                <Field
                  id={`category-attribute-cascade-parent-${child.linkId}`}
                  label={<span className="sr-only">{parentLabel}</span>}
                  required={false}
                  layout="inline"
                  refusal={null}
                  family={ATTRIBUTE_REFUSALS}
                >
                  {(control) => (
                    <NativeSelect
                      {...control}
                      data-testid={`category-attribute-cascade-parent-${child.attrKey}`}
                      className="w-full"
                      value={chosen[child.attrKey] ?? ""}
                      onChange={(event) =>
                        setChosen((prev) => ({ ...prev, [child.attrKey]: event.target.value }))
                      }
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
                <p
                  className="text-xs text-muted-foreground"
                  data-testid={`category-attribute-cascade-caption-${child.attrKey}`}
                >
                  {t("admin.attributes.dependsOn.previewResults").replace("{child}", childLabel)}
                </p>
                <ul
                  className="space-y-1"
                  data-testid={`category-attribute-cascade-options-${child.attrKey}`}
                >
                  {child.options
                    .filter(
                      // INC-609 — the seller's list: the shared Other under
                      // every parent; a switched-off option is not offered.
                      (option) =>
                        (chosen[child.attrKey] ?? "") !== "" &&
                        option.active !== false &&
                        optionBelongsToParent(option, chosen[child.attrKey] ?? ""),
                    )
                    .map((option) => (
                      <li
                        key={option.value}
                        data-testid={`category-attribute-cascade-option-${option.value}`}
                        className="text-sm text-muted-foreground"
                      >
                        {optionLabel(option)}
                      </li>
                    ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}

      {/* ADD: a searchable picker over the library, linked names excluded. */}
      <div className="space-y-2 border-t border-border pt-3">
        <Field
          id="category-attribute-search"
          label={<span className="sr-only">{t("admin.attributes.links.searchPlaceholder")}</span>}
          required={false}
          layout="inline"
          refusal={null}
          family={ATTRIBUTE_REFUSALS}
        >
          {(control) => (
            <Input
              {...control}
              className={controlClass(false, false, "dialog")}
              data-testid="category-attribute-search"
              placeholder={t("admin.attributes.links.searchPlaceholder")}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          )}
        </Field>
        <Field
          id="category-attribute-picker"
          label={<span className="sr-only">{t("admin.attributes.links.add")}</span>}
          required={false}
          layout="inline"
          refusal={null}
          family={ATTRIBUTE_REFUSALS}
        >
          {(control) => (
            <NativeSelect
              {...control}
              data-testid="category-attribute-picker"
              className="w-full"
              value={picker}
              onChange={(event) => setPicker(event.target.value)}
            >
              <option value="">{t("admin.attributes.links.pickNone")}</option>
              {candidates.map((row) => (
                <option key={row.id} value={row.id}>
                  {`${attributeLabel(row.id, row.nameEn)} (${row.attrKey})`}
                </option>
              ))}
            </NativeSelect>
          )}
        </Field>
        <Button
          type="button"
          size="touch"
          className="w-full sm:w-auto"
          data-testid="category-attribute-add"
          disabled={picker === "" || link.isPending}
          onClick={() =>
            run(async () => {
              await link.mutateAsync({
                categoryId,
                attributeId: picker,
                isRequired: false,
                isFilterable: false,
                displayOrder: rows.length,
              });
              setPicker("");
            })
          }
        >
          {t("admin.attributes.links.add")}
        </Button>
      </div>

      <AttributeDialogAlert message={message} />
      {/* UX-2 PART 5 — there is nothing left to submit, so the footer says
          Done and states the law it obeys: every change is already written. */}
    </CategoryModal>
  );
}
