import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";
import { sectionById, type AdminSectionId } from "@/features/admin/sections";

/**
 * P-1c (D313) — the Guide of an admin block: one control, one side sheet with
 * four fixed parts, one link; its texts the block's own keys under its prefix.
 * Seams: `@/i18n` (identity `t`; the guide layer answers ready at once),
 * `@tanstack/react-router` (a bare anchor for Link), the admin shell (the
 * sections the caller may open: the carrier's `sectionPath`).
 */
const state = vi.hoisted(() => ({
  sections: ["monetisation", "countries"] as string[],
  asked: [] as string[][],
}));

vi.mock("@/i18n", () => ({
  STRINGS_LAYERS: ["admin", "member", "guide", "mail"],
  isStringsLayer: (value: string) => ["admin", "member", "guide", "mail"].includes(value),
  useI18n: () => ({ ...i18nStandIn(), language: "en" }),
  useStringsLayers: (layers: string[]) => {
    state.asked.push(layers);
    return { state: "ready" };
  },
}));
vi.mock("@tanstack/react-router", () => ({
  // The gate reads the route's declared layers; a bare tree declares none.
  useRouterState: ({ select }: { select: (routerState: { matches: unknown[] }) => unknown }) =>
    select({ matches: [] }),
  Link: ({
    to,
    hash,
    children,
    ...rest
  }: {
    to: string;
    hash?: string;
    children: ReactNode;
    [key: string]: unknown;
  }) => (
    <a
      href={hash === undefined ? to : `${to}#${hash}`}
      {...rest}
      // jsdom has no navigation: the sheet's own onClick still runs.
      onClickCapture={(event) => event.preventDefault()}
    >
      {children}
    </a>
  ),
}));
vi.mock("@/features/admin/admin-context", () => {
  // PL1 — the carrier answers which sections the caller may open; no permission is typed here.
  const carrier = () => ({
    permissions: [] as string[],
    accessDenied: false,
    mayOpenSection: (section: string) => state.sections.includes(section),
    sectionPath: (section: AdminSectionId) =>
      state.sections.includes(section) ? sectionById(section).path : null,
  });
  return { useAdminShell: carrier, useAdminShellIfAny: carrier };
});

const { BlockGuide } = await import("./block-guide");
const { PageGuide } = await import("./page-guide");

const SPEC = {
  prefix: "admin.monetisation.markets",
  next: { section: "monetisation" as const, block: "admin-monetisation-level" },
};
const COLUMNS = [
  { key: "market", label: "Market" },
  { key: "freeAds", label: "Free ads" },
];

function draw() {
  render(<BlockGuide spec={SPEC} title="Markets" columns={COLUMNS} />);
}

async function open() {
  fireEvent.click(screen.getByTestId("admin-monetisation-markets-guide"));
  return await screen.findByTestId("admin-monetisation-markets-guide-body");
}

beforeEach(() => {
  state.sections = ["monetisation", "countries"];
  state.asked = [];
});

