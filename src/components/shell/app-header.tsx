import { Button } from "@/components/ui/button";
import { CutText } from "@/components/ui/cut-text";
import { PRESSED } from "@/components/shell/menu-row";
import { BAR_GAP, BAR_HEADER_INSET } from "@/components/shell/bar-spacing";
import { Link, useNavigate } from "@tanstack/react-router";
import { LogOut, Menu, Search, Settings as SettingsIcon, User, X } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type FormEvent,
  type Ref,
} from "react";

import { Logo } from "@/components/brand/logo";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { useShownPathname, useShownSearch } from "@/components/shell/use-shown-pathname";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";
import { loadOnce } from "@/lib/load-once";
import { reportOnDemandFailure } from "@/lib/on-demand-failure";
import { feedRouteOf } from "@/features/categories/category-tree";
import { cutWords, routerValue, SEARCH_WORDS_MAX, wordsOf } from "@/lib/own-key";
import { CONTROL_LOOK, OPEN_CONTROL, SEARCH_FIELD } from "@/components/shell/menu-row";
import { useShell } from "@/components/shell-context";
import { useAdminNav } from "@/components/shell/admin-nav-layer";
import { SignInLink } from "@/components/shell/sign-in-link";
import { UnseenNoticesRead } from "@/features/notices/use-unseen-notices";

/** Sage §1 (turn SAGE-S1) — the top bar's controls take the one control look (menu-row.ts,
 *  shared with the dialog's close button since turn S6-1). */
const ICON_BUTTON = `inline-flex w-11 md:pointer-fine:w-9 shrink-0 items-center justify-center ${CONTROL_LOOK}`;
/** L5B3 — the matches under the box are fetched at the first typed character, once per visit. */
const MATCHES = loadOnce(() => import("@/components/shell/search-matches"));

const SEARCH_ICON =
  "pointer-events-none absolute start-3.5 top-1/2 size-4.5 -translate-y-1/2 text-leaf-ink";

/**
 * L5B (DEC-852) — THE SEARCH BOX'S ONE RULE, for the bar's field and the phone's row alike. The words
 * of a search are one part more of a list's address (`q`), so a search opens a list of ads and no page
 * of its own: from a category's list it stays in that category, from anywhere else it asks every ad.
 * A new search starts a new find (its filters were chosen for other words) and keeps the place, which
 * is not the address's. The box holds the words of the list on the screen; an empty box asks nothing.
 * Before the page's code has arrived the browser sends the form itself, to the list of every ad.
 */
function useWordsBox(onPicked?: () => void) {
  const navigate = useNavigate();
  const list = feedRouteOf(useShownPathname());
  const slug = list?.slug ?? null;
  const shown = useShownSearch(wordsOf);
  const held = list === null ? "" : shown;
  const [words, setWords] = useState(held);
  useEffect(() => setWords(held), [held]);
  /** L5B3 — the matches are open from the first typed character until a row, Enter, Escape or leaving. */
  const [matching, setMatching] = useState(false);
  const [part, setPart] = useState(() => MATCHES.ready());
  const type = (next: string) => {
    setWords(next);
    setMatching(true);
    if (part !== null) return;
    // The box itself still asks by Enter and by its button; the shell's notice says the rest.
    MATCHES.load().then(
      (loaded) => setPart(() => loaded),
      (error: unknown) => reportOnDemandFailure("the search matches", error),
    );
  };
  const leave = (event: FocusEvent<HTMLFormElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setMatching(false);
  };
  /**
   * L5B4 (DEC-870) — the box's ×: the words go, and with them the search on the screen (its filters
   * and its order were chosen for those words). The category stays, and so does the place.
   */
  const clear = () => {
    setWords("");
    setMatching(false);
    if (held === "") return;
    void (slug === null
      ? navigate({ to: "/", search: {} })
      : navigate({ to: "/c/$slug", params: { slug }, search: {} }));
  };
  const matches =
    matching && part !== null ? (
      <part.SearchMatches
        typed={words}
        onPick={() => {
          setMatching(false);
          // The box holds the words of the list on the screen: a picked page answers for its own.
          setWords(held);
          // A press on a row leaves the focus in the box (search-matches.tsx): let it go now.
          if (document.activeElement instanceof HTMLInputElement) document.activeElement.blur();
          onPicked?.();
        }}
      />
    ) : null;
  /** Asks the box's words; false when there are none. */
  const ask = (event: FormEvent<HTMLFormElement>): boolean => {
    event.preventDefault();
    const asked = cutWords(words);
    if (asked === "") return false;
    setMatching(false);
    const search = { q: routerValue(asked) };
    void (slug === null
      ? navigate({ to: "/", search })
      : navigate({ to: "/c/$slug", params: { slug }, search }));
    return true;
  };
  return { words, setWords: type, ask, clear, matches, leave, close: () => setMatching(false) };
}

