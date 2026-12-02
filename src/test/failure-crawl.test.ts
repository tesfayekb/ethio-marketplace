import { describe, expect, it } from "vitest";

import type { A11yViolation } from "../../e2e/helpers/a11y";
import {
  allowedA11y,
  allowedReads,
  failuresOf,
  forcedAnswer,
  isAllowed,
  judgeA11y,
  judgeForced,
  judgeNormal,
  parseCrawlAllowlist,
  readOf,
  staleReads,
  type A11yLoad,
  type ForcedLoad,
} from "../../e2e/helpers/failure-crawl-judge";
import { malformedProbe } from "../../e2e/helpers/failure-crawl";
import { grepA11y } from "../../scripts/e2e-failure-report";
import { ERROR_REPORTS_PATH } from "../lib/schemas/error-report";
import { PROVIDER_ERRORS } from "./provider-errors";

/**
 * DEC-459 (c), cursor-bundle-8a ruling 1 decision 2 — the failure crawl's judge
 * (e2e/helpers/failure-crawl-judge.ts) on planted loads: a page answer that swallows a failure
 * fails it; a notice, or an allowlist line, passes it.
 */
const ORIGINS = { app: "http://127.0.0.1:4173", backend: "https://abc.supabase.co" };

const load = (over: Partial<ForcedLoad>): ForcedLoad => ({
  read: "api /api/feed",
  forced: "network",
  asked: true,
  noticed: true,
  blank: false,
  pageErrors: [],
  text: "Listings near you",
  ...over,
});

