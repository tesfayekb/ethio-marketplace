import type { Page } from "@playwright/test";

/**
 * Stage 5 (C5T) — A READ THAT FAILS UNTIL THE TEST SAYS SO. Every request the page sends to `path`
 * is answered 500 while `fault.on` is true, and goes on as it would have once the test sets it to
 * false. A switch, never a count: a reader that asks again by itself is failed too, so what the test
 * sees is what a person sees while the read is down. Registered after the page's other handlers of
 * the same path, it is asked first and hands over to them (`route.fallback`).
 */
export async function failRead(page: Page, path: string): Promise<{ on: boolean }> {
  const fault = { on: true };
  await page.route(
    (url) => url.pathname === path,
    (route) =>
      fault.on
        ? route.fulfill({
            status: 500,
            contentType: "application/json",
            body: JSON.stringify({ error: "internal error" }),
          })
        : route.fallback(),
  );
  return fault;
}