/** The field itself: its icon, its name to a screen reader, and the words' own bound. */
function WordsField({
  words,
  onWords,
  testid,
  className,
  onEscape,
  ref,
}: {
  words: string;
  onWords: (words: string) => void;
  testid: string;
  className: string;
  onEscape?: () => void;
  ref?: Ref<HTMLInputElement>;
}) {
  const { t } = useI18n();
  return (
    <>
      <span className="sr-only">{t("shell.searchLabel")}</span>
      <Search aria-hidden="true" strokeWidth={2.25} className={SEARCH_ICON} />
      <input
        ref={ref}
        type="search"
        name="q"
        enterKeyHint="search"
        maxLength={SEARCH_WORDS_MAX}
        data-testid={testid}
        placeholder={t("shell.searchPlaceholder")}
        value={words}
        onChange={(event) => onWords(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") onEscape?.();
        }}
        className={cn(
          SEARCH_FIELD,
          // The box draws its own ×, which ends the search too.
          "[&::-webkit-search-cancel-button]:hidden",
          className,
        )}
      />
    </>
  );
}

/** L5B4 (DEC-870) — the box's × while it holds words, one for every browser: it ends the search. */
function ClearButton({ onClear, className }: { onClear: () => void; className: string }) {
  const { t } = useI18n();
  return (
    <Button
      bare
      type="button"
      aria-label={t("shell.searchClear")}
      data-testid="search-clear"
      // The focus stays in the box: the next words are typed there.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClear}
      className={cn(
        PRESSED.button,
        "absolute top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:text-foreground md:pointer-fine:h-10 md:pointer-fine:w-9",
        className,
      )}
    >
      <X className="h-4 w-4" aria-hidden="true" />
    </Button>
  );
}

/**
 * L5B3 — the box's own button: it sends the words, as Enter does. It names no type, which in a form is
 * a submit button by HTML's own default: this form stands on every page, and a page's one form is
 * found by the submit button that says so (e2e/helpers/ui.ts, authFields).
 */
function SearchButton({ className }: { className: string }) {
  const { t } = useI18n();
  return (
    <Button
      bare
      aria-label={t("shell.searchButton")}
      data-testid="search-submit"
      className={cn(
        PRESSED.button,
        "absolute top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:text-foreground md:pointer-fine:h-10 md:pointer-fine:w-9",
        className,
      )}
    >
      <Search className="h-4 w-4" aria-hidden="true" strokeWidth={2.25} />
    </Button>
  );
}

/**
 * Search field. On mobile it is NOT squeezed into the bar: the icon opens a
 * FULL-WIDTH first row of the sticky sub-band, so long queries have room.
 * It pushes the breadcrumb and page down and covers nothing. A search closes the row: the
 * list it opens is headed by the words.
 */
