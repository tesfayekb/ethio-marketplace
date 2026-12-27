// DEC-115 — unit tests for the e2e selector (scripts/e2e-select.ts).
import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  AREAS,
  changedIds,
  deadSourceGlobs,
  globToRegExp,
  matches,
  repeatRanks,
  repeatSpecs,
  selectSpecs,
  selfTest,
} from "./e2e-select";

describe("globToRegExp", () => {
  it("matches * within one directory and ** across directories", () => {
    expect(matches("e2e/post-wizard-*.spec.ts", "e2e/post-wizard-place.spec.ts")).toBe(true);
    expect(matches("e2e/post-wizard-*.spec.ts", "e2e/helpers/post-wizard.spec.ts")).toBe(false);
    expect(matches("src/features/posting/**", "src/features/posting/step-who.tsx")).toBe(true);
    expect(matches("src/features/posting/**", "src/features/posting/deep/nested.ts")).toBe(true);
    expect(matches("src/routes/api/attributes*", "src/routes/api/attributes.$id.options.ts")).toBe(
      true,
    );
    expect(
      matches("src/routes/api/admin/*/import*", "src/routes/api/admin/categories/import.ts"),
    ).toBe(true);
  });
});

describe("selectSpecs", () => {
  it("a posting file selects the post-wizard specs", () => {
    const out = selectSpecs(["src/features/posting/step-who.tsx"]);
    expect(out).not.toBe("ALL");
    const list = out as string[];
    expect(list).toContain("e2e/post-wizard-place.spec.ts");
    expect(list).toContain("e2e/posting-routes.spec.ts");
    expect(list).toContain("e2e/posting-routes-catalog.spec.ts");
    expect(list.some((s) => s.startsWith("e2e/admin-"))).toBe(false);
  });

  it("an admin-categories file selects the admin-categories specs", () => {
    const out = selectSpecs(["src/features/admin-categories/console.tsx"]);
    expect(out).not.toBe("ALL");
    const list = out as string[];
    expect(list).toContain("e2e/admin-categories-console.spec.ts");
    expect(list).toContain("e2e/category-image-routes.spec.ts");
    expect(list.some((s) => s.startsWith("e2e/post-wizard-"))).toBe(false);
  });

  it("an unmapped src file gives ALL", () => {
    expect(selectSpecs(["src/lib/something-unmapped.ts"])).toBe("ALL");
  });

  it("a changed helper selects the specs that import it", () => {
    const out = selectSpecs(["e2e/helpers/posting.ts"]);
    expect(out).not.toBe("ALL");
    const list = out as string[];
    expect(list).toContain("e2e/post-wizard-place.spec.ts");
    expect(list).toContain("e2e/posting-routes.spec.ts");
    expect(list).not.toContain("e2e/helpers/posting.ts");
  });

  it("a changed spec selects itself", () => {
    expect(selectSpecs(["e2e/geo.spec.ts"])).toEqual(["e2e/geo.spec.ts"]);
  });

  it("a migration with the e2e-areas header selects the named areas", () => {
    const readFile = () => "-- e2e-areas: posting, admin-categories\nCREATE TABLE x(id int);\n";
    const out = selectSpecs(["supabase/migrations/20990101000000_test.sql"], { readFile });
    expect(out).not.toBe("ALL");
    const list = out as string[];
    expect(list).toContain("e2e/post-wizard-place.spec.ts");
    expect(list).toContain("e2e/admin-categories-console.spec.ts");
    expect(list).not.toContain("e2e/auth-signup.spec.ts");
  });

  it("a migration without the header line selects ALL", () => {
    const readFile = () => "CREATE TABLE x(id int);\n";
    expect(selectSpecs(["supabase/migrations/20990101000000_test.sql"], { readFile })).toBe("ALL");
  });

  it("a migration naming an unknown area selects ALL", () => {
    const readFile = () => "-- e2e-areas: nope\n";
    expect(selectSpecs(["supabase/migrations/20990101000000_test.sql"], { readFile })).toBe("ALL");
  });

  it("playwright.config.ts and the e2e harness files select ALL", () => {
    expect(selectSpecs(["playwright.config.ts"])).toBe("ALL");
    expect(selectSpecs(["e2e/global-setup.ts"])).toBe("ALL");
    expect(selectSpecs(["e2e/global-teardown.ts"])).toBe("ALL");
    expect(selectSpecs(["scripts/serve-e2e-node.ts"])).toBe("ALL");
  });

  it("docs and scripts select nothing", () => {
    expect(selectSpecs(["docs/_changelog.md", "scripts/check-migrations.sh"])).toEqual([]);
  });
});

