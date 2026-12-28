import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { helpContactSearch, SUBJECT_MAX } from "@/lib/contact-search";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => i18nStandIn((key: string) => ownValue(en, key), "en"),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({
    to,
    search,
    children,
    ...rest
  }: {
    to: string;
    search?: Record<string, string>;
    children: ReactNode;
  }) => {
    const query = new URLSearchParams(search ?? {}).toString();
    return (
      <a href={query === "" ? to : `${to}?${query}`} {...rest}>
        {children}
      </a>
    );
  },
}));

import { contactAddress } from "./contact-address";
import { ContactAsk } from "./contact-ask";

afterEach(cleanup);

it("HCA-1 Contact us after the answers: the line Didn't find your answer? and one link named Contact us to the form's own page, carrying what the person did; with No answer found. the link stands without the line (lovable-lx8) uf:S26.9", () => {
  const { unmount } = render(
    <ContactAsk
      from={{ topic: "posting", question: "is_it_free", words: " lost parcel " }}
      testid="contact-write-open"
    />,
  );
  expect(screen.getByText("Didn't find your answer?")).toBeInTheDocument();
  const link = screen.getByRole("link", { name: "Contact us" });
  expect(link).toHaveAttribute("data-testid", "contact-write-open");
  expect(link).toHaveAttribute(
    "href",
    "/help/contact?topic=posting&question=is_it_free&s=lost+parcel",
  );
  // A link, never a button that opens something in place.
  expect(screen.queryByRole("button")).toBeNull();
  unmount();
  render(<ContactAsk from={{}} testid="help-search-contact" line={false} />);
  expect(screen.queryByText("Didn't find your answer?")).toBeNull();
  expect(screen.getByRole("link", { name: "Contact us" })).toHaveAttribute("href", "/help/contact");
});

it("HCA-2 the address Contact us opens names only what there is, cuts the words at the subject's own limit, and writes nothing the address's own check drops uf:S26.9", () => {
  expect(contactAddress({})).toEqual({});
  expect(contactAddress({ about: null, topic: null, question: null, words: "   " })).toEqual({});
  expect(
    contactAddress({ about: "privacy", topic: "my_data", question: "report_ad", words: "x" }),
  ).toEqual({ about: "privacy", topic: "my_data", question: "report_ad", s: "x" });
  const long = contactAddress({ words: `${"\u12a5".repeat(SUBJECT_MAX)} and more` });
  expect([...(long.s ?? "")]).toHaveLength(SUBJECT_MAX);
  // A cut that ends on a space leaves none at the end.
  expect(contactAddress({ words: `${"x".repeat(SUBJECT_MAX - 1)} yz` }).s).toBe(
    "x".repeat(SUBJECT_MAX - 1),
  );
  for (const from of [
    { topic: "posting", question: "is_it_free", words: "lost parcel" },
    { about: "place" as const, words: "x".repeat(300) },
    long,
  ]) {
    const written = contactAddress(from);
    expect(helpContactSearch(written)).toEqual(written);
  }
});
