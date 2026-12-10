import { describe, expect, it } from "vitest";

import { readKitFile } from "./kit-file";

const HEAD = "kind,source,target,note";

describe("the kit's file reader (LTI)", () => {
  it("KCSV-1 the header in any case and trimmed; every cell as the file holds it", () => {
    expect(
      readKitFile(` Kind , SOURCE,target ,Note\nterm,Scratch one,Scratch two,=SUM(A1)\n`),
    ).toEqual({
      ok: true,
      entries: [{ kind: "term", source: "Scratch one", target: "Scratch two", note: "=SUM(A1)" }],
    });
  });

  it("KCSV-2 quoted cells keep their commas and their line breaks", () => {
    expect(readKitFile(`${HEAD}\r\nterm,"a, b","line\none",""""\r\n`)).toEqual({
      ok: true,
      entries: [{ kind: "term", source: "a, b", target: "line\none", note: '"' }],
    });
  });

  it("KCSV-3 a byte-order mark and lines that hold nothing are dropped; places count the entries", () => {
    expect(readKitFile(`\uFEFF${HEAD}\n\nkeep,One,,\n,,,\nterm,Two,Deux,\n`)).toEqual({
      ok: true,
      entries: [
        { kind: "keep", source: "One", target: "", note: "" },
        { kind: "term", source: "Two", target: "Deux", note: "" },
      ],
    });
  });

  it("KCSV-4 the kind is trimmed and lowered; a missing cell is an empty text; a wrong kind is still sent", () => {
    expect(readKitFile(`${HEAD}\n TERM ,One\nWord,Two,x,y\n`)).toEqual({
      ok: true,
      entries: [
        { kind: "term", source: "One", target: "", note: "" },
        { kind: "word", source: "Two", target: "x", note: "y" },
      ],
    });
  });

  it("KCSV-5 a line of more than four cells refuses the file by its entry's number", () => {
    expect(readKitFile(`${HEAD}\nterm,a,b,c\n\nterm,a,b,c,d\n`)).toEqual({
      ok: false,
      reason: "tooManyCells",
      place: 2,
    });
  });

  it("KCSV-6 a wrong or missing header is badFile; a header alone is empty", () => {
    for (const text of [
      "",
      "key,translation\nx,y\n",
      "kind,source,target\nterm,a,b\n",
      "kind,source,target,note,extra\n",
    ])
      expect(readKitFile(text), text).toEqual({ ok: false, reason: "badFile" });
    expect(readKitFile(`${HEAD}\n\n`)).toEqual({ ok: false, reason: "empty" });
  });
});
