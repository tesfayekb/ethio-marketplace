import { useI18n } from "@/i18n";

import type { ReviewTarget } from "./decision-review";

/** A checked row's line: "Checked: right" or "Checked: wrong", with the note; or "Not checked yet". */
export function CheckedLine({
  reviewed,
  agree,
  note,
  target,
}: {
  reviewed: boolean;
  agree: boolean | null;
  note: string | null;
  target: ReviewTarget;
}) {
  const { t } = useI18n();
  if (!reviewed)
    return (
      <div className="min-w-0 space-y-1">
        <p>{t("admin.inbox.decisions.notChecked")}</p>
        {target.undo === null ? (
          <p
            data-testid={`inbox-decision-no-undo-${target.item}`}
            className="min-w-0 break-words text-xs text-muted-foreground"
          >
            {t("admin.inbox.decisions.undo.freeze")}
          </p>
        ) : null}
      </div>
    );
  return (
    <div className="min-w-0 space-y-1" data-testid={`inbox-decision-checked-${target.item}`}>
      <p className="font-medium">
        {t(
          agree === false
            ? "admin.inbox.decisions.checkedWrong"
            : "admin.inbox.decisions.checkedRight",
        )}
      </p>
      {note === null ? null : <p className="min-w-0 break-words text-xs">{note}</p>}
    </div>
  );
}
