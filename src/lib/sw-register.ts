import { APP_VERSION } from "@/lib/app-version";
import { listenForInstallOffer } from "@/lib/install-offer";

/**
 * REQ-039 (Lovable L7) — THE SERVICE WORKER'S ONE REGISTRAR, fetched after the first paint
 * (src/routes/__root.tsx, through loadOnce). Registers `/sw.js?v=<the build's version>` (its caches
 * are named by it, public/sw.js) and starts the install offer's listeners
 * (src/lib/install-offer.ts). Refused — and any registration of /sw.js removed — in development,
 * inside a frame (the editor's preview) and with `?sw=off`; a build with no version registers
 * nothing. A failed registration rejects: the caller reports it (src/lib/on-demand-failure.ts).
 */
export const WORKER_PATH = "/sw.js";

export type WorkerOutcome = "registered" | "refused";

function refusedHere(win: Window, production: boolean): boolean {
  if (!production) return true;
  if (win.self !== win.top) return true;
  return new URLSearchParams(win.location.search).get("sw") === "off";
}

async function removeOurWorkers(win: Window): Promise<void> {
  const registrations = await win.navigator.serviceWorker.getRegistrations();
  await Promise.all(
    registrations
      .filter((registration) => {
        const script = registration.active ?? registration.waiting ?? registration.installing;
        return script !== null && new URL(script.scriptURL).pathname === WORKER_PATH;
      })
      .map((registration) => registration.unregister()),
  );
}

export async function startAppWorker(
  win: Window,
  production: boolean = import.meta.env.PROD,
  version: string | null = APP_VERSION,
): Promise<WorkerOutcome> {
  listenForInstallOffer(win);
  if (!("serviceWorker" in win.navigator)) return "refused";
  if (refusedHere(win, production) || version === null) {
    await removeOurWorkers(win);
    return "refused";
  }
  await win.navigator.serviceWorker.register(`${WORKER_PATH}?v=${encodeURIComponent(version)}`, {
    scope: "/",
  });
  return "registered";
}
