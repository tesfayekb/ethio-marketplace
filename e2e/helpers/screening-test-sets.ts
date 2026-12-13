import type { Json } from "../../src/integrations/supabase/types";
import { madePng } from "./photos";
import { rand } from "./posting";
import { SCRATCH_PREFIXES } from "./scratch";
import type { PipelineMarket } from "./screening-moves";
import { plantMarketDial, scratchMarket } from "./screening-paths";
import { adminClient } from "./users";

/**
 * CURSOR STAGE 2, PULL REQUEST B, PART 2 (B7) — THE TEST SETS' FIXTURES (SPT-1 to SPT-5).
 *
 * What a browser test needs beside the shared market and judge helpers to drive the test queue, and
 * nothing else (K1): a scratch market whose two pass marks are its own sealed rows (a run opens only on
 * sealed marks), items of harmless scratch text in the shape the staff door takes, a tag of letters that
 * is each test's own (the judge's script answers by it, so the script is content-keyed, never
 * order-keyed), the one set a market holds (the aim of the test claim), and a reader of the five
 * tables for one market (a refused call leaves them as they were).
 *
 * No item here is a real test item: a title is the tag and a role word; a description says it is a
 * scratch item; the expected outcome is the test's own plan for that scratch row. Every row made through
 * the doors belongs to a scratch market and goes with it (`destroyCountry` removes the market, and the
 * sets, items, photos, runs and run items go by their foreign keys). A site dial row is never written.
 */

/** The outcome a scratch item is planned to end with. */
export type TestExpected = "pass" | "refuse" | "hold";

/** A test photo as the staff door takes it: its display order, its type and its bytes as base64. */
export type TestPhoto = { order: number; mime: string; data: string };

/** One item as the staff door takes it. */
export type TestItem = {
  material: Json;
  expected: TestExpected;
  family: string;
  photos?: TestPhoto[];
};

/** The language of every scratch set: a real row of the site's languages, named and never written. */
export const SET_LANGUAGE = "en";

/**
 * A tag of letters, one for each test: the claim's cleaning and masking leave letters alone, so a title
 * made of it reaches the judge as it is (digits can be read as part of a number, so none is used).
 */
export function setTag(): string {
  return `spt${rand().replace(/[0-9]/g, "q")}`;
}

/** The bytes of the one test photo, made in memory: a real PNG (the door reads the first bytes of its type). */
export function testPhotoBytes(): Buffer {
  return madePng(8, 8);
}

/** The test photo of a display order as the staff door takes it. */
export function testPhoto(order: number): TestPhoto {
  return { order, mime: "image/png", data: testPhotoBytes().toString("base64") };
}

/**
 * A harmless scratch item: the tag and a role word as its title, one photo entry for each of `photos`
 * (true: doubted, and its bytes travel with the item; false: not doubted, none do).
 */
export function harmlessItem(
  tag: string,
  role: string,
  expected: TestExpected,
  photos: readonly boolean[] = [],
): TestItem {
  const entries = photos.map((doubted, index) => ({
    check: null,
    order: index + 1,
    doubted,
    card: null,
  }));
  return {
    material: {
      judge: {
        category: ["e2e scratch"],
        answers: {},
        title: `${tag} ${role}`,
        description: "e2e scratch item",
        price: {
          mode: "fixed",
          amount: 100,
          currency: "ETB",
          period: null,
          unit: null,
          unit_text: null,
        },
        place: null,
        photos: entries,
      },
    },
    expected,
    family: `${SCRATCH_PREFIXES.underscore}spt`,
    photos: photos.flatMap((doubted, index) => (doubted ? [testPhoto(index + 1)] : [])),
  };
}

/**
 * A scratch market whose two pass marks are its own sealed rows, so a set of it can be run. The site's
 * limits for the marks are zero to zero, so each row's number is the one the limits allow: a run of
 * this market decides nothing under a mark (no answer is lower than it).
 */
export async function sealedMarket(): Promise<PipelineMarket> {
  const market = await scratchMarket();
  const closed = { value: 0, floor: 0, ceiling: 0 };
  await plantMarketDial(market, "first.pass_mark.new", closed);
  await plantMarketDial(market, "second.pass_mark", closed);
  return market;
}

function fail(step: string, message: string): never {
  throw new Error(`[e2e:spt] ${step} failed: ${message}`);
}

/**
 * The id of the one set a scratch market holds: what a test that runs its own set aims the test claim
 * at (`p_set`, C1). A market with none, or with more than one, is a failure of the test's own setup.
 */
export async function onlySetOf(code: string): Promise<string> {
  const read = await adminClient()
    .from("screening_test_sets")
    .select("id")
    .eq("country_code", code);
  if (read.error) fail("reading the market's set", read.error.message);
  const [one, ...rest] = read.data;
  if (one === undefined || rest.length > 0) {
    fail("the market's set", `expected one set, found ${read.data.length}`);
  }
  return one.id;
}

/**
 * Every row of the test queue that belongs to a market, in one stable order: its sets, their items and
 * photos (the type and place of each, never the bytes), its runs and their items. A call a door refused
 * leaves this as it was.
 */
export async function testRowsOf(code: string) {
  const db = adminClient();
  const sets = await db
    .from("screening_test_sets")
    .select("*")
    .eq("country_code", code)
    .order("id");
  if (sets.error) fail("reading the sets", sets.error.message);
  const runs = await db
    .from("screening_test_runs")
    .select("*")
    .eq("country_code", code)
    .order("id");
  if (runs.error) fail("reading the runs", runs.error.message);
  const setIds = sets.data.map((row) => row.id);
  const runIds = runs.data.map((row) => row.id);
  const items =
    setIds.length === 0
      ? { data: [], error: null }
      : await db
          .from("screening_test_items")
          .select("*")
          .in("set_id", setIds)
          .order("set_id")
          .order("n");
  if (items.error) fail("reading the items", items.error.message);
  const photos =
    setIds.length === 0
      ? { data: [], error: null }
      : await db
          .from("screening_test_photos")
          .select("set_id, n, ord, mime")
          .in("set_id", setIds)
          .order("set_id")
          .order("n")
          .order("ord");
  if (photos.error) fail("reading the photos", photos.error.message);
  const runItems =
    runIds.length === 0
      ? { data: [], error: null }
      : await db
          .from("screening_test_run_items")
          .select("*")
          .in("run_id", runIds)
          .order("run_id")
          .order("n");
  if (runItems.error) fail("reading the run items", runItems.error.message);
  return {
    sets: sets.data,
    items: items.data,
    photos: photos.data,
    runs: runs.data,
    runItems: runItems.data,
  };
}
