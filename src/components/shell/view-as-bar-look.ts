/**
 * INC-1809 — the bar is a red ground, and the notices drawn on it (FailureNotice, LoadFailedHere,
 * ActionMessage) have the page's colours: dark words on red, and a white button with white words.
 * The ground gives them its own: every alert on the bar is in the bar's colour, and a button or a
 * link in one keeps the page's words on its own light face. No caller passes a colour.
 */
const ON_THE_BAR =
  "[&_[role=alert]]:text-destructive-foreground [&_[role=alert]_:is(div,p)]:text-destructive-foreground [&_[role=alert]_:is(a,button)]:text-foreground";

/**
 * INC-1145 — the view-as bar's one look. The shell's notice and the admin
 * banner both draw their outer bar from this class list, never their own copy.
 */
export const VIEW_AS_BAR_CLASS = `fixed inset-x-0 top-0 z-[60] flex min-w-0 flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-destructive px-3 py-2 text-destructive-foreground ${ON_THE_BAR}`;
