import { readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { TREE_SCAN_MS, walkFiles } from "../conformance/kit";
import { literalRefusals, unreadRefusal } from "./refusals";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

// The source text of a pattern that takes a code from a refusal call: `door_refuse\s*\(\s*'(` or its `door_refused` twin.
const OWN_READER = /door_refused?\\s\*\\\(\\s\*'\(/;

describe("the one reader of a body's literal refusals (cursor-s5-c2 ruling 2, INC-1903)", () => {
  it("REF-1 a raised refusal is read with its detail, in the body's order", () => {
    const body =
      "IF a THEN PERFORM public.door_refuse('badValue', 'reason'); END IF; PERFORM public.door_refuse( 'notSignedIn' );";
    expect(literalRefusals(body)).toEqual([
      { code: "badValue", detail: "reason", form: "raise" },
      { code: "notSignedIn", detail: null, form: "raise" },
    ]);
  });

  it("REF-2 a door's own returned refusal is a code of its body; the shell's SQLERRM is none", () => {
    const body = [
      "IF v_paused THEN RETURN public.door_refused('edit_my_listing', 'revise', 'paused:posting'); END IF;",
      "IF b THEN RETURN door_refused('a_door', NULL, 'tooMany'); END IF;",
      "PERFORM public.door_refuse('badShape', 'price_amount');",
      "EXCEPTION WHEN SQLSTATE 'P0D01' THEN RETURN public.door_refused('edit_my_listing', 'revise', SQLERRM);",
    ].join("\n");
    expect(literalRefusals(body)).toEqual([
      { code: "paused", detail: "posting", form: "return" },
      { code: "tooMany", detail: null, form: "return" },
      { code: "badShape", detail: "price_amount", form: "raise" },
    ]);
  });

  it("REF-3 a refusal whose code is no literal is unread; the shell's SQLERRM and a written signature are not", () => {
    expect(unreadRefusal("PERFORM public.door_refuse(v_code);")).toBe(true);
    expect(unreadRefusal("RETURN public.door_refused('a_door', NULL, v_code || ':x');")).toBe(true);
    expect(unreadRefusal("RETURN public.door_refused('a_door', v_dial, v_code);")).toBe(true);
    expect(unreadRefusal("RETURN public.door_refused('a_door', 'draft', SQLERRM);")).toBe(false);
    expect(unreadRefusal("RETURN public.door_refused('a_door', NULL,  SQLERRM);")).toBe(false);
    expect(unreadRefusal("RETURN public.door_refused('a_door', 'draft', 'paused:posting');")).toBe(
      false,
    );
    expect(unreadRefusal("to_regprocedure('public.door_refused(text,text,text)')")).toBe(false);
  });

  it(
    "REF-4 no script under scripts/ takes a refusal's code by a pattern of its own",
    () => {
      const own = new Set(["scripts/doors/refusals.ts", "scripts/doors/refusals.test.ts"]);
      const readers = walkFiles([join(ROOT, "scripts")], { ext: ["ts"] })
        .map((path) => relative(ROOT, path))
        .filter(
          (path) => !own.has(path) && OWN_READER.test(readFileSync(join(ROOT, path), "utf8")),
        );
      expect(readers).toEqual([]);
      // The census sees a reader of its own: the two forms it replaced.
      expect(OWN_READER.test(String.raw`/\bdoor_refuse\s*\(\s*'([A-Za-z]+)'/g`)).toBe(true);
      expect(OWN_READER.test(String.raw`/\bdoor_refused\s*\(\s*'([^']*)'/g`)).toBe(true);
    },
    TREE_SCAN_MS,
  );
});
