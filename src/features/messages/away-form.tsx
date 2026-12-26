import { useNavigate } from "@tanstack/react-router";
import { CalendarOff } from "lucide-react";
import { useId, useState } from "react";

import { Field } from "@/components/forms/field";
import { DateField } from "@/components/shell/date-field";
import { isoDay, nextDayStart } from "@/components/shell/date-day";
import { LIST_CHOICE_ON, LIST_ROW, LIST_ROW_WRAP } from "@/components/shell/menu-row";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { PanelBody, PanelFooter, PanelHeader } from "@/components/ui/dialog-parts-facade";
import { Textarea } from "@/components/ui/textarea";
import { certifyRefusal } from "@/features/legal/certify-refusal";
import { useI18n } from "@/i18n";
import { formatDate, formatNumber } from "@/lib/format";
import { hasForeignLink } from "@/lib/links";
import { MESSAGE_TEXT_MAX, messageLength } from "@/lib/message-limits";
import { refusalCode } from "@/lib/refusal";
import { cn } from "@/lib/utils";

import { ActionFailure } from "./action-failure";
import { setAway, type Away, type AwaySet } from "./messages-service";
import { AWAY_MAX_DAYS, AWAY_REFUSALS } from "./safety-refusals";

/** A day `days` after today, in the person's own calendar. */
function dayAhead(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return isoDay(date);
}

/** The end of a chosen day in the person's own time zone, as the instant the door takes. */
function endOfDay(day: string): string | null {
  const next = nextDayStart(day);
  return next === null ? null : new Date(next.getTime() - 1).toISOString();
}

/**
 * LX1 part 2 (DEC-713) — AWAY MODE'S FORM, one form in the Field kit, in a sheet on a phone and a
 * dialog from 768 px, so nothing on the page moves when it arrives (HB-1): "Back on" (the shared
 * date control, from tomorrow to the last day whose end is within the site's limit), a choice of
 * two (hide my ads, chosen, or keep them visible) with the line that the ads' days keep running,
 * and the answer buyers get. Turning Away on fills the answer with the default sentence, whose date
 * follows the day chosen until the person edits the text; Change opens what is set. The day and the
 * text are each refused under their own field; an owed acceptance goes to its screen; every other
 * failure draws the family's line with Try again where that can work.
 */
