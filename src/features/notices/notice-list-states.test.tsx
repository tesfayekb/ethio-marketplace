import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { formatDate } from "@/lib/format";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";

const language = vi.hoisted(() => ({ value: "en" as "en" | "am" }));

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn(
      (key: string) => ownValue(language.value === "am" ? am : en, key),
      language.value,
    ),
    language: language.value,
    entities: { map: {}, lang: language.value },
  }),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({
    to,
    params,
    children,
    ...rest
  }: {
    to: string;
    params?: Record<string, string>;
    children: ReactNode;
  }) => (
    <a href={to.replace(/\$(\w+)/g, (_, name: string) => params?.[name] ?? "")} {...rest}>
      {children}
    </a>
  ),
}));

import { memberPage } from "./notice-fixture";
import { NoticeList } from "./notice-list";
import { noticeLine } from "./notice-words";

const words = (lang: "en" | "am") => (key: string) =>
  ownValue(lang === "am" ? am : en, key) ?? `missing ${key}`;

describe("NoticeList states (Stage 2, LS2H Part 1)", () => {
  for (const width of [360, 768, 1280])
    for (const lang of ["en", "am"] as const) {
      const at = `at ${width} px in ${lang}`;
      const w = words(lang);
      const setUp = () => {
        language.value = lang;
        Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
      };

      it(`NLS-1 ${at} draws each row's sentence, the ad's title as its link, the date and the unseen mark uf:S21.5`, () => {
        setUp();
        render(<NoticeList items={memberPage.items} next={null} />);
        const rows = screen.getAllByTestId("notice-row");
        expect(rows).toHaveLength(memberPage.items.length);
        memberPage.items.forEach((item, n) => {
          const row = rows[n];
          if (row === undefined) throw new Error(`row ${n} missing`);
          expect(row).toHaveTextContent(w(noticeLine(item).key));
          expect(row).not.toHaveTextContent(item.event);
          expect(row).toHaveTextContent(formatDate("day", item.created_at, lang));
        });
        const links = screen.getAllByRole("link", { name: "Toyota Vitz 2012" });
        // A message's notice leads to its conversation, never to the ad (INC-1746).
        const withAd = memberPage.items.filter((item) => noticeLine(item).link !== undefined);
        expect(withAd.length).toBeGreaterThan(0);
        expect(links).toHaveLength(withAd.length);
        expect(links[0]).toHaveAttribute(
          "href",
          `/my-listings/${memberPage.items[0]?.listing?.id}`,
        );
        const unseen = screen.getAllByTestId("notice-row-unseen");
        expect(unseen).toHaveLength(1);
        expect(unseen[0]).toHaveTextContent(w("notices.unseen"));
      });

      it(`NLS-2 ${at} Show more asks for the page before the door's next id, and hides without one uf:S21.3`, () => {
        setUp();
        const onMore = vi.fn();
        const { rerender } = render(
          <NoticeList items={memberPage.items} next={memberPage.next} onMore={onMore} />,
        );
        fireEvent.click(screen.getByRole("button", { name: w("notices.more") }));
        expect(onMore).toHaveBeenCalledWith(memberPage.next);
        rerender(<NoticeList items={memberPage.items} next={null} onMore={onMore} />);
        expect(screen.queryByRole("button", { name: w("notices.more") })).toBeNull();
      });

      it(`NLS-3 ${at} a row with no ad draws the sentence alone; an unknown event the general line uf:S21.5`, () => {
        setUp();
        const [first] = memberPage.items;
        if (first === undefined) throw new Error("fixture empty");
        render(
          <NoticeList
            next={null}
            items={[
              { ...first, id: "a", listing: null },
              { ...first, id: "b", event: "listing.unknown_event", facts: {} },
            ]}
          />,
        );
        const [alone, unknown] = screen.getAllByTestId("notice-row");
        expect(alone).toHaveTextContent(w(noticeLine(first).key));
        expect(alone?.querySelector("a")).toBeNull();
        expect(unknown).toHaveTextContent(w("notices.general"));
        expect(unknown).not.toHaveTextContent("listing.unknown_event");
      });

      it(`NLS-4 ${at} empty, loading and a failed read with Retry`, () => {
        setUp();
        const onRetry = vi.fn();
        const { rerender } = render(<NoticeList items={[]} next={null} />);
        expect(screen.getByTestId("notice-list-empty")).toHaveTextContent(
          w("account.overview.noNotifications"),
        );
        rerender(<NoticeList items={[]} next={null} loading />);
        expect(screen.getByTestId("notice-list-loading")).toHaveAttribute("aria-busy", "true");
        rerender(
          <NoticeList
            items={[]}
            next={null}
            error={readFailed({ message: "TypeError: Failed to fetch" })}
            onRetry={onRetry}
          />,
        );
        expect(screen.getByTestId("notice-list-failed")).toHaveAttribute("role", "alert");
        fireEvent.click(screen.getByRole("button", { name: w("common.retry") }));
        expect(onRetry).toHaveBeenCalledTimes(1);
      });
    }
});
it("SHP-P1 failed further notices keep their rows and Retry uses the same cursor uf:S21.3 uf:S22.3", () => {
  language.value = "en";
  const more = vi.fn();
  render(
    <NoticeList
      items={memberPage.items}
      next="next"
      onMore={more}
      moreError={readFailed({ message: "Failed to fetch" })}
    />,
  );
  expect(screen.getAllByTestId("notice-row")).toHaveLength(memberPage.items.length);
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  expect(more).toHaveBeenCalledWith("next");
});
