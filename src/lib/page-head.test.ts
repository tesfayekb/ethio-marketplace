// @vitest-environment jsdom
import { afterEach, expect, it } from "vitest";
import { en } from "@/i18n/locales/en";
import { am } from "@/i18n/locales/am";
import { FIND_NAMES } from "@/features/feed/find-spec";
import { pageHead, searchRobots } from "./page-head";
import { applyPageHead } from "./page-head-client";
import { fill } from "@/lib/fill";
import { i18nStandIn } from "@/test/i18n-stand-in";

afterEach(() => {
  document.head.innerHTML = "";
});
it("PGH-1 home base title and description keep exact English", () => {
  const { meta } = pageHead("head.home.title", "head.home.description");
  expect(meta[0]).toEqual({ title: "ethio.com — Buy and sell" });
  expect(meta[1].content).toBe(
    "Browse listings from sellers near you. Free to post, free to browse.",
  );
});
it("PGH-2 staff fallbacks remain exact before the layer loads", () => {
  const { meta } = pageHead(
    "head.admin.pattern.title",
    "head.admin.pattern.description",
    "admin.section.ai.title",
    null,
    "AI — ethio.com Admin",
    "AI in the ethio.com staff panel.",
  );
  expect(meta[0].title).toBe("AI — ethio.com Admin");
  expect(meta[1].content).toBe("AI in the ethio.com staff panel.");
});
it("PGH-3 member base first title does not lose the layer name", () => {
  expect(
    pageHead(
      "head.site.pattern.title",
      "head.account.description",
      "account.overview.title",
      null,
      "Account — ethio.com",
      "Review your ethio.com account and listing activity.",
    ).meta[0].title,
  ).toBe("Account — ethio.com");
});
it("PGH-4 loader name is text and a raw ad description is kept", () => {
  const { meta } = pageHead(
    "head.site.pattern.title",
    null,
    null,
    "<seller>",
    undefined,
    "Raw ad description",
  );
  expect(meta[0].title).toBe("<seller> — ethio.com");
  expect(meta[1].content).toBe("Raw ad description");
});
it("PGH-5 applied catalogue re-titles all four text fields", () => {
  document.head.innerHTML =
    '<title>base</title><meta name="description"><meta property="og:title"><meta property="og:description"><meta name="ethio-head" content=\'["head.home.title","head.home.description",null,null]\'>';
  applyPageHead(i18nStandIn(am));
  expect(document.title).toBe(am["head.home.title"]);
  expect(document.querySelector<HTMLMetaElement>('meta[name="description"]')?.content).toBe(
    am["head.home.description"],
  );
  expect(document.querySelector<HTMLMetaElement>('meta[property="og:title"]')?.content).toBe(
    am["head.home.title"],
  );
  expect(document.querySelector<HTMLMetaElement>('meta[property="og:description"]')?.content).toBe(
    am["head.home.description"],
  );
});
it("PGH-6 navigation head mutations re-title with the current catalogue, then base returns", async () => {
  document.head.innerHTML =
    '<title>base</title><meta name="description"><meta property="og:title"><meta property="og:description"><meta name="ethio-head" content=\'["head.home.title","head.home.description",null,null]\'>';
  applyPageHead(i18nStandIn(am));
  document
    .querySelector<HTMLMetaElement>('meta[name="ethio-head"]')
    ?.setAttribute(
      "content",
      JSON.stringify(["head.site.pattern.title", "head.home.description", "auth.signIn", null]),
    );
  await Promise.resolve();
  expect(document.title).toBe(fill(am["head.site.pattern.title"], { name: am["auth.signIn"] }));
  applyPageHead(i18nStandIn(en));
  expect(document.title).toBe("Sign in — ethio.com");
});
it("PGH-7 the tab's mark leads the title at 1, 99 and 99+, and leaves it plain at none uf:S6a.8", async () => {
  const { setTitleMark } = await import("./title-mark");
  document.head.innerHTML =
    '<title>base</title><meta property="og:title"><meta name="ethio-head" content=\'["head.home.title",null,null,null]\'>';
  for (const mark of ["(1) ", "(99) ", "(99+) "]) {
    setTitleMark(mark);
    applyPageHead(i18nStandIn(en));
    expect(document.title).toBe(`${mark}${en["head.home.title"]}`);
  }
  setTitleMark(null);
  applyPageHead(i18nStandIn(en));
  expect(document.title).toBe(en["head.home.title"]);
});
it("PGH-8 every head that carries {name} keeps its exact English, the name in every place", () => {
  expect(
    pageHead("head.site.pattern.title", "head.seller.description", null, "Abebe").meta,
  ).toEqual([
    { title: "Abebe — ethio.com" },
    { name: "description", content: "Ads by Abebe on ethio.com." },
    { property: "og:title", content: "Abebe — ethio.com" },
    { property: "og:description", content: "Ads by Abebe on ethio.com." },
    {
      name: "ethio-head",
      content: JSON.stringify([
        "head.site.pattern.title",
        "head.seller.description",
        null,
        "Abebe",
      ]),
    },
  ]);
  expect(pageHead("head.site.pattern.title", null, "auth.signIn").meta[0]).toEqual({
    title: "Sign in — ethio.com",
  });
  expect(fill("{name} and {name}", { name: "x" })).toBe("x and x");
  document.head.innerHTML =
    '<title>base</title><meta name="description"><meta property="og:title"><meta property="og:description"><meta name="ethio-head" content=\'["head.admin.pattern.title","head.admin.pattern.description","admin.section.ai.title",null]\'>';
  applyPageHead(i18nStandIn(en));
  expect(document.title).toBe("AI features — ethio.com Admin");
  expect(document.querySelector<HTMLMetaElement>('meta[name="description"]')?.content).toBe(
    "AI features in the ethio.com staff panel.",
  );
});

const NOINDEX = [{ name: "robots", content: "noindex" }];

it("PGH-9 a list's bare address, in any language, is a page for a search engine's index", () => {
  expect(searchRobots({})).toEqual([]);
  expect(searchRobots({ lang: "am" })).toEqual([]);
  expect(searchRobots(undefined)).toEqual([]);
  expect(searchRobots(null)).toEqual([]);
  expect(searchRobots("q=chair")).toEqual([]);
});

it("PGH-10 every name a find writes in an address makes the list a variation, kept out of the index", () => {
  expect(FIND_NAMES.length).toBeGreaterThan(0);
  for (const name of FIND_NAMES) {
    expect(searchRobots({ [name]: "1" }), name).toEqual(NOINDEX);
    expect(searchRobots({ lang: "am", [name]: "1" }), `${name} beside a language`).toEqual(NOINDEX);
  }
});

it("PGH-11 a parameter the find does not know keeps a list out of the index too, a number or an empty one alike", () => {
  expect(searchRobots({ ref: "x" })).toEqual(NOINDEX);
  expect(searchRobots({ q: 2012 })).toEqual(NOINDEX);
  expect(searchRobots({ sort: "" })).toEqual(NOINDEX);
});
