import { drawCatalog, type useI18n } from "@/i18n";
import { entityName } from "@/i18n/entity";
import { ownValue } from "@/lib/own-key";

import {
  attributeDisplayValue,
  choiceHeldKnown,
  rangeDisplayValue,
  settledRanges,
} from "./attribute-display";
import type { AttrOption } from "./attribute-options";
import type { CatalogScope } from "./catalog-scope";
import type { AttrDef } from "./posting-service";

/** The part of an ad's view its answers are read from. */
export interface AnsweredView {
  definitions: readonly AttrDef[];
  attributes: Record<string, unknown>;
  attributeOptions: Record<string, AttrOption[]>;
}

export interface AdFacts {
  /** The questions this ad answers, in the category's own order. */
  facts: AttrDef[];
  label: (definition: AttrDef) => string;
  value: (definition: AttrDef) => string;
}

/**
 * AN AD'S ANSWERS AS WORDS, for every place that lists them: the ad's own page and the comparison
 * (Stage 5, lane L5K). A choice whose option has no words left is no answer (INC-587); a number the
 * chosen model settles is its range (INC-374).
 */
export function adFacts(
  view: AnsweredView,
  { t, language, entities }: Pick<ReturnType<typeof useI18n>, "t" | "language" | "entities">,
  scope: CatalogScope,
): AdFacts {
  const optionsOf = (definition: AttrDef) => view.attributeOptions[definition.attrKey] ?? [];
  const ranges = settledRanges(view.definitions, view.attributes, optionsOf);
  return {
    facts: view.definitions.filter((definition) => {
      const value = view.attributes[definition.attrKey];
      return (
        (value !== undefined &&
          value !== null &&
          value !== "" &&
          choiceHeldKnown(definition, value, optionsOf(definition))) ||
        definition.attrKey in ranges
      );
    }),
    label: (definition) =>
      drawCatalog(
        entityName(
          "attribute",
          {
            id: definition.attributeId,
            nameEn: definition.nameEn,
            nameAm: definition.nameAm,
          },
          entities,
        ),
        scope,
      ),
    value: (definition) => {
      const range = ownValue(ranges, definition.attrKey);
      return range !== undefined
        ? rangeDisplayValue(definition, range, language, scope)
        : attributeDisplayValue(
            definition,
            view.attributes[definition.attrKey],
            optionsOf(definition),
            language,
            t("post.review.yes"),
            t("post.review.no"),
            t("post.specs.yearEcSuffix"),
            scope,
            entities,
          );
    },
  };
}