describe("the failure crawl's judge (DEC-459 c)", () => {
  it("FCJ-1 a request is read under its backend's key; a row's id is read as :id", () => {
    expect(readOf(`${ORIGINS.backend}/rest/v1/rpc/feed_page`, "POST", ORIGINS)).toEqual({
      key: "rpc feed_page",
      backend: "data",
    });
    expect(readOf(`${ORIGINS.backend}/rest/v1/categories?select=id`, "GET", ORIGINS)).toEqual({
      key: "rest categories GET",
      backend: "data",
    });
    expect(
      readOf(`${ORIGINS.backend}/auth/v1/token?grant_type=refresh_token`, "POST", ORIGINS),
    ).toEqual({ key: "auth token?refresh_token", backend: "auth" });
    expect(
      readOf(`${ORIGINS.backend}/storage/v1/object/list/category-assets`, "POST", ORIGINS),
    ).toEqual({ key: "storage list category-assets", backend: "storage" });
    expect(
      readOf(
        `${ORIGINS.app}/api/admin/users/0b6f1c2e-6a4f-4c3e-9d7a-1f2e3d4c5b6a/roles`,
        "GET",
        ORIGINS,
      ),
    ).toEqual({ key: "api /api/admin/users/:id/roles", backend: "route" });
    expect(readOf(`${ORIGINS.app}/i18n-usage.json`, "GET", ORIGINS)).toEqual({
      key: "static /i18n-usage.json",
      backend: "static",
    });
    expect(readOf(`${ORIGINS.app}/assets/index-abc.js`, "GET", ORIGINS)).toBeNull();
    expect(readOf(`${ORIGINS.app}/api/catalog/find?q=x`, "GET", ORIGINS)).toBeNull();
    expect(readOf(`${ORIGINS.app}${ERROR_REPORTS_PATH}`, "POST", ORIGINS)).toBeNull();
    expect(readOf("https://tile.openstreetmap.org/1/1/1.png", "GET", ORIGINS)).toBeNull();
  });

  it("FCJ-2 a forced server error is the provider's captured answer; a malformed one the wrong shape", () => {
    expect(forcedAnswer("data", "server", "array")).toEqual({
      status: 503,
      contentType: "application/json",
      body: PROVIDER_ERRORS.PGRST000.body,
    });
    expect(forcedAnswer("route", "server", "object")?.body).toBe(
      '{"error":"upstream unavailable"}',
    );
    expect(forcedAnswer("data", "network", "array")).toBeNull();
    expect(forcedAnswer("route", "malformed", "array")?.body).toBe('{"crawl":"malformed"}');
    expect(forcedAnswer("route", "malformed", "object")?.body).toBe("[]");
    expect(failuresOf("auth")).toEqual(["network", "server"]);
    expect(failuresOf("serverFn")).toEqual(["network"]);
  });

  it("FCJ-3 planted: a page answer that swallows a failure (no notice, no allowlist line) fails", () => {
    const problems = judgeForced("/", load({ noticed: false }), new Map());
    expect(problems).toEqual([
      "/ api /api/feed (network): the read failed and the screen said nothing (no failure notice)",
    ]);
  });

  it("FCJ-4 a notice passes; an allowlist line passes a designed default; an unasked read passes", () => {
    expect(judgeForced("/", load({}), new Map())).toEqual([]);
    const lines = parseCrawlAllowlist(
      "# comment\nread / api /api/feed | the held first page stays | permanent\n",
    );
    expect(judgeForced("/", load({ noticed: false }), allowedReads(lines, "/"))).toEqual([]);
    expect(judgeForced("/", load({ noticed: false, asked: false }), new Map())).toEqual([]);
  });

  it("FCJ-5 a page error, a blank page and the failure's raw words each fail, notice or not", () => {
    const problems = judgeForced(
      "/",
      load({
        pageErrors: ["boom"],
        blank: true,
        text: "Database connection error.",
      }),
      new Map(),
    );
    expect(problems).toEqual([
      "/ api /api/feed (network): page error boom",
      "/ api /api/feed (network): the page drew nothing",
      "/ api /api/feed (network): the raw failure shows (“Database connection error.”)",
    ]);
  });

  it("FCJ-6 an ordinary load fails on a page error, a client error, sideways scroll and a cut control", () => {
    expect(
      judgeNormal("/", {
        width: 360,
        pageErrors: ["x"],
        consoleErrors: ["y"],
        serverErrors: [],
        scrollWidth: 400,
        clientWidth: 360,
        cut: ["button “Post” 300…380"],
        leaks: ["NaN"],
      }),
    ).toEqual([
      "/ at 360px: page error x",
      "/ at 360px: [client-error] y",
      "/ at 360px: sideways scroll (400 > 360)",
      "/ at 360px: control cut by the viewport button “Post” 300…380",
      "/ at 360px: rendered NaN",
    ]);
  });

  it("FCJ-7 an allowlist line the page never asked is stale; a bad line is refused", () => {
    const lines = parseCrawlAllowlist("read /post rpc peek_assist | advisory | permanent\n");
    expect(staleReads(new Set(["rpc other"]), allowedReads(lines, "/post"))).toEqual([
      "failure-crawl-allowlist.txt:1 stale allowance: read /post rpc peek_assist",
    ]);
    expect(() => parseCrawlAllowlist("read / x | reason\n")).toThrow(/three non-empty cells/);
    expect(() => parseCrawlAllowlist("route / | reason | permanent\n")).toThrow(/unknown key/);
  });

  it("FCJ-8 a line naming one forced failure allows that one only; its read still owes the rest", () => {
    const lines = parseCrawlAllowlist(
      "read /$name serverFn abc (malformed) | the wrong verdict, reported | INC-1278\n",
    );
    const allowed = allowedReads(lines, "/$name");
    expect(isAllowed(allowed, "serverFn abc", "malformed")).toBe(true);
    expect(isAllowed(allowed, "serverFn abc", "network")).toBe(false);
    const swallowed = { read: "serverFn abc", noticed: false };
    expect(judgeForced("/$name", load({ ...swallowed, forced: "malformed" }), allowed)).toEqual([]);
    expect(judgeForced("/$name", load({ ...swallowed, forced: "network" }), allowed)).toEqual([
      "/$name serverFn abc (network): the read failed and the screen said nothing (no failure notice)",
    ]);
    expect(staleReads(new Set(["serverFn abc"]), allowed)).toEqual([]);
    expect(staleReads(new Set(["serverFn other"]), allowed)).toHaveLength(1);
  });

  it("FCJ-10 a line naming an audience allows that audience's read only, never another's", () => {
    const lines = parseCrawlAllowlist(
      [
        "read /dev/tall as member rpc get_my_permissions | reported | INC-1278",
        "read /dev/tall api /api/categories/tree | the held tree | permanent",
      ].join("\n"),
    );
    const member = allowedReads(lines, "/dev/tall", "member");
    const visitor = allowedReads(lines, "/dev/tall", "visitor");
    expect([...member.keys()].sort()).toEqual([
      "api /api/categories/tree",
      "rpc get_my_permissions",
    ]);
    expect([...visitor.keys()]).toEqual(["api /api/categories/tree"]);
    expect(staleReads(new Set(["api /api/categories/tree"]), visitor)).toEqual([]);
    expect(staleReads(new Set(["api /api/categories/tree"]), member)).toEqual([
      "failure-crawl-allowlist.txt:1 stale allowance: read /dev/tall as member rpc get_my_permissions",
    ]);
  });

  it("FCJ-11 a designed line excuses the silence only; a reported defect's line, the whole load", () => {
    const broken = { read: "rpc my_listings", noticed: false, pageErrors: ["Database error."] };
    const designed = allowedReads(
      parseCrawlAllowlist("read /account rpc my_listings | designed | permanent\n"),
      "/account",
    );
    expect(judgeForced("/account", load(broken), designed)).toEqual([
      "/account rpc my_listings (network): page error Database error.",
    ]);
    const reported = allowedReads(
      parseCrawlAllowlist("read /account rpc my_listings | stuck loading, reported | INC-1278\n"),
      "/account",
    );
    expect(judgeForced("/account", load({ ...broken, blank: true }), reported)).toEqual([]);
  });

  it("FCJ-12 a shell-wide line allows its read on every page and is never stale on one", () => {
    const lines = parseCrawlAllowlist(
      "read * api /api/categories/tree | the held tree | permanent\n",
    );
    const allowed = allowedReads(lines, "/my-listings", "member");
    expect(isAllowed(allowed, "api /api/categories/tree", "server")).toBe(true);
    expect(isAllowed(allowedReads(lines, "/"), "api /api/categories/tree", "network")).toBe(true);
    expect(staleReads(new Set(), allowed)).toEqual([]);
  });

  it("FCJ-9 a market's code in a route's path is read as :country", () => {
    expect(readOf(`${ORIGINS.app}/api/locations/ER`, "GET", ORIGINS)).toEqual({
      key: "api /api/locations/:country",
      backend: "route",
    });
  });
});