describe("the security-headers area (cursor bundle C1)", () => {
  it("SEL-1 the headers module selects its browser spec; the server entry and the router still select ALL", () => {
    expect(selectSpecs(["src/server/security-headers.ts"])).toEqual([
      "e2e/security-headers.spec.ts",
    ]);
    expect(selectSpecs(["e2e/security-headers.spec.ts"])).toEqual(["e2e/security-headers.spec.ts"]);
    expect(selectSpecs(["src/server.ts"])).toBe("ALL");
    expect(selectSpecs(["src/router.tsx"])).toBe("ALL");
  });
});

describe("the seller's reasons area (cursor stage 2 B4, Part F)", () => {
  it("SEL-2 a change to the seller's reasons or the public page of reasons selects the seller's screening spec", () => {
    for (const file of [
      "src/features/screening/screening-reasons.ts",
      "src/routes/why-refused.tsx",
    ])
      expect(selectSpecs([file]), file).toContain("e2e/my-listings-screening.spec.ts");
  });
});

describe("the ad page's translation area (cursor stage 2 B9)", () => {
  it("SEL-3 a change to the ad page's server read selects the translation counts spec, and the spec selects itself", () => {
    expect(selectSpecs(["src/server/ad-page.ts"])).toContain("e2e/ad-translation-counts.spec.ts");
    expect(selectSpecs(["e2e/ad-translation-counts.spec.ts"])).toEqual([
      "e2e/ad-translation-counts.spec.ts",
    ]);
  });
});

describe("the notifications core's area (cursor stage 2 B10)", () => {
  it("SEL-4 a change to the screening worker selects the notifications spec, a change to the spec selects itself, and a migration of the screening area selects it", () => {
    expect(selectSpecs(["src/server/screening/claim.ts"])).toContain(
      "e2e/notifications-core.spec.ts",
    );
    expect(selectSpecs(["e2e/notifications-core.spec.ts"])).toEqual([
      "e2e/notifications-core.spec.ts",
    ]);
    expect(
      selectSpecs(["supabase/migrations/20261212010800_93608ba0-de6b-498d-b81c-ab21b28accf0.sql"]),
    ).toContain("e2e/notifications-core.spec.ts");
  });
});

describe("the notice control data's area (cursor stage 3 a1)", () => {
  it("SEL-7 a change to the screening worker or a migration of the screening area selects the notice control spec, and a change to the spec selects itself", () => {
    expect(selectSpecs(["src/server/screening/claim.ts"])).toContain("e2e/notice-control.spec.ts");
    expect(selectSpecs(["e2e/notice-control.spec.ts"])).toEqual(["e2e/notice-control.spec.ts"]);
    expect(
      selectSpecs(["supabase/migrations/20261215080100_77c7a3cd-a5b7-4ab5-a121-634fed63c62f.sql"]),
    ).toContain("e2e/notice-control.spec.ts");
  });
});

describe("the mail sender's area (cursor stage 3 a2)", () => {
  it("SEL-8 a change to the screening worker or a migration of the screening area selects the mail sender spec, and a change to the spec selects itself", () => {
    expect(selectSpecs(["src/server/screening/claim.ts"])).toContain("e2e/mail-sender.spec.ts");
    expect(selectSpecs(["e2e/mail-sender.spec.ts"])).toEqual(["e2e/mail-sender.spec.ts"]);
    expect(
      selectSpecs(["supabase/migrations/20261217135248_31ae1882-4e59-4c37-b7ff-447810b5f6c1.sql"]),
    ).toContain("e2e/mail-sender.spec.ts");
  });
});

