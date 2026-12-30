import { loadConfigFromFile } from "vite";
import { describe, expect, it, vi } from "vitest";

import { TREE_SCAN_MS, report, walkFiles } from "./kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * INC-1713 — A UNIT TEST PAYS FOR A DOCUMENT ONLY WHEN IT DRAWS ONE. vitest.config.ts runs two projects:
 * `components` (`*.test.tsx`, in jsdom) and `unit` (`*.test.ts`, in node; a file that needs a document says so in
 * its first line, `// @vitest-environment jsdom`, or fails by itself; the config names those it may not mark). A test file
 * in no project would never run, and one in two would run twice, so every test file of the tree is in exactly one.
 */
type Project = { name: string; include: string[]; exclude?: string[] };

/** A project's pattern in the two shapes this check reads: one file, or `<folder>/**` + `/*.test.ts` or `.test.tsx`. */
function matches(glob: string, file: string): boolean {
  if (/^[\w./-]+\.test\.tsx?$/.test(glob)) return glob === file;
  const [, folder, ending] = /^([\w-]+)\/\*\*\/\*(\.test\.tsx?)$/.exec(glob) ?? [];
  if (folder === undefined || ending === undefined)
    throw new Error(`a glob this check cannot read: ${glob}`);
  return file.startsWith(`${folder}/`) && file.endsWith(ending);
}

/** The configured projects, by name, as vite loads the file. */
async function configured(): Promise<Project[]> {
  const loaded = await loadConfigFromFile({ command: "serve", mode: "test" }, "vitest.config.ts");
  const projects = loaded?.config.test?.projects ?? [];
  return projects.map((project) => {
    if (typeof project !== "object" || !("test" in project) || project.test === undefined)
      throw new Error("a project of vitest.config.ts is not written in place");
    const { name, include, exclude } = project.test;
    return {
      name: typeof name === "string" ? name : "",
      include: include ?? [],
      exclude: exclude ?? [],
    };
  });
}

/** Every file that is not in exactly one project: `components` for a `.tsx` or a plain test it names, else `unit`. */
function misplaced(files: string[], projects: Project[]) {
  const named = projects.find((project) => project.name === "components")?.include ?? [];
  return files.flatMap((file) => {
    const found = projects
      .filter(
        ({ include, exclude = [] }) =>
          include.some((glob) => matches(glob, file)) &&
          !exclude.some((glob) => matches(glob, file)),
      )
      .map((project) => project.name);
    const due = file.endsWith(".tsx") || named.includes(file) ? "components" : "unit";
    return found.length === 1 && found[0] === due
      ? []
      : [{ file, line: 1, what: `runs in ${found.join(" and ") || "no project"}, not in ${due}` }];
  });
}

describe("each unit test runs in one project (INC-1713)", () => {
  it("CF-ENV-1 every test file of src/ and scripts/ is in exactly the project its name says", async () => {
    const files = walkFiles(["src", "scripts"], { ext: ["ts", "tsx"] }).filter((file) =>
      /\.test\.tsx?$/.test(file),
    );
    const projects = await configured();
    expect(files.length).toBeGreaterThan(0);
    expect(report(misplaced(files, projects))).toBe("");
    const named = projects
      .flatMap((project) => project.include)
      .filter((glob) => !glob.includes("*"));
    expect(named.filter((file) => !files.includes(file))).toEqual([]);
  });

  it("CF-ENV-2 a file no project takes, one two projects take, and one in the other's project are each named", () => {
    const planted = [
      { name: "components", include: ["src/**/*.test.tsx", "src/**/*.test.ts"] },
      { name: "unit", include: ["src/**/*.test.ts"] },
    ];
    expect(
      report(
        misplaced(["scripts/none.test.ts", "src/both.test.ts", "src/drawn.test.tsx"], planted),
      ),
    ).toBe(
      [
        "scripts/none.test.ts:1 runs in no project, not in unit",
        "src/both.test.ts:1 runs in components and unit, not in unit",
      ].join("\n"),
    );
    expect(
      report(misplaced(["src/drawn.test.tsx"], [{ name: "unit", include: ["src/**/*.test.tsx"] }])),
    ).toBe("src/drawn.test.tsx:1 runs in unit, not in components");
    const listed = [
      { name: "components", include: ["src/**/*.test.tsx", "src/a.test.ts"] },
      { name: "unit", include: ["src/**/*.test.ts"], exclude: ["src/a.test.ts"] },
    ];
    expect(misplaced(["src/a.test.ts", "src/b.test.ts"], listed)).toEqual([]);
    expect(() => matches("src/*.ts", "src/a.ts")).toThrow(/cannot read/);
  });
});
