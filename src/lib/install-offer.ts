import { useSyncExternalStore } from "react";

/**
 * REQ-039 (Lovable L7) — WHAT THIS BROWSER OFFERS FOR INSTALLING THE APP, one store per page.
 *  - "offer": the browser fired `beforeinstallprompt`; the event is kept so Install can show it.
 *  - "installed": the app runs from the home screen, or the browser said `appinstalled`.
 *  - "inApp": Telegram's or Facebook's in-app browser, which cannot install: open in Chrome.
 *  - "ios": an iPhone or iPad browser (no prompt there): Share, then Add to Home Screen.
 *  - "none": nothing to offer (the browser has not offered, or the prompt was used).
 * A prompt the person dismissed cannot be shown again (the browser's rule), so the state falls to
 * "none" until the browser offers again. The listeners start after the first paint
 * (src/lib/sw-register.ts) and on the settings page; installing them twice is a no-op.
 */
export type InstallOffer = "offer" | "installed" | "inApp" | "ios" | "none";

interface PromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type Listener = () => void;
const listeners = new Set<Listener>();
let held: PromptEvent | null = null;
let installedNow = false;
let listening = false;

const IN_APP = /\bTelegram\b|FBAN|FBAV|FB_IAB|FBIOS/i;
const IOS = /iPhone|iPad|iPod/i;

export interface InstallFacts {
  userAgent: string;
  standalone: boolean;
  offered: boolean;
  installed: boolean;
}

/** The pure rule: what to show for these facts. */
export function installOfferOf(facts: InstallFacts): InstallOffer {
  if (facts.installed || facts.standalone) return "installed";
  if (facts.offered) return "offer";
  if (IN_APP.test(facts.userAgent)) return "inApp";
  if (IOS.test(facts.userAgent)) return "ios";
  return "none";
}

function standaloneNow(win: Window): boolean {
  const nav = win.navigator as Navigator & { standalone?: boolean };
  return nav.standalone === true || win.matchMedia?.("(display-mode: standalone)").matches === true;
}

function notify(): void {
  for (const listener of listeners) listener();
}

export function listenForInstallOffer(win: {
  addEventListener(type: string, listener: (event: Event) => void): void;
}): void {
  if (listening) return;
  listening = true;
  win.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    held = event as PromptEvent;
    notify();
  });
  win.addEventListener("appinstalled", () => {
    held = null;
    installedNow = true;
    notify();
  });
}

function snapshot(): InstallOffer {
  return installOfferOf({
    userAgent: window.navigator.userAgent,
    standalone: standaloneNow(window),
    offered: held !== null,
    installed: installedNow,
  });
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useInstallOffer(): InstallOffer {
  return useSyncExternalStore(subscribe, snapshot, () => "none");
}

/** Shows the browser's own install prompt; the prompt is spent either way. */
export async function promptInstall(): Promise<void> {
  const event = held;
  if (event === null) return;
  held = null;
  notify();
  await event.prompt();
  const choice = await event.userChoice;
  if (choice.outcome === "accepted") {
    installedNow = true;
    notify();
  }
}

/** Tests only: forget the page's state. */
export function resetInstallOfferForTests(): void {
  held = null;
  installedNow = false;
  listening = false;
  listeners.clear();
}