export function AwayForm({
  current,
  onDone,
  onCancel,
}: {
  /** What is set now, when Away is on (Change); null when it is being turned on. */
  current: Away | null;
  onDone: (set: AwaySet) => void;
  onCancel: () => void;
}) {
  const { t, tv, language } = useI18n();
  const navigate = useNavigate();
  const id = useId();
  const first = dayAhead(1);
  const last = dayAhead(AWAY_MAX_DAYS - 1);
  const [day, setDay] = useState(() =>
    current?.until == null ? "" : isoDay(new Date(current.until)),
  );
  const [hide, setHide] = useState(current === null ? true : current.hide);
  const [words, setWords] = useState(current?.text ?? "");
  // Change opens the text that is set: it is the person's own, never rewritten by the day.
  const [edited, setEdited] = useState(current !== null);
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<unknown>(undefined);

  const sentence = (chosen: string) => {
    const end = endOfDay(chosen);
    return end === null ? "" : tv("away.default", { date: formatDate("day", end, language) });
  };
  const pickDay = (next: string) => {
    setDay(next);
    if (!edited) setWords(sentence(next));
  };
  const until = day === "" || day < first || day > last ? null : endOfDay(day);
  const badDay = until === null;
  const linked = hasForeignLink(words);
  const badText = words.trim() === "" || messageLength(words) > MESSAGE_TEXT_MAX;
  // The door's one bad value, once the form's own checks pass, is the day.
  const doorBadDay = failure !== undefined && refusalCode(failure) === "badValue";
  const lastShown = formatDate("day", endOfDay(last) ?? "", language);

  const save = async () => {
    setChecked(true);
    if (saving || until === null || badText || linked) return;
    setSaving(true);
    setFailure(undefined);
    try {
      onDone(await setAway(until, words.trim(), hide));
    } catch (error) {
      // An owed acceptance is mended on its own screen, which brings the person back here.
      if (!certifyRefusal(refusalCode(error) ?? "", navigate)) setFailure(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open
      onOpenChange={(next) => {
        if (!next && !saving) onCancel();
      }}
    >
      <DialogContent bands phone="sheet" data-testid="away-dialog">
        <PanelHeader icon={<CalendarOff />}>
          <DialogTitle>{t("away.title")}</DialogTitle>
          <DialogDescription>{t("away.off")}</DialogDescription>
        </PanelHeader>
        <PanelBody>
          <form
            id={`${id}-form`}
            data-testid="away-form"
            noValidate
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              void save();
            }}
          >
            <Field
              id={`${id}-day`}
              field="until"
              label={t("away.backOn")}
              required={true}
              // INC-1744 — a day out of range is the box's own refusal.
              refusal={
                (checked && badDay) || doorBadDay ? { field: "until", reason: "badValue" } : null
              }
              family={{ words: { badValue: "away.refused.badDate" } }}
              refusalValues={{ date: lastShown }}
              refusalTestId="away-day-refused"
            >
              {(field) => (
                <DateField
                  id={field.id}
                  testid="away-day"
                  value={day}
                  onChange={pickDay}
                  min={first}
                  max={last}
                  clearable={false}
                />
              )}
            </Field>
            <div className="space-y-2">
              <div
                role="radiogroup"
                aria-label={t("away.choice")}
                data-testid="away-choice"
                className="grid gap-1"
              >
                {(
                  [
                    { value: true, label: "away.hide", testid: "away-choice-hide" },
                    { value: false, label: "away.keep", testid: "away-choice-keep" },
                  ] as const
                ).map((choice) => (
                  <div
                    key={choice.testid}
                    className={cn(LIST_ROW, LIST_ROW_WRAP, LIST_CHOICE_ON, "cursor-pointer")}
                  >
                    <Field
                      id={`${id}-${choice.testid}`}
                      field="hide"
                      label={<span className="min-w-0 break-words">{t(choice.label)}</span>}
                      required={true}
                      marked={false}
                      refusal={null}
                      layout="choice"
                    >
                      {(field) => (
                        <input
                          type="radio"
                          {...field}
                          name={`${id}-hide`}
                          className="mt-0.5 size-5 accent-primary"
                          data-testid={choice.testid}
                          checked={hide === choice.value}
                          disabled={saving}
                          onChange={() => setHide(choice.value)}
                        />
                      )}
                    </Field>
                  </div>
                ))}
              </div>
              <p data-testid="away-days-run" className="text-sm text-muted-foreground">
                {t("away.daysRun")}
              </p>
            </div>
            <Field
              id={`${id}-words`}
              field="text"
              label={t("away.answer")}
              required={true}
              refusal={
                (checked || words !== "") && badText
                  ? { field: "text", reason: "badValue" }
                  : linked
                    ? { field: "text", reason: "linkNotAllowed" }
                    : null
              }
              family={{
                words: {
                  badValue: "away.refused.badText",
                  linkNotAllowed: "messages.refused.linkNotAllowed",
                },
              }}
              refusalValues={{ max: formatNumber(MESSAGE_TEXT_MAX, language) }}
              refusalTestId="away-text-refused"
            >
              {(field) => (
                <Textarea
                  {...field}
                  data-testid="away-words"
                  rows={3}
                  value={words}
                  disabled={saving}
                  onChange={(event) => {
                    setEdited(true);
                    setWords(event.target.value);
                  }}
                />
              )}
            </Field>
            {failure === undefined || doorBadDay ? null : (
              <ActionFailure
                failure={failure}
                family={AWAY_REFUSALS}
                testid="away-failed"
                onRetry={() => void save()}
              />
            )}
          </form>
        </PanelBody>
        <PanelFooter>
          <Button
            type="button"
            variant="outline"
            size="touch"
            data-testid="away-cancel"
            disabled={saving}
            onClick={onCancel}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            form={`${id}-form`}
            size="touch"
            data-testid="away-save"
            disabled={saving}
          >
            {t(current === null ? "away.turnOn" : "away.save")}
          </Button>
        </PanelFooter>
      </DialogContent>
    </Dialog>
  );
}

export default AwayForm;
