import { describe, expect, it } from "vitest";

import { nodesLines, type AxeFinding } from "../../e2e/helpers/a11y";
import { a11ySection, grepA11yNodes } from "../../scripts/e2e-failure-report";

/**
 * INC-1467 — the audit names its elements. `nodesLines` answers one `[a11y-nodes]` line per serious
 * or critical rule that has elements: the first three selectors, with the two colours and the ratio
 * where the audit library gives them. The report carries every such line into its Accessibility
 * section, on a green run too.
 */

const contrast = (fg: string, bg: string, ratio: number) => ({
  id: "color-contrast",
  data: { fgColor: fg, bgColor: bg, contrastRatio: ratio },
});

/** An audit answer of four rules: contrast with four elements, a moderate rule, one with no element, one serious with a frame's nested target. */
const FOUR: AxeFinding[] = [
  {
    id: "color-contrast",
    impact: "serious",
    nodes: [
      { target: [".price"], any: [contrast("#aaaaaa", "#ffffff", 2.32)] },
      { target: ["nav", "a.link"], any: [contrast("#777777", "#eeeeee", 3.9134)] },
      { target: ["#hero > .caption"], any: [contrast("#888888", "#ffffff", 3.54)] },
      { target: [".fourth"], any: [contrast("#999999", "#ffffff", 2.8)] },
    ],
  },
  { id: "region", impact: "moderate", nodes: [{ target: ["main"] }] },
  { id: "label", impact: "critical", nodes: [] },
  { id: "button-name", impact: "critical", nodes: [{ target: [["iframe#f", "button.x"]] }] },
];

describe("the audit's element lines (INC-1467)", () => {
  it("A11N-1 the lines name the selectors and the colours, three elements at most, and nothing for the moderate or the empty rule", () => {
    expect(nodesLines("home", "mobile-360", FOUR)).toEqual([
      "[a11y-nodes] home mobile-360 color-contrast .price fg=#aaaaaa bg=#ffffff ratio=2.32 | nav a.link fg=#777777 bg=#eeeeee ratio=3.91 | #hero > .caption fg=#888888 bg=#ffffff ratio=3.54",
      "[a11y-nodes] home mobile-360 button-name iframe#f button.x",
    ]);
    // the fourth element is not named, the moderate rule and the empty rule print nothing
    const text = nodesLines("home", "mobile-360", FOUR).join("\n");
    expect(text).not.toContain(".fourth");
    expect(text).not.toContain("region");
    expect(text).not.toContain(" label ");
  });

  it("A11N-1b a colour that is not a colour, a non-finite ratio and a line break in a selector cannot break the line", () => {
    const lines = nodesLines("p", "w", [
      {
        id: "color-contrast",
        impact: "serious",
        nodes: [
          {
            target: ["a\nb | c"],
            any: [
              { id: "color-contrast", data: { fgColor: "x|y", bgColor: "#fff", contrastRatio: 3 } },
            ],
          },
          { target: [".z"], any: [contrast("#000", "#fff", Number.NaN)] },
        ],
      },
    ]);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toBe("[a11y-nodes] p w color-contrast a b c | .z");
  });

  it("A11N-2 the report reads the lines back and shows them in the evidence text, on a green run too", () => {
    const printed = [
      "[a11y] home mobile-360 serious=1 critical=1",
      "[a11y-rules] home mobile-360 serious:color-contrast×4 critical:button-name×1",
      ...nodesLines("home", "mobile-360", FOUR),
      "[a11y-nodes] home mobile-360 button-name iframe#f button.x",
    ].join("\n");
    const nodes = grepA11yNodes(printed);
    expect(nodes).toHaveLength(2);
    const section = a11ySection([
      {
        label: "shard 1",
        a11yLines: ["home mobile-360 serious=0 critical=0"],
        a11yNodes: nodes,
        logRead: true,
      },
    ]).join("\n");
    expect(section).toContain("Elements of the findings (INC-1467), 2 line(s):");
    expect(section).toContain("[a11y-nodes] home mobile-360 color-contrast .price fg=#aaaaaa");
    // a run with no element lines names none
    expect(
      a11ySection([
        { label: "shard 1", a11yLines: ["home mobile-360 serious=0 critical=0"], logRead: true },
      ]).join("\n"),
    ).not.toContain("Elements of the findings");
  });
});