describe("the wrong-shape probe's read (INC-1383)", () => {
  const reads = ["rpc has_password", "auth user", "rest profiles GET", "api /api/feed"];

  it("CRD-1 the probe picks the same read for a page whatever the order its reads were recorded in", () => {
    const allowed = allowedReads([], "/settings", "member");
    const picks = new Set<string | undefined>();
    // Every one of the 24 orders of four recorded reads.
    const orders = (rest: string[]): string[][] =>
      rest.length <= 1
        ? [rest]
        : rest.flatMap((pick, index) =>
            orders([...rest.slice(0, index), ...rest.slice(index + 1)]).map((tail) => [
              pick,
              ...tail,
            ]),
          );
    for (const order of orders(reads)) picks.add(malformedProbe(order, allowed));
    expect([...picks]).toEqual(["api /api/feed"]);
  });

  it("CRD-2 an excused read is passed over, in the same fixed order", () => {
    const lines = parseCrawlAllowlist(
      "read /settings as member api /api/feed | a designed default | permanent\n",
    );
    const allowed = allowedReads(lines, "/settings", "member");
    expect(malformedProbe([...reads].reverse(), allowed)).toBe("auth user");
    expect(malformedProbe([], allowed)).toBeUndefined();
  });
});

/**
 * Cursor bundle C12 — the crawl's accessibility verdict. The audit's lines below are CAPTURED, not
 * authored: `bun run e2e:local -- e2e/failure-crawl-public.spec.ts --grep "FCR-11 "` on 2 Dec 2026
 * (axe-core 4.13.0 on /dev/primitives, a phone's width and a desktop's), the `[a11y-rules]` lines
 * the one audit (e2e/helpers/a11y.ts) printed and the four problem lines the crawl answered for
 * them; the clean line is FCR-8's, /auth.
 */
const CAPTURED_RULES = {
  360: "[a11y-rules] FCR-11 mobile serious:color-contrast×2 serious:definition-list×1",
  1280: "[a11y-rules] FCR-11 desktop serious:color-contrast×2 serious:definition-list×1",
} as const;
const CAPTURED_PROBLEMS = [
  "/dev/primitives at 360px: accessibility serious color-contrast on 2 node(s)",
  "/dev/primitives at 360px: accessibility serious definition-list on 1 node(s)",
  "/dev/primitives at 1280px: accessibility serious color-contrast on 2 node(s)",
  "/dev/primitives at 1280px: accessibility serious definition-list on 1 node(s)",
];

/** A captured `[a11y-rules]` line, read back as the violations it printed. */
function printed(line: string): A11yViolation[] {
  return [...line.matchAll(/(serious|critical):([a-z0-9-]+)×(\d+)/g)].map(
    ([, impact, id, nodes]) => ({
      id: id ?? "",
      impact: impact === "critical" ? "critical" : "serious",
      nodes: Number(nodes),
    }),
  );
}

const CAPTURED_LOADS: A11yLoad[] = [
  { width: 360, violations: printed(CAPTURED_RULES[360]) },
  { width: 1280, violations: printed(CAPTURED_RULES[1280]) },
];

