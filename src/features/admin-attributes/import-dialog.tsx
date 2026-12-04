import { useQueryClient } from "@tanstack/react-query";

import { refreshAfterWrite } from "@/lib/refresh-after-write";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { ImportDialog } from "@/features/admin/import-dialog";

import { ATTRIBUTE_REFUSALS } from "./attribute-refusals";
import { ADMIN_ATTRIBUTES_KEY } from "./use-attributes";

/**
 * IE-2 — THE ATTRIBUTES IMPORT DIALOG.
 *
 * CAT-IE generalised the surface into `@/features/admin/import-dialog`; this
 * file is the attributes PRESET: the route, the two files, the key namespace
 * and the refusal vocabulary. Every testid, key and behaviour is unchanged.
 */

const PATH = "/api/admin/attributes/import";

/** The refusal vocabulary the server speaks; the UI renders it as a key (D1). */
const REASON_KEYS = new Set([
  "missingKey",
  "duplicateKey",
  "badAction",
  "unknownType",
  "malformedOptions",
  "badParent",
  // DEC-045b — the dependency column's refusals.
  "unknownParent",
  "dependsNotSelect",
  "dependsSelf",
  "dependsCycle",

  "blastRadius",
  // Bundle 5 B8 (M8b B3) — a removed or retired option value still in use.
  "optionInUse",
  "unknownCategory",
  "unknownAttribute",
  "outOfScope",
  "inheritedRow",
  "badCardRank",
  "badFactRank",
  // M-ORDER / R3b-3b — the links file's own order cell.
  "badDisplayOrder",
  "formula",
  // UX-2 PART 6 / IE-8 — a new key that is really a renamed identity.
  "keyRename",

  /**
   * DEC-050 L2b — the v2 vocabulary. Top-level ids first, then the DETAILED
   * ones (`<id>.<detail>`), which the shared shell resolves when the door
   * names a detail it knows. Anything unlisted falls back to the id's own
   * sentence, which still names the row.
   */
  "hasDependents",
  "badOption",
  "badCell",
  "boundsTargetNotNumber",
  "boundsTargetNotColinked",
  "rankInherited",
  // Bundle 5 B8 (M8b B2) — two direct links hold one card position.
  "rankClash",
  "factRankClash",
  // The gate's own shape verdicts.
  "required",
  "tooLong",
  "badSlug",
  "badBoolean",
  "badNumber",
  "badDate",
  "badValue",
  "tooManyOptions",
  "optionValueTooLong",
  "optionLabelTooLong",
  // INC-582 — an option named Other carries the value `other`.
  "optionOtherValue",
  "duplicateIdentity",
  "badHeader",
  "wrongFile",
  "unknownColumn",
  "duplicateColumn",
  "nulByte",
  "emptyFile",
  "tooManyRows",
  "badBound",
  "badPreset",
  "optionKey",
  "optionShape",
  // badCell details (`attr_cell_check`).
  "badCell.onlyNumber",
  "badCell.onlyText",
  "badCell.badLength",
  "badCell.badBound",
  "badCell.minAboveMax",
  "badCell.outOfRange",
  "badCell.yearForcesZero",
  "badCell.unknown",
  "badCell.notAllowed",
  "badCell.notANumber",
  "badCell.tooLong",
  // badOption details (`attr_option_shape`).
  "badOption.unknownOptionKey",
  "badOption.activeNotBoolean",
  "badOption.aliasesNotArray",
  "badOption.aliasesCount",
  "badOption.aliasNotString",
  "badOption.aliasLength",
  "badOption.aliasControlChar",
  "badOption.aliasDuplicate",
  "badOption.boundsNotObject",
  "badOption.boundsUnknownKey",
  "badOption.boundsBadValue",
  "badOption.boundsMinAboveMax",
  // The gate's option-record verdicts.
  "optionShape.activeNotBoolean",
  "optionShape.boundsNotObject",
  "optionShape.aliasesNotArray",

  /**
   * DEC-057 L2 — option-conditioned allowed values. The gate judges the shape
   * (`optionShape.allowed*`), `attr_option_shape` the record (`badOption
   * .allowed*`) and `attr_allowed_check` the target (the four ids below).
   */
  "optionShape.allowedNotObject",
  "optionShape.allowedValuesNotArray",
  "badOption.allowedNotObject",
  "badOption.allowedValuesNotArray",
  "badOption.allowedTooMany",
  "badOption.allowedEmpty",
  "badOption.allowedDuplicate",
  "allowedTargetNotSelect",
  "allowedTargetNotColinked",
  "allowedTargetCircular",
  "allowedUnknownValue",
]);

const COUNT_FIELDS = ["adds", "changes", "unlinks", "deletes", "unchanged", "refusals"] as const;

export function ImportAttributesDialog({
  scope,
  guard,
  onClose,
}: {
  scope: string | null;
  guard: GuardFn;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();

  return (
    <ImportDialog
      testid="attribute-import-dialog"
      idPrefix="attribute-import"
      path={PATH}
      keyPrefix="admin.attributes.import"
      holdersKey="admin.attributes.import.holders"
      files={[
        {
          field: "definitions",
          id: "attribute-import-definitions",
          labelKey: "admin.attributes.import.definitionsFile",
          /**
           * U6-C1-R3b-3b STEP 3 — A LINKS-ONLY RUN. The route has always refused
           * only when BOTH files are empty, so a links file alone was a legal
           * run the dialog would not let an operator start: Preview stayed shut
           * and the only way to reorder or re-cell links in bulk was to re-upload
           * the definitions file beside them. Both slots are optional now; the
           * shared shell still requires at least ONE file.
           */
          optional: true,
        },
        {
          field: "links",
          id: "attribute-import-links",
          labelKey: "admin.attributes.import.linksFile",
          /**
           * C3-UX-8 — the route refuses only when BOTH files are empty, so a
           * definitions-only run has always been legal; Preview now matches it.
           */
          optional: true,
        },
      ]}
      countFields={COUNT_FIELDS}
      reasonKeys={REASON_KEYS}
      family="attributes"
      refusals={ATTRIBUTE_REFUSALS}
      scope={scope}
      guard={guard}
      onClose={onClose}
      onWritten={async () => {
        await refreshAfterWrite(queryClient, { queryKey: ADMIN_ATTRIBUTES_KEY });
      }}
    />
  );
}

export default ImportAttributesDialog;
