import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { shippedCatalogues } from "../../src/i18n/compiled-catalog";
import { deskWriteCheckOutput } from "../../src/server/desk/desk-tasks";
import { GUIDE_PAGES_ALLOWED } from "../../src/server/desk/writer-sources";
import {
  barFindings,
  bodiesOf,
  checkFindings,
  doorsOf,
  guideFindings,
  letterFindings,
  memberReaders,
  RECORD_FUNCTION,
  sourceFiles,
  sourceFindings,
  wholeFindings,
  WRITER_FILE,
} from "./desk-writer";
import { TREE_SCAN_MS } from "./kit";

/** Cursor stage 3 x4 (contract 10) — the desk writer's guards, each with its planted bypass. */
const root = process.cwd();

describe("CF-DWR — the desk writer's guards", () => {
  it(
    "CF-DWR-1 the two page lists cover every page of the Guide and no refused page reaches a source; a planted admin key and a page on neither list are found",
    async () => {
      const { en } = await shippedCatalogues();
      expect(guideFindings(en)).toEqual([]);
      const planted = { "admin.x.guide.what": "Staff only.", "brandNew.guide.what": "New." };
      expect(guideFindings(planted)).toEqual(["brandNew: on neither list"]);
      expect(guideFindings(planted, [...GUIDE_PAGES_ALLOWED, "admin"], [])).toEqual([
        "admin: allowed",
        "brandNew: on neither list",
      ]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-DWR-2 no function a member or a visitor may execute reads the drafts, the notes or the proposals; a planted one is found through what it calls",
    () => {
      const doors = doorsOf(root);
      expect(doors.length).toBeGreaterThan(200);
      expect(memberReaders(doors, bodiesOf(root))).toEqual([]);
      const bodies = new Map([
        ["my_planted", { body: "SELECT public.helper_planted();" }],
        ["helper_planted", { body: "SELECT body FROM public.desk_drafts;" }],
        ["staff_planted", { body: "SELECT body FROM public.desk_notes;" }],
      ]);
      expect(
        memberReaders(
          [
            { name: "my_planted", class: "owner", roles: ["authenticated"] },
            { name: "staff_planted", class: "staff-reader", roles: ["authenticated"] },
          ],
          bodies,
        ),
      ).toEqual(["my_planted > helper_planted"]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-DWR-3 the bar's two numbers stand in its one function and no other function over the drafts holds one; a planted second reader is found",
    () => {
      const bodies = bodiesOf(root);
      expect(barFindings(bodies)).toEqual([]);
      const planted = new Map(bodies);
      planted.set("second_bar", {
        body: "SELECT count(*) >= 100 FROM public.desk_drafts WHERE mark IS NOT NULL;",
      });
      expect(barFindings(planted)).toEqual(["second_bar: holds 100"]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-DWR-4 the writer's calls are made by the writer alone, with the sources writerSources built; a planted second caller and a hand-made list are found",
    () => {
      const files = sourceFiles(root);
      expect(files.has(WRITER_FILE)).toBe(true);
      expect(sourceFindings(files)).toEqual([]);
      const planted = new Map([
        ["src/server/planted.ts", 'await aiCall("desk_write", { sources: mine }, o);'],
        [WRITER_FILE, 'const mine = []; await aiCall("desk_write", { sources: mine }, o);'],
      ]);
      expect(sourceFindings(planted)).toEqual([
        "src/server/planted.ts: calls desk_write",
        `${WRITER_FILE}: desk_write's sources are not writerSources'`,
      ]);
    },
    TREE_SCAN_MS,
  );

  it("CF-DWR-5 the check's answer has its three keys and the writer hands over on each no; a planted writer that reads two keys, and one that wants both noes, are found", () => {
    const keys = Object.keys(deskWriteCheckOutput.shape);
    const writer = readFileSync(join(root, WRITER_FILE), "utf8");
    expect(checkFindings(keys, writer)).toEqual([]);
    const condition = 'checked.value.supported !== "yes" || checked.value.responds !== "yes"';
    expect(writer).toContain(condition);
    const twoKeys = writer.replace(condition, 'checked.value.supported !== "yes"');
    expect(checkFindings(keys, twoKeys)).toEqual(["responds: the writer does not hand over"]);
    const both = writer.replace(condition, condition.replace("||", "&&"));
    expect(checkFindings(keys, both)).toEqual([
      "supported: the writer does not hand over",
      "responds: the writer does not hand over",
    ]);
    expect(checkFindings(["supported", "harm"], writer)).toEqual(["responds: not answered"]);
  });

  it("CF-DWR-6 the text recorded for a named whole Help answer is that source's own words; a planted writer that records the model's answer in that branch is found", () => {
    const writer = readFileSync(join(root, WRITER_FILE), "utf8");
    expect(wholeFindings(writer)).toEqual([]);
    const plant = (from: string, to: string) => {
      expect(writer).toContain(from);
      return wholeFindings(writer.replace(from, to));
    };
    expect(plant("text: ownWords", "text: written.value.answer")).toEqual([
      "text: written.value.answer is recorded for the whole answer",
    ]);
    expect(plant("const { ownWords } = whole;", "const ownWords = written.value.answer;")).toEqual([
      "ownWords: not taken from the whole answer",
    ]);
    expect(plant("if (whole !== null)", "if (false)")).toEqual(["branch: 0 for the whole answer"]);
    expect(plant("firstWhole(written", "other(written")).toEqual([
      "whole: not chosen by firstWhole",
    ]);
    const end = 'return { outcome: "ready", text: ownWords, sources: kindsAndKeys([whole]) };';
    expect(plant(end, "")).toEqual([
      "text: nothing recorded for the whole answer",
      "branch: falls through to the model's answer",
    ]);
    expect(plant("if (whole !== null)", `${end}\nif (whole !== null)`)).toEqual([
      "branch: an end is recorded before it",
    ]);
  });

  it(
    "CF-DWR-7 the record writes the person's letter only past a refusal that reads the draft's own_words; a planted body with no such condition, one that joins it by AND, one that refuses inside another branch and one that writes first are refused",
    () => {
      const bodies = bodiesOf(root);
      expect(letterFindings(bodies)).toEqual([]);
      const body = bodies.get(RECORD_FUNCTION)?.body ?? "";
      const plant = (from: string | RegExp, to: string) => {
        const planted = body.replace(from, to);
        expect(planted).not.toBe(body);
        return letterFindings(new Map([[RECORD_FUNCTION, { body: planted }]]));
      };
      const refused = [`${RECORD_FUNCTION}: the letter is written whatever own_words says`];
      expect(plant("OR NOT v_draft.own_words", "")).toEqual(refused);
      expect(plant("OR NOT v_draft.own_words", "AND NOT v_draft.own_words")).toEqual(refused);
      expect(
        plant(
          /IF v_draft\.case_id IS NULL[\s\S]*?END IF;/,
          "IF v_draft.tries > 1 THEN\n$&\nEND IF;",
        ),
      ).toEqual(refused);
      expect(
        plant(
          "IF v_draft.case_id IS NULL",
          "PERFORM public.case_letter_write(v_draft.case_id);\n$&",
        ),
      ).toEqual(refused);
    },
    TREE_SCAN_MS,
  );
});
