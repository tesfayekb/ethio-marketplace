import { fireEvent, render, screen, within } from "@testing-library/react";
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

import { staffPage } from "./notice-fixture";
import { noticeLine } from "./notice-words";
import { StaffNoticeList } from "./staff-notice-list";

const words = (lang: "en" | "am") => (key: string) =>
  ownValue(lang === "am" ? am : en, key) ?? `missing ${key}`;

describe("StaffNoticeList states (Stage 2, LS2H Part 1)", () => {
  for (const width of [360, 768, 1280])
    for (const lang of ["en", "am"] as const) {
      const at = `at ${width} px in ${lang}`;
      const w = words(lang);
      const setUp = () => {
        language.value = lang;
        Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
      };

      it(`SNLS-1 ${at} draws each row's sentence as its link, the action's word, the date and the unseen mark`, () => {
        setUp();
        render(<StaffNoticeList items={staffPage.items} next={null} />);
        const rows = screen.getAllByTestId("staff-notice-row");
        expect(rows).toHaveLength(staffPage.items.length);
        staffPage.items.forEach((item, n) => {
          const row = rows[n];
          if (row === undefined) throw new Error(`row ${n} missing`);
          const line = noticeLine(item);
          expect(row).not.toHaveTextContent(item.event);
          expect(row).toHaveTextContent(formatDate("dayTime", item.created_at, lang));
          // Two setting rows share one sentence, so each link is read inside its own row.
          // A waiting case has no page to lead to yet (cursor-stage3-x2): its sentence stands alone.
          if (line.link === undefined) {
            expect(row).toHaveTextContent(w(line.key));
            expect(within(row).queryByRole("link")).toBeNull();
          } else {
            const link = within(row).getByRole("link", { name: w(line.key) });
            expect(link).toHaveAttribute("href", line.link.to);
          }
          if (line.second !== undefined) expect(row).toHaveTextContent(w(line.second));
        });
        const dots = screen.getAllByTestId("staff-notice-row-unseen");
        expect(dots).toHaveLength(staffPage.items.filter((item) => !item.seen).length);
        for (const dot of dots) expect(dot).toHaveTextContent(w("notices.unseen"));
      });

      it(`SNLS-2 ${at} Show more asks for the page before the door's next id`, () => {
        setUp();
        const onMore = vi.fn();
        render(<StaffNoticeList items={staffPage.items} next="next-id" onMore={onMore} />);
        fireEvent.click(screen.getByRole("button", { name: w("notices.more") }));
        expect(onMore).toHaveBeenCalledWith("next-id");
      });

      it(`SNLS-3 ${at} a setting with no word draws the sentence alone, unlinked; an unknown event the general line`, () => {
        setUp();
        const [first] = staffPage.items;
        if (first === undefined) throw new Error("fixture empty");
        const changed = staffPage.items.find((item) => noticeLine(item).second !== undefined);
        if (changed === undefined) throw new Error("fixture has no changed setting");
        render(
          <StaffNoticeList
            next={null}
            items={[
              { ...changed, id: "a", facts: { action: "screening.unknown" } },
              { ...first, id: "b", event: "staff.unknown_event", facts: {} },
            ]}
          />,
        );
        const [alone, unknown] = screen.getAllByTestId("staff-notice-row");
        expect(alone).toHaveTextContent(w(noticeLine(changed).key));
        expect(alone?.querySelector("a")).toBeNull();
        expect(alone).not.toHaveTextContent(w(noticeLine(changed).second ?? "x"));
        expect(unknown).toHaveTextContent(w("notices.general"));
        expect(unknown).not.toHaveTextContent("staff.unknown_event");
      });

      it(`SNLS-4 ${at} empty, loading and a failed read with Retry`, () => {
        setUp();
        const onRetry = vi.fn();
        const { rerender } = render(<StaffNoticeList items={[]} next={null} />);
        expect(screen.getByTestId("staff-notice-list-empty")).toHaveTextContent(
          w("account.overview.noNotifications"),
        );
        rerender(<StaffNoticeList items={[]} next={null} loading />);
        expect(screen.getByTestId("staff-notice-list-loading")).toHaveAttribute(
          "aria-busy",
          "true",
        );
        rerender(
          <StaffNoticeList
            items={[]}
            next={null}
            error={readFailed({ message: "TypeError: Failed to fetch" })}
            onRetry={onRetry}
          />,
        );
        expect(screen.getByTestId("staff-notice-list-failed")).toHaveAttribute("role", "alert");
        fireEvent.click(screen.getByRole("button", { name: w("common.retry") }));
        expect(onRetry).toHaveBeenCalledTimes(1);
      });
    }
});