export function SearchRow({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const { words, setWords, ask, clear, matches, leave } = useWordsBox(onClose);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <form
      noValidate
      role="search"
      action="/"
      data-testid="search-row"
      className="border-b border-border bg-card px-2 py-2 md:hidden"
      onBlur={leave}
      onSubmit={(event) => {
        if (ask(event)) onClose();
      }}
    >
      <div className="relative">
        <label className="relative block">
          <WordsField
            ref={inputRef}
            words={words}
            onWords={setWords}
            testid="search-input"
            className="pe-20 text-sm"
            onEscape={onClose}
          />
          <SearchButton className="end-11" />
          {/* One × at a time: it empties a box with words, and closes an empty row. */}
          {words !== "" ? (
            <ClearButton onClear={clear} className="end-1" />
          ) : (
            <Button
              bare
              type="button"
              aria-label={t("shell.searchClose")}
              onClick={onClose}
              className={`${PRESSED.button} absolute end-1 top-1/2 inline-flex size-11 md:pointer-fine:h-10 md:pointer-fine:w-9 -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:text-foreground`}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </label>
        {matches}
      </div>
    </form>
  );
}

/** The bar's own field, from md up. */
function SearchInline() {
  const { words, setWords, ask, clear, matches, leave, close } = useWordsBox();
  return (
    <form
      noValidate
      role="search"
      action="/"
      data-testid="search-inline"
      className="relative hidden min-w-0 md:block md:flex-[6] md:max-w-2xl"
      onBlur={leave}
      onSubmit={(event) => void ask(event)}
    >
      <label className="relative block">
        <WordsField
          words={words}
          onWords={setWords}
          testid="search-inline-input"
          className="pe-22 text-[15px]"
          onEscape={close}
        />
        {words === "" ? null : (
          <ClearButton onClear={clear} className="end-12 md:pointer-fine:end-10" />
        )}
        <SearchButton className="end-1" />
      </label>
      {matches}
    </form>
  );
}

/**
 * The top bar — band 1.
 *
 * TWO presentations, one markup, split at `md` (768px):
 *   - BELOW md (phones only): minimized — hamburger · wordmark · search icon ·
 *     language · theme · avatar/sign-in, with search opening the full-width row
 *     below the bar. This is the ONLY size that minimizes.
 *   - md AND UP (tablets, desktops): the rail is persistent and the logo lives
 *     in the corner cell, so the bar carries FULL controls — a real search
 *     FIELD with its placeholder, the language control showing the language
 *     NAME, and a labelled account/sign-in control. No bare icons to decode.
 *
 * Height: the bar fills grid row 1 (3.5rem) from md up (`md:h-full`), so its top
 * and bottom edges are the logo cell's by construction. On phones there is no
 * grid row to fill and the bar is its own compact 3.25rem.
 */
export function AppHeader() {
  const { t } = useI18n();
  const {
    auth,
    authLoading,
    user,
    requestSignOut,
    navOpen,
    setNavOpen,
    signingOut,
    searchOpen,
    setSearchOpen,
  } = useShell();
  const adminNav = useAdminNav();
  // LS3B (INC-1659) — the menu button carries no mark of unseen notices: below 768 the bottom
  // bar's item is the one place a panel says it (DOT-1).
  const marksId = useId();

  return (
    <div className="w-full min-w-0 md:h-full">
      <header
        className={cn(
          "flex h-13 w-full min-w-0 items-center gap-1 bg-card pe-2 md:h-full",
          BAR_GAP,
          BAR_HEADER_INSET,
        )}
      >
        {/* One ☰: below 768 it opens the phone menu; from 768 the corner folds the rail. */}
        <Button
          bare
          type="button"
          aria-label={t(navOpen ? "shell.closeMenu" : "shell.openMenu")}
          aria-expanded={navOpen}
          aria-controls="rail-menu"
          aria-describedby={adminNav === null ? undefined : marksId}
          className={`${PRESSED.button} relative inline-flex h-11 w-12 shrink-0 items-center justify-center text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden`}
          onClick={() => setNavOpen(!navOpen)}
        >
          <Menu className="h-6 w-6" aria-hidden="true" />
          {adminNav === null ? null : <adminNav.MenuMarks id={marksId} />}
        </Button>
        {/* The wordmark — never icon-only in the bar; the icon-only variant is
            reserved for the collapsed rail. md+ shows it in the corner cell. */}
        <Link
          to="/"
          aria-label={t("app.name")}
          className="ms-1 inline-flex min-h-11 shrink-0 items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
        >
          <Logo variant="wordmark" />
        </Link>

        {/* Folded from 768: the full logo moves from the corner into the bar. */}
        <Link
          to="/"
          aria-label={t("app.name")}
          data-testid="topbar-wordmark"
          className="hidden min-h-11 shrink-0 items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rail-icons:inline-flex"
        >
          <Logo variant="full" />
        </Link>

        <div
          aria-hidden="true"
          data-testid="search-spacer"
          className="hidden min-w-0 md:block md:flex-1"
        />

        {/* Bundle 21 turn 9 (the operator, 2026-10-18): the field takes three
            quarters of the band's free space (6 : 1 : 1 with the spacers), up to
            42rem; the controls are a non-shrinking sibling, so it can never grow
            into them (INC-049). */}
        <SearchInline />

        <div
          aria-hidden="true"
          data-testid="search-spacer"
          className="hidden min-w-0 md:block md:flex-1"
        />
        {/* Equal spacers centre search between the logo and flush-right controls. */}
        <div
          data-testid="topbar-controls"
          className={cn(
            "flex min-w-0 flex-1 items-center justify-end gap-0.5 md:flex-none md:shrink-0",
            BAR_GAP,
          )}
        >
          {/* Phones only: the icon that opens the full-width row below. */}
          <Button
            bare
            type="button"
            aria-label={t("shell.searchLabel")}
            aria-expanded={searchOpen}
            data-testid="search-toggle"
            className={cn(ICON_BUTTON, "md:hidden")}
            onClick={() => setSearchOpen(!searchOpen)}
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </Button>
          <LanguageSwitcher className={CONTROL_LOOK} />
          <ThemeToggle className={ICON_BUTTON} />
          {/*
            INC-667 — WHILE THE SESSION IS READ, NOTHING: never the signed-out
            "Sign in" flashing for a session the tab holds (the bottom bar's rule,
            bottom-bar.tsx). The INC-661 status read keeps `user` empty until the
            account's status is known, and in that window this slot used to show
            the sign-in link — a signed-in user saw it on every load, and the E2E
            user switch read it as "signed out", skipped the sign-out and sent the
            next sign-in to /auth with a session, which sends it home.
          */}
          <UnseenNoticesRead />
          {auth.isAuthenticated && !signingOut ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  bare
                  type="button"
                  aria-label={t("shell.accountMenu")}
                  data-testid="account-menu"
                  className={cn(
                    "inline-flex min-w-0 shrink-0 items-center gap-2 px-1.5 text-sm",
                    CONTROL_LOOK,
                    OPEN_CONTROL,
                  )}
                >
                  <Avatar className="h-7 w-7">
                    <AvatarFallback>
                      <User className="h-4 w-4" aria-hidden="true" />
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-[10rem] md:inline">
                    <CutText text={user?.displayName ?? t("shell.accountMenu")} />
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel data-testid="account-menu-identity">
                  {user?.displayName ?? t("auth.signedInAs")}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/account" data-testid="account-menu-profile">
                    <DropdownMenuIcon>
                      <User />
                    </DropdownMenuIcon>
                    <span>{t("nav.profile")}</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/settings" data-testid="account-menu-settings">
                    <DropdownMenuIcon>
                      <SettingsIcon />
                    </DropdownMenuIcon>
                    <span>{t("settings.navLabel")}</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  data-testid="account-menu-sign-out"
                  onSelect={() => requestSignOut()}
                >
                  <DropdownMenuIcon>
                    <LogOut />
                  </DropdownMenuIcon>
                  <span>{t("auth.signOut")}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : authLoading ? null : (
            <SignInLink
              // D11 — Sign in brings the person back to the page they were on.
              data-testid="header-sign-in"
              className="hidden min-h-11 shrink-0 items-center rounded-md bg-primary px-2 md:inline-flex text-sm font-semibold text-primary-foreground shadow-button hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:px-4"
            >
              {t("auth.signIn")}
            </SignInLink>
          )}
        </div>
      </header>
    </div>
  );
}

export default AppHeader;
