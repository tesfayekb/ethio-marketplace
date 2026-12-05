import type { MessageKey } from "@/i18n";

/** A dial's name and one line of help; an id absent here is drawn unchanged and without invented help. */
export const DIAL_WORDS: Readonly<Record<string, { name: MessageKey; help: MessageKey }>> = {
  "auto_decide.listing": {
    name: "admin.safety.dials.dial.autoDecide.name",
    help: "admin.safety.dials.dial.autoDecide.help",
  },
  "tries.max": {
    name: "admin.safety.dials.dial.triesMax.name",
    help: "admin.safety.dials.dial.triesMax.help",
  },
  "first.pass_mark.new": {
    name: "admin.safety.dials.dial.firstPassMark.name",
    help: "admin.safety.dials.dial.firstPassMark.help",
  },
  "second.pass_mark": {
    name: "admin.safety.dials.dial.secondPassMark.name",
    help: "admin.safety.dials.dial.secondPassMark.help",
  },
  "appeal.window_days": {
    name: "admin.safety.dials.dial.appealWindow.name",
    help: "admin.safety.dials.dial.appealWindow.help",
  },
  "refused_tries.per_day": {
    name: "admin.safety.dials.dial.refusedTries.name",
    help: "admin.safety.dials.dial.refusedTries.help",
  },
};
