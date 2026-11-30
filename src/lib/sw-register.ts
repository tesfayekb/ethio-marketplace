import { APP_VERSION } from "@/lib/app-version";
import { isE2E } from "@/lib/env-flags";
import { listenForInstallOffer } from "@/lib/install-offer";

/**
 * REQ-039 (Lovable L7) — THE SERVICE WORKER'S ONE REGISTRAR, fetched after the first paint
 * (src/routes/__root.tsx, through loadOnce). Registers `/sw.js?v=<the build's version>` (its caches
 * are named by it, public/sw.js) and starts the install offer's listeners
 * (src/lib/install-offer.ts). Refused — and any registration of /sw.js removed — in development,
 * inside a frame (the editor's preview), with `?sw=off` and in the E2E build (`isE2E`: a worker's
 * fetches never reach Playwright's route stubs, INC-1415); a build with no version registers
 * nothing. A failed registration rejects: the caller reports it (src/lib/on-demand-failure.ts).
 */
export const WORKER_PATH = "/sw.js";

export type WorkerOutcome = "registered" | "refused";

type WorkerScript = { readonly scriptURL: string } | null;
type WorkerRegistration = {
  readonly active: WorkerScript;
  readonly waiting?: WorkerScript;
  readonly installing?: WorkerScript;
  unregister(): Promise<boolean>;
};

/** The fields of the page's window the registrar reads, and no more. */
export type AppWindow = {
  readonly self: unknown;
  readonly top: unknown;
  readonly location: { readonly search: string };
  readonly navigator: {
    readonly serviceWorker?: {
      register(url: string, options: { scope: string }): Promise<unknown>;
      getRegistrations(): Promise<readonly WorkerRegistration[]>;
    };
  };
  addEventListener(type: string, listener: (event: Event) => void): void;
};

function refusedHere(win: AppWindow, production: boolean): boolean {
  if (!production) return true;
  if (win.self !== win.top) return true;
  return new URLSearchParams(win.location.search).get("sw") === "off";
}

async function removeOurWorkers(
  container: NonNullable<AppWindow["navigator"]["serviceWorker"]>,
): Promise<void> {
  const registrations = await container.getRegistrations();
  await Promise.all(
    registrations
      .filter((registration) => {
        const script = registration.active ?? registration.waiting ?? registration.installing;
        return (
          script !== null &&
          script !== undefined &&
          new URL(script.scriptURL).pathname === WORKER_PATH
        );
      })
      .map((registration) => registration.unregister()),
  );
}

export async function startAppWorker(
  win: AppWindow,
  production: boolean = import.meta.env.PROD && !isE2E,
  version: string | null = APP_VERSION,
): Promise<WorkerOutcome> {
  listenForInstallOffer(win);
  const container = win.navigator.serviceWorker;
  if (container === undefined) return "refused";
  if (refusedHere(win, production) || version === null) {
    await removeOurWorkers(container);
    return "refused";
  }
  await container.register(`${WORKER_PATH}?v=${encodeURIComponent(version)}`, {
    scope: "/",
  });
  return "registered";
}
