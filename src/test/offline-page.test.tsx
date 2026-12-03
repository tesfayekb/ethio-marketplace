import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";

const words = vi.hoisted(() => ({ lang: "en" as "en" | "am" }));
const refresh = vi.hoisted(() => vi.fn());
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: Record<string, unknown>) => ({ options }),
}));
vi.mock("@/lib/on-demand-failure", () => ({ refreshPage: refresh }));
vi.mock("@/i18n", async (original) => {
  const { en: EN } = await import("@/i18n/locales/en");
  const { am: AM } = await import("@/i18n/locales/am");
  const { ownValue: own } = await import("@/lib/own-key");
  return {
    ...(await original<typeof import("@/i18n")>()),
    useI18n: () => ({ ...i18nStandIn((key: string) => own(words.lang === "am" ? AM : EN, key)) }),
  };
});

async function page() {
  const { Route } = await import("@/routes/offline");
  const { component, head } = Route.options;
  if (component === undefined || head === undefined) throw new Error("offline route options");
  // The page's head reads nothing of its context, so none is built here.
  return { component, head: async () => await head(undefined as never) };
}

describe("REQ-039 the offline page", () => {
  it("OFP-1 says it is offline, in both languages, and Try again reads the page afresh uf:S19.1", async () => {
    const { component: Offline } = await page();
    const { unmount } = render(<Offline />);
    expect(screen.getByRole("heading", { name: en["offline.title"] })).toBeInTheDocument();
    expect(screen.getByText(en["offline.body"])).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: en["common.tryAgain"] }));
    expect(refresh).toHaveBeenCalledTimes(1);
    unmount();
    words.lang = "am";
    render(<Offline />);
    expect(screen.getByRole("heading", { name: am["offline.title"] })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: am["common.tryAgain"] })).toBeInTheDocument();
  });
  it("OFP-2 the offline page is never indexed", async () => {
    const { head } = await page();
    expect((await head()).meta).toContainEqual({ name: "robots", content: "noindex" });
  });
});
