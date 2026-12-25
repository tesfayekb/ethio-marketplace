import { createRouter } from "@tanstack/react-router";
import { sessionQueryClient } from "@/features/auth/session-query-client";
import { requestNonce } from "@/lib/request-nonce";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  // F1-7d (INC-1218) — an answer that ended the session is never retried, and reaches the shell.
  const queryClient = sessionQueryClient();

  // Cursor bundle C1, fix A — on the server the router carries the request's nonce, which it
  // stamps on every script it draws and the page's policy names (src/server/security-headers.ts).
  // The browser reads its own from the page (the router does), so this is dead code there.
  const nonce = import.meta.env.SSR ? requestNonce() : undefined;

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
    // INC-1749 — an address that names another thing opens that thing afresh: what was typed for
    // one person, ad or version never stands on the next one's page.
    defaultRemountDeps: ({ params }) => params,
    ...(nonce === undefined ? {} : { ssr: { nonce } }),
  });

  // INC-085f + INC-1013 — the E2E hydration contract (data-app-ready) has one home: here.
  // onRendered fires from React's committed effects (so hydration has happened), and the
  // macrotask hop lets the router's own scroll restoration for that render finish first; a
  // scroll made after "ready" is never reset to the top. A crash before hydration leaves it unset.
  if (typeof window !== "undefined") {
    const off = router.subscribe("onRendered", () => {
      off();
      window.setTimeout(() => {
        document.documentElement.dataset["appReady"] = "1";
      }, 0);
    });
  }

  return router;
};