describe("the conversations store's area (cursor stage 3 b1)", () => {
  it("SEL-9 a change to the messages' rules, the send route or a migration of the messages area selects the conversations specs, and a change to a spec selects itself", () => {
    // cursor-stage3-x3 added the Help page, holds, our channels and the Telegram link.
    // cursor-stage3-x4 added the desk writer.
    const specs = [
      "e2e/desk-writer.spec.ts",
      "e2e/help-page.spec.ts",
      "e2e/messages-deny.spec.ts",
      "e2e/messages-judge.spec.ts",
      "e2e/messages-safety.spec.ts",
      "e2e/messages-seller-tools.spec.ts",
      "e2e/records-hold.spec.ts",
      "e2e/shops-deny.spec.ts",
      "e2e/shops.spec.ts",
      "e2e/site-channels.spec.ts",
      "e2e/staff-inbox.spec.ts",
      "e2e/staff-read-conversations.spec.ts",
      "e2e/telegram-deny.spec.ts",
      "e2e/telegram-link.spec.ts",
    ];
    expect(selectSpecs(["src/server/messages/rules.ts"])).toEqual(specs);
    // A route file is also in the `routes` area (src/routes/**), which selects its own two specs.
    expect(selectSpecs(["src/routes/api/messages/send.ts"])).toEqual(expect.arrayContaining(specs));
    expect(selectSpecs(["e2e/messages-deny.spec.ts"])).toEqual(["e2e/messages-deny.spec.ts"]);
    expect(selectSpecs(["e2e/messages-judge.spec.ts"])).toEqual(["e2e/messages-judge.spec.ts"]);
    expect(selectSpecs(["e2e/messages-safety.spec.ts"])).toEqual(["e2e/messages-safety.spec.ts"]);
    expect(selectSpecs(["e2e/messages-seller-tools.spec.ts"])).toEqual([
      "e2e/messages-seller-tools.spec.ts",
    ]);
    expect(
      selectSpecs(["supabase/migrations/20261218063200_ec349601-c632-4d5e-8f8c-b82c7c18c00d.sql"]),
    ).toEqual(specs);
  });
});

describe("the public readers' area (cursor stage 5 c2)", () => {
  it("SEL-10 a change to a sitemap route, the QR route or the site origin selects the public readers spec, and a change to the spec selects itself", () => {
    const spec = "e2e/public-readers.spec.ts";
    expect(selectSpecs(["src/server/site-origin.ts"])).toEqual([spec]);
    // A route file is also in the `routes` area (src/routes/**), which selects its own specs.
    for (const file of [
      "src/routes/sitemap[.]xml.ts",
      "src/routes/sitemap-ads[.]xml.ts",
      "src/routes/sitemap-pages[.]xml.ts",
      "src/routes/l.$id.qr[.]svg.ts",
    ])
      expect(selectSpecs([file]), file).toContain(spec);
    expect(selectSpecs([spec])).toEqual([spec]);
  });
});