describe("the crawl's accessibility verdict (cursor bundle C12)", () => {
  it("FCJ-13 a violation no allowance line names is a problem, with its rule, its nodes and its width; a clean page has none", () => {
    expect(judgeA11y("/dev/primitives", CAPTURED_LOADS, new Map())).toEqual(CAPTURED_PROBLEMS);
    expect(
      judgeA11y(
        "/auth",
        [
          { width: 360, violations: [] },
          { width: 1280, violations: [] },
        ],
        new Map(),
      ),
    ).toEqual([]);
  });

  it("FCJ-14 a violation an allowance line names is no problem; a line whose rule the page shows at no width is", () => {
    const lines = parseCrawlAllowlist(
      [
        "a11y /dev/primitives color-contrast | pale text on two places | 2026-12-31",
        "a11y /dev/primitives definition-list | one list of terms drawn the wrong way | 2026-12-31",
      ].join("\n"),
    );
    expect(
      judgeA11y("/dev/primitives", CAPTURED_LOADS, allowedA11y(lines, "/dev/primitives")),
    ).toEqual([]);
    const withStale = parseCrawlAllowlist(
      [
        "a11y /dev/primitives color-contrast | pale text on two places | 2026-12-31",
        "a11y /dev/primitives link-name | a link with no name, since fixed | 2026-12-31",
      ].join("\n"),
    );
    expect(
      judgeA11y("/dev/primitives", CAPTURED_LOADS, allowedA11y(withStale, "/dev/primitives")),
    ).toEqual([
      "/dev/primitives at 360px: accessibility serious definition-list on 1 node(s)",
      "/dev/primitives at 1280px: accessibility serious definition-list on 1 node(s)",
      "failure-crawl-allowlist.txt:2 stale allowance: a11y /dev/primitives link-name",
    ]);
  });

  it("FCJ-15 a rule shown at one width only is not stale; a line for another page, or another audience, is not read", () => {
    const lines = parseCrawlAllowlist(
      [
        "a11y /dev/primitives color-contrast | pale text on two places | 2026-12-31",
        "a11y /dev/primitives as member definition-list | the signed-in page's list | 2026-12-31",
        "a11y /dev/style color-contrast | another page's pale text | 2026-12-31",
      ].join("\n"),
    );
    expect([...allowedA11y(lines, "/dev/primitives", "visitor").keys()]).toEqual([
      "color-contrast",
    ]);
    expect([...allowedA11y(lines, "/dev/primitives", "member").keys()].sort()).toEqual([
      "color-contrast",
      "definition-list",
    ]);
    expect([...allowedA11y(lines, "/dev/style").keys()]).toEqual(["color-contrast"]);
    const phoneOnly: A11yLoad[] = [
      { width: 360, violations: printed(CAPTURED_RULES[360]).slice(0, 1) },
      { width: 1280, violations: [] },
    ];
    expect(judgeA11y("/dev/primitives", phoneOnly, allowedA11y(lines, "/dev/primitives"))).toEqual(
      [],
    );
  });

  it("FCJ-16 an audit that threw is a problem and judges no line stale; no audit at all is a problem", () => {
    const lines = parseCrawlAllowlist("a11y /auth color-contrast | pale text | 2026-12-31\n");
    expect(
      judgeA11y(
        "/auth",
        [
          { width: 360, violations: [], failed: "boom" },
          { width: 1280, violations: [] },
        ],
        allowedA11y(lines, "/auth"),
      ),
    ).toEqual(["/auth at 360px: the accessibility audit failed: boom"]);
    expect(judgeA11y("/auth", [], new Map())).toEqual(["/auth: the accessibility audit never ran"]);
  });

  it("FCJ-17 an a11y line reads route, audience and rule; a malformed one is refused", () => {
    expect(() => parseCrawlAllowlist("a11y /auth | pale text | 2026-12-31\n")).toThrow(
      /an a11y line reads/,
    );
    expect(() =>
      parseCrawlAllowlist("a11y /auth as admin color-contrast | x | 2026-12-31\n"),
    ).toThrow(/an a11y line reads/);
    expect(() => parseCrawlAllowlist("a11y /auth Color_Contrast | x | 2026-12-31\n")).toThrow(
      /an a11y line reads/,
    );
    expect(
      parseCrawlAllowlist("a11y /$name as visitor link-name | x | 2026-12-31\n").map((l) => l.key),
    ).toEqual(["a11y /$name as visitor link-name"]);
  });

  it("FCJ-18 the reporter's grepA11y reads the crawl's captured lines beside the smoke's, and not the rules line", () => {
    // Captured on 2 Dec 2026: the smoke's line (e2e/a11y.spec.ts A11Y-1), the crawl's FCR-11 pair
    // and FCR-8's desktop line, as one log carries them.
    const log = [
      "[a11y] home mobile-360 serious=0 critical=0",
      "[a11y] FCR-11 mobile serious=2 critical=0",
      CAPTURED_RULES[360],
      "[a11y] FCR-8 desktop serious=0 critical=0",
    ].join("\n");
    expect(grepA11y(log)).toEqual([
      "home mobile-360 serious=0 critical=0",
      "FCR-11 mobile serious=2 critical=0",
      "FCR-8 desktop serious=0 critical=0",
    ]);
  });
});