describe("BlockGuide (D313)", () => {
  it("BG-1 the control: named Guide, a dialog popup, closed; its testid from the block's anchor", () => {
    draw();
    const control = screen.getByTestId("admin-monetisation-markets-guide");
    expect(control.getAttribute("aria-haspopup")).toBe("dialog");
    expect(control.getAttribute("aria-expanded")).toBe("false");
    expect(control.textContent).toContain("prim.guide.open");
    expect(screen.queryByTestId("admin-monetisation-markets-guide-sheet")).toBeNull();
  });

  it("BG-2 opened: the sheet titled by the caption, the four parts in their fixed order, the guide layer asked for", async () => {
    draw();
    const body = await open();
    expect(
      screen.getByTestId("admin-monetisation-markets-guide").getAttribute("aria-expanded"),
    ).toBe("true");
    const sheet = screen.getByTestId("admin-monetisation-markets-guide-sheet");
    expect(within(sheet).getByRole("heading", { level: 2 }).textContent).toBe("Markets");
    const parts = [...body.querySelectorAll("h3")].map((heading) => heading.textContent);
    expect(parts).toEqual([
      "prim.guide.what",
      "prim.guide.columns",
      "prim.guide.how",
      "prim.guide.next",
    ]);
    expect(state.asked.at(-1)).toEqual(["guide"]);
    expect(body.textContent).toContain("admin.monetisation.markets.guide.what");
    expect(body.textContent).toContain("admin.monetisation.markets.guide.how");
  });

  it("BG-3 Each column: one line per visible column, in the table's order, its label the term and its key's text the line", async () => {
    draw();
    const body = await open();
    const terms = [...body.querySelectorAll("dt")].map((term) => term.textContent);
    const lines = [...body.querySelectorAll("dd")].map((line) => line.textContent);
    expect(terms).toEqual(["Market", "Free ads"]);
    expect(lines).toEqual([
      "admin.monetisation.markets.guide.col.market",
      "admin.monetisation.markets.guide.col.freeAds",
    ]);
  });

  it("BG-4 What to do next: ONE link, to the section's path with the block as the hash; pressing it closes the sheet", async () => {
    draw();
    const body = await open();
    const links = body.querySelectorAll("a");
    expect(links.length).toBe(1);
    const next = screen.getByTestId("admin-monetisation-markets-guide-next");
    expect(next.getAttribute("href")).toBe("/admin/monetisation#admin-monetisation-level");
    expect(next.textContent).toContain("admin.monetisation.markets.guide.next");
    fireEvent.click(next);
    await waitFor(() =>
      expect(screen.queryByTestId("admin-monetisation-markets-guide-body")).toBeNull(),
    );
  });

  it("BG-5 a next step the caller may not see leads to the admin landing, never a refused page", async () => {
    state.sections = ["countries"];
    draw();
    await open();
    expect(screen.getByTestId("admin-monetisation-markets-guide-next").getAttribute("href")).toBe(
      "/admin",
    );
  });

  it("BG-6 (D315) the table's tile and the page's button share one accessible name, one icon and one dialog contract", () => {
    render(
      <>
        <BlockGuide spec={SPEC} title="Markets" columns={COLUMNS} />
        <PageGuide
          spec={{ prefix: "adPage", next: { to: "/post" } }}
          title="An ad"
          parts={[{ key: "photos", label: "Photos" }]}
        />
      </>,
    );
    const tile = screen.getByTestId("admin-monetisation-markets-guide");
    const button = screen.getByTestId("adPage-guide");
    const name = (control: HTMLElement) =>
      [...control.querySelectorAll("span")]
        .filter((span) => span.getAttribute("aria-hidden") !== "true")
        .map((span) => span.textContent)
        .join("") || control.textContent;
    expect(name(tile)).toBe("prim.guide.open");
    expect(name(button)).toBe("prim.guide.open");
    for (const control of [tile, button]) {
      expect(control.tagName).toBe("BUTTON");
      expect(control.getAttribute("aria-haspopup")).toBe("dialog");
      expect(control.getAttribute("aria-expanded")).toBe("false");
      expect(control.querySelectorAll("svg.lucide-book-open").length).toBe(1);
    }
  });

  it("BG-7 (ruling 2) the contract lives in guide-spec.ts: neither form imports the other, both import it", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const source = (stem: string) => readFileSync(join(here, stem), "utf8");
    const imports = (text: string) =>
      [...text.matchAll(/from\s+"(\.[^"]+)"/g)].map((match) => match[1]);
    const table = imports(source("block-guide.tsx"));
    const page = imports(source("page-guide.tsx"));
    expect(table).not.toContain("./page-guide");
    expect(page).not.toContain("./block-guide");
    expect(table).toContain("./guide-spec");
    expect(page).toContain("./guide-spec");
    for (const stem of ["guide-sheet.tsx", "block-guide-sheet.tsx"]) {
      expect(imports(source(stem))).not.toContain("./page-guide");
    }
  });
});
