/**
 * INC-1809 — the bar is a red ground, and the notices drawn on it (FailureNotice, LoadFailedHere,
 * ActionMessage) have the page's colours: dark words on red, and a white button with white words.
 * The ground gives them its own: every alert on the bar is in the bar's colour, and a button or a
 * link in one keeps the page's words on its own light face. No caller passes a colour.
 */
const ON_THE_BAR =
  "[&_[role=alert]]:text-destructive-foreground [&_[role=alert]_:is(div,p)]:text-destructive-foreground [&_[role=alert]_:is(a,button)]:text-foreground";

/**
 * INC-1145 — the view-as bar's one look, drawn by the one bar (view-as-bar.tsx).
 * INC-1811 — and its one place: the foot of the screen, on the phone's own bar (`--nav-bar`). It
 * stood over the page's top band, its logo and search, and over a phone page's first lines. Its
 * layer is the page's bars': a dialog's own buttons are never under it.
 */
export const VIEW_AS_BAR_CLASS = `fixed inset-x-0 bottom-[var(--nav-bar)] z-30 flex min-w-0 flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-destructive px-3 pt-2 pb-[calc(0.5rem+var(--bar-rise))] text-destructive-foreground ${ON_THE_BAR}`;
