import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { CHANNEL_DOORS, CONTENT_FILE, contentFindings, doorFindings } from "./site-channels";

/** cursor-stage3-x3 (contract 5) — CF-SCH: a post of our channels says what a visitor reads. */
describe("our channels' posts (CF-SCH)", () => {
  it("CF-SCH-1 a post's content is built from the ad's public document alone, by an allowed list of its keys; a planted contact key, a kept shape and another door are named", () => {
    const text = readFileSync(CONTENT_FILE, "utf8");
    expect(contentFindings(text)).toEqual([]);
    for (const file of Object.keys(CHANNEL_DOORS))
      expect(doorFindings(file, readFileSync(file, "utf8")), file).toEqual([]);

    const contact = text.replace("  is_sold: z.boolean(),\n", "$&  contact_phone: z.string(),\n");
    expect(contact).not.toBe(text);
    expect(contentFindings(contact)).toEqual(["a post reads the key contact_phone"]);
    const kept = text.replace("const Doc = z.object({", "const Doc = z.looseObject({");
    expect(contentFindings(kept)).toEqual(["a shape that keeps keys it does not name"]);
    expect(doorFindings(CONTENT_FILE, 'client.rpc("seller_contact", {});')).toEqual([
      `${CONTENT_FILE} calls seller_contact`,
    ]);
    expect(doorFindings(CONTENT_FILE, 'admin.from("profiles").select("phone");')).toEqual([
      `${CONTENT_FILE} reads a table`,
    ]);
  });
});
