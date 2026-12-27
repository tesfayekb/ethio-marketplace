import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { en } from "@/i18n/locales/en";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * UF-1 Part 1 (DEC-493, DEC-498) — the footer (S6e.4): Terms and Privacy are links to their
 * pages (role, catalogue name, address; never followed); About and Safety are text, not links;
 * the copyright line carries the rights words. lovable-lx2 part 2b: Contact links to /contact.
 */
vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));
vi.mock("@/i18n", async () => {
  const { en: EN } = await import("@/i18n/locales/en");
  const { ownValue: own } = await import("@/lib/own-key");
  return { useI18n: () => ({ ...i18nStandIn((key: string) => own(EN, key)), language: "en" }) };
});

const { AppFooter } = await import("./app-footer");

describe("UF-1 the footer", () => {
  it("UFP-35 Terms, Privacy, Help answers and Why ads are refused link to their pages, the other items are text, and the copyright says the rights uf:S6e.4 uf:S26.7", () => {
    render(<AppFooter />);
    expect(screen.getByRole("link", { name: en["footer.terms"] })).toHaveAttribute(
      "href",
      "/terms",
    );
    expect(screen.getByRole("link", { name: en["footer.privacy"] })).toHaveAttribute(
      "href",
      "/privacy",
    );
    expect(screen.getByTestId("footer-why-refused")).toHaveAttribute("href", "/why-refused");
    expect(screen.getByTestId("footer-why-refused")).toHaveTextContent(en["footer.whyRefused"]);
    expect(screen.getByTestId("footer-contact")).toHaveAttribute("href", "/help");
    expect(screen.getByRole("link", { name: "Help answers" })).toBe(
      screen.getByTestId("footer-contact"),
    );
    // lovable-lx6 (item 0) — Help answers stands first under Help; Safety took its place under Company.
    const columns = screen.getAllByTestId("footer-column");
    expect(
      columns.map((column) =>
        [...column.querySelectorAll("li")].map((item) => item.textContent),
      ),
    ).toEqual([
      [en["footer.about"], en["footer.safety"]],
      ["Help answers", en["footer.whyRefused"]],
      [en["footer.terms"], en["footer.privacy"]],
    ]);
    for (const key of ["footer.about", "footer.safety"] as const) {
      expect(screen.getByText(en[key])).toBeInTheDocument();
      expect(screen.queryByRole("link", { name: en[key] })).toBeNull();
    }
    expect(screen.getByTestId("footer-copyright")).toHaveTextContent(en["footer.rights"]);
  });

  it("FTC-1 every column holds two items at most, so the phone footer fits FT-1's 130 px at 360, and Why ads are refused is in Help uf:S6e.5", () => {
    render(<AppFooter />);
    const columns = screen.getAllByRole("navigation");
    expect(columns).toHaveLength(3);
    for (const column of columns) {
      expect(within(column).getAllByRole("listitem").length).toBeLessThanOrEqual(2);
    }
    const help = screen.getByRole("navigation", { name: en["footer.sectionHelp"] });
    expect(within(help).getByTestId("footer-why-refused")).toBeInTheDocument();
  });

  it("FTC-2 a footer row of any length keeps its words inside its own place: each row overlaps its neighbours by the 8 px its link's padding keeps free, and every link box is at least 44 px tall uf:S6e.5", () => {
    // jsdom draws no layout: the row's geometry is its classes; FT-1 measures the real boxes
    // of a wrapped Amharic label at 360 (INC-1528).
    render(<AppFooter />);
    const items = screen.getAllByRole("listitem");
    expect(items.length).toBeGreaterThan(0);
    for (const item of items) {
      expect(item.className.split(/\s+/)).toContain("-my-2");
      const box = item.firstElementChild;
      if (!(box instanceof HTMLElement)) throw new Error("FTC-2: a row holds no link box");
      const classes = box.className.split(/\s+/);
      expect(classes).toContain("min-h-11");
      expect(classes).toContain("py-2");
      expect(classes).not.toContain("truncate");
      expect(classes.some((name) => name.startsWith("h-") || name.startsWith("max-h-"))).toBe(
        false,
      );
    }
  });
});