describe("the areas' source globs (cursor stage 2 b12, INC-1500, INC-1492)", () => {
  it("SEL-5 every area's source glob matches a file at the tree's head; a planted tree names every glob that matches none", () => {
    expect(deadSourceGlobs()).toEqual([]);
    const root = mkdtempSync(join(tmpdir(), "sel-dead-"));
    try {
      const all = AREAS.flatMap((area) => area.src);
      expect(deadSourceGlobs(root)).toHaveLength(all.length);
      mkdirSync(join(root, "src/features/admin/translations"), { recursive: true });
      writeFileSync(join(root, "src/features/admin/translations/kit-panel.tsx"), "");
      const dead = deadSourceGlobs(root);
      // The planted file lives under two areas' globs: the console's own and the admin shell's.
      expect(dead).toHaveLength(all.length - 2);
      expect(dead.join("\n")).not.toContain("src/features/admin/translations/**");
      expect(dead.join("\n")).toContain("src/features/admin-countries/**");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("SEL-6 the translations console, its routes and the translate route select the translation specs; the safety screens select the admin services spec; neither selects ALL", () => {
    for (const file of [
      "src/features/admin/translations/kit-panel.tsx",
      "src/routes/admin.translations_.$lang.tsx",
      "src/routes/api/translate.ts",
    ])
      expect(selectSpecs([file]), file).toContain("e2e/admin-translations-governance.spec.ts");
    expect(selectSpecs(["src/features/admin-safety/dials-page.tsx"])).toEqual([
      "e2e/admin-services.spec.ts",
    ]);
    for (const file of ["src/routes/admin.safety_.dials.tsx", "src/routes/admin.safety.tsx"])
      expect(selectSpecs([file]), file).toContain("e2e/admin-services.spec.ts");
    for (const file of ["src/features/admin/roles/roles-list.tsx", "src/routes/admin.roles.tsx"])
      expect(selectSpecs([file]), file).toContain("e2e/admin-roles.spec.ts");
    for (const file of ["src/features/admin/audit/audit-page.tsx", "src/routes/admin.audit.tsx"])
      expect(selectSpecs([file]), file).toContain("e2e/admin-audit.spec.ts");
  });

  it("SEL-HS-1 every component the style page imports is matched by the house-style area; a planted import is not", () => {
    const patterns = AREAS.find((area) => area.name === "house-style")?.src ?? [];
    const unmatched = (source: string) =>
      [...source.matchAll(/from\s+"@\/(components\/[^"]+)"/g)]
        .map((found) => `src/${found[1]}`)
        .flatMap((module) =>
          [".tsx", ".ts", "/index.ts", "/index.tsx"]
            .map((end) => `${module}${end}`)
            .filter((file) => existsSync(file))
            .slice(0, 1),
        )
        .filter((file) => !patterns.some((pattern) => matches(pattern, file)));
    const page = readFileSync("src/routes/dev.style.tsx", "utf8");
    expect(unmatched(page)).toEqual([]);
    // The specifier is apart: written in one piece, the kit's census reads an import here.
    const planted = '"@/components/marketplace/feed"';
    expect(unmatched(`${page}\nimport { Feed } from ${planted};`)).toEqual([
      "src/components/marketplace/feed.tsx",
    ]);
  });
});

describe("selfTest", () => {
  it("every spec is reachable and every area glob matches", () => {
    expect(selfTest()).toEqual([]);
  });
});

// DEC-283 — the repeat lane's selection (`--repeat`).
describe("repeatSpecs", () => {
  it("RPS-1 a changed spec selects itself", () => {
    expect(repeatSpecs(["e2e/geo.spec.ts"])).toEqual(["e2e/geo.spec.ts"]);
  });

  it("RPS-2 a changed helper selects its importers, transitively", () => {
    const list = repeatSpecs(["e2e/helpers/posting.ts"]);
    expect(list).toContain("e2e/post-wizard-place.spec.ts");
    expect(list).toContain("e2e/posting-routes.spec.ts");
    expect(list).not.toContain("e2e/helpers/posting.ts");
  });

  it("RPS-3 a src-only change, the config and the global setup print nothing (never ALL)", () => {
    expect(
      repeatSpecs([
        "src/lib/something-unmapped.ts",
        "playwright.config.ts",
        "e2e/global-setup.ts",
        "supabase/migrations/20990101000000_test.sql",
      ]),
    ).toEqual([]);
  });

  it("RPS-4 a deleted spec is not printed", () => {
    expect(repeatSpecs(["e2e/no-such-deleted-file.spec.ts"])).toEqual([]);
  });

  it("RPS-5 the output is sorted inside each rank and unique", () => {
    const changed = ["e2e/geo.spec.ts", "e2e/helpers/posting.ts", "e2e/geo.spec.ts"];
    const ranked = repeatRanks(changed);
    const one = ranked.filter((r) => r.rank === 1).map((r) => r.spec);
    const two = ranked.filter((r) => r.rank === 2).map((r) => r.spec);
    expect(one).toEqual([...one].sort());
    expect(two).toEqual([...two].sort());
    expect(repeatSpecs(changed)).toEqual([...one, ...two]);
    expect(new Set(repeatSpecs(changed)).size).toBe(repeatSpecs(changed).length);
    expect(repeatSpecs(changed).filter((s) => s === "e2e/geo.spec.ts")).toHaveLength(1);
  });

  // INC-967 — what the push changed itself comes first.
  it("RPS-6 a changed spec comes before a changed helper's importers that sort before it", () => {
    const list = repeatSpecs(["e2e/helpers/posting.ts", "e2e/geo.spec.ts"]);
    expect(list.some((s) => s < "e2e/geo.spec.ts")).toBe(true);
    expect(list[0]).toBe("e2e/geo.spec.ts");
    expect(repeatRanks(["e2e/helpers/posting.ts", "e2e/geo.spec.ts"])[0]).toEqual({
      spec: "e2e/geo.spec.ts",
      rank: 1,
    });
  });

  it("RPS-7 a spec both changed and importing the changed helper appears once, in rank one", () => {
    const ranked = repeatRanks(["e2e/helpers/posting.ts", "e2e/posting-routes.spec.ts"]);
    const hits = ranked.filter((r) => r.spec === "e2e/posting-routes.spec.ts");
    expect(hits).toEqual([{ spec: "e2e/posting-routes.spec.ts", rank: 1 }]);
    expect(ranked[0]?.spec).toBe("e2e/posting-routes.spec.ts");
    expect(ranked.filter((r) => r.rank === 1)).toHaveLength(1);
  });
});

describe("the repeat plan's inputs (INC-1311, INC-1333)", () => {
  it("RPS-8 the ids of a push's changed lines: added lines only, a data row as well as a title, an untracked file whole", () => {
    const diff = [
      "diff --git a/e2e/helpers/crawl-pages.ts b/e2e/helpers/crawl-pages.ts",
      "--- a/e2e/helpers/crawl-pages.ts",
      "+++ b/e2e/helpers/crawl-pages.ts",
      "@@ -133,0 +134,2 @@",
      '+  { id: "ZZ-21", route: "/a" },',
      '-  { id: "ZZ-22", route: "/b" },',
      '   { id: "ZZ-23", route: "/c" },',
      '+  test("ZZ-24 a title", () => {});',
      "+++ b/e2e/ZZ-25-named-file.ts",
    ].join("\n");
    expect([...changedIds(diff)].sort()).toEqual(["ZZ-21", "ZZ-24"]);
    expect([...changedIds("", ['test("ZZ-26 new", () => {});\n// ZZ-27'])].sort()).toEqual([
      "ZZ-26",
      "ZZ-27",
    ]);
  });

  it("RPS-9 --repeat-plan appends the evidence lines and the lane's variables, prints its counts, and an unreadable list is an error", () => {
    const dir = mkdtempSync(join(tmpdir(), "rps-"));
    try {
      const fixtures = "scripts/fixtures/repeat-lane";
      const ranks = join(dir, "ranks.txt");
      const evidence = join(dir, "evidence.txt");
      const env = join(dir, "env.txt");
      const rankLines = readFileSync(`${fixtures}/ranks.3c9086dc0.txt`, "utf8")
        .split("\n")
        .filter((line) => line !== "")
        .map((line) => line.split(" ").reverse().join(" "))
        .join("\n");
      copyFileSync(`${fixtures}/lane-weights.46081846257.json`, join(dir, "weights.json"));
      const run = (list: string) =>
        spawnSync(
          "bun",
          [
            "scripts/e2e-select.ts",
            "--repeat-plan",
            "--base",
            "HEAD",
            "--ranks",
            ranks,
            "--list",
            list,
            "--serial-list",
            `${fixtures}/serial-list.3c9086dc0.json`,
            "--weights",
            join(dir, "weights.json"),
            "--weights-source",
            "the evidence copy",
            "--budget",
            "841",
            "--evidence",
            evidence,
            "--env",
            env,
          ],
          { encoding: "utf8" },
        );
      writeFileSync(ranks, `${rankLines}\n`);
      const done = run(`${fixtures}/list.3c9086dc0.json`);
      expect(done.status, done.stderr).toBe(0);
      expect(done.stdout.trim()).toMatch(/^\d+ \d+ \d+ [1-9]\d*$/);
      const lines = readFileSync(evidence, "utf8").trim().split("\n");
      expect(lines.at(-1)).toMatch(/^- Repeat: each \d+ on both projects; 62 tests selected, /);
      expect(
        lines.some((line) => line.startsWith("- Repeat cost: weights from run 46081846257")),
      ).toBe(true);
      const vars = readFileSync(env, "utf8").trim().split("\n");
      expect(vars.map((line) => line.split("=")[0])).toEqual([
        "REPEAT_WEBKIT_PROJECTS",
        "REPEAT_SPECS",
        "REPEAT_SERIAL_SPECS",
        "REPEAT_GREP",
        "REPEAT_PARALLEL_TESTS",
        "REPEAT_SERIAL_TESTS",
        "REPEAT_TESTS",
        "REPEAT_EACH",
        "REPEAT_BUDGET_SECONDS",
        "REPEAT_GLOBAL_TIMEOUT_MS",
      ]);
      expect(vars).toContain("REPEAT_GLOBAL_TIMEOUT_MS=961000");
      const broken = run(join(dir, "no-such-list.json"));
      expect(broken.status).not.toBe(0);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
