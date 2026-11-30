import { describe, expect, it } from "vitest";

import { join } from "node:path";

import { readPlacedAllowlist, TREE_SCAN_MS } from "./kit";
import { replayDdl, schemaState } from "./schema-state";
import {
  DELETERS,
  deleteCalls,
  deleterFindings,
  sourceFiles,
  triggerProblems,
} from "./storage-delete";

/**
 * Cursor bundle C2b, Part F (INC-1167) — A STORED FILE'S LIFETIME. One deleter (the storage-purge job),
 * one way a file is queued (the trigger on listing_photos). Each rule is proven on a planted bypass
 * through the same functions.
 */

const TRIGGER =
  "CREATE TRIGGER listing_photos_files_queue AFTER DELETE ON public.listing_photos FOR EACH ROW EXECUTE FUNCTION public.listing_photo_files_queue();";
const state = (sql: string) => replayDdl([{ file: "x.sql", sql }]);

describe("a stored file's lifetime (Cursor bundle C2b, Part F)", () => {
  it(
    "CF-STORAGE-DELETE-1 the tree: no file outside the job deletes a stored file, and the trigger exists on listing_photos",
    () => {
      const found = deleterFindings(sourceFiles(process.cwd()));
      const allowed = readPlacedAllowlist(
        join(process.cwd(), "scripts/conformance/storage-delete-allowlist.txt"),
        found,
        { permanent: true },
      );
      expect(found.filter((place) => !allowed.has(place))).toEqual([]);
      expect(triggerProblems(schemaState(process.cwd()))).toEqual([]);
      // The census is not blind: the deleters are the job and the adapter, and both call.
      const files = sourceFiles(process.cwd());
      for (const file of DELETERS)
        expect(deleteCalls(file, files.get(file) ?? "").length).toBeGreaterThan(0);
    },
    TREE_SCAN_MS,
  );

  it("CF-STORAGE-DELETE-2 a route that calls deleteObject, or the storage API's remove, is named; the deleters are not", () => {
    const route = [
      'import { deleteObject } from "@/server/media/storage";',
      "export async function handler(admin: Client) {",
      "  await deleteObject(admin, 'p', 'k');",
      "  await admin.storage.from('listing-photos').remove(['k']);",
      "}",
    ].join("\n");
    expect(deleteCalls("src/routes/api/x.ts", route)).toEqual([3, 4]);
    expect(
      deleterFindings(
        new Map([
          ["src/routes/api/x.ts", route],
          ["src/server/jobs/storage-purge.ts", route],
          ["src/lib/other.ts", "const list = new Set<string>(); list.remove('k');"],
        ]),
      ),
    ).toEqual(["src/routes/api/x.ts:3", "src/routes/api/x.ts:4"]);
  });

  it("CF-STORAGE-DELETE-3 the trigger: absent, on another table, running another function or not after the delete is named", () => {
    expect(triggerProblems(state(TRIGGER))).toEqual([]);
    expect(triggerProblems(state(""))).toEqual([
      "no trigger on listing_photos runs listing_photo_files_queue",
    ]);
    expect(
      triggerProblems(state(TRIGGER.replace("ON public.listing_photos", "ON public.listings"))),
    ).toEqual(["no trigger on listing_photos runs listing_photo_files_queue"]);
    expect(triggerProblems(state(TRIGGER.replace("AFTER DELETE", "BEFORE DELETE")))).toEqual([
      "the trigger listing_photos_files_queue is not AFTER DELETE",
    ]);
    expect(
      triggerProblems(
        state(`${TRIGGER}\nDROP TRIGGER listing_photos_files_queue ON public.listing_photos;`),
      ),
    ).toEqual(["no trigger on listing_photos runs listing_photo_files_queue"]);
  });
});
