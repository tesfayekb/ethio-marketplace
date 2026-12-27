import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "../../src/integrations/supabase/types";
import { userAssignedCodes } from "./country-slot";
import { removeMarketLegalChain } from "./legal-chain";

/**
 * INC-1475 (cursor stage 2 A4 Part F; stage 2 B4 Part D) — A SCRATCH MARKET'S ROWS GO BEFORE THE MARKET,
 * BY ONE REMOVER.
 *
 * A country's row is held in place by every key that names it and does not cascade (a market's
 * settings, texts, places, scoped roles, screening rows; an ad homed in it and what names the ad's
 * home), so a sweep that deletes a scratch country with one of them standing fails on the delete.
 * `removeScratchMarketRows` holds EVERY step in the order the keys demand, and the one table no key
 * holds the market by (`notices`, a staff notice's `country_code`, INC-1589); the callers keep only
 * their own guards, the close first, the country's own delete and the read after it: `destroyCountry`
 * (e2e/helpers/countries.ts, which `PipelineMarket.remove` and every spec's `afterEach` call), the stale
 * scratch-market reaper (e2e/global-setup.ts), the Feed bench's clean-up (scripts/feed-bench.ts) and
 * the screening pipeline's own spec. scripts/conformance/scratch-market-removal.test.ts (SMR-1 to
 * SMR-4) reads the migrations' keys and fails a table that holds a market and has neither a step
 * here (a delete from it) nor a line in its allowlist.
 *
 * It is pure: it imports only the client's type, the generated types, the user-assigned pool and the
 * legal chain's pure home (the helpers scripts already read, `e2e/helpers/legal-chain.ts`), takes the client of its caller (the reaper's is built from the
 * service key before any helper module has a client), and answers the first failure as a thrown error
 * naming the step (J3: a destroy that throws on failure).
 *
 * Only ever called on a USER-ASSIGNED code (the one guard every caller passes: a code outside the
 * scratch pool is refused here) — so every row it removes is a scratch row.
 *
 * A person's identity rows (`profiles`, `user_directory`, `alias_history`) are never removed by a
 * market's remover: the removal of the scratch user (`auth.admin.deleteUser`, e2e/global-teardown.ts)
 * runs first, and a row still homed in the market after the steps throws naming the user.
 *
 * The market's legal documents (`legal_documents`, with their versions and what names a version) are
 * removed by the chain's one pure home, `removeMarketLegalChain` (e2e/helpers/legal-chain.ts, which
 * holds every write of that chain: CF-HELPERS-14), called with this remover's own client; the census
 * counts that call as the table's step (SMR-5).
 */

type Db = SupabaseClient<Database>;
type Answer = { error: { message: string } | null };

/** A `.in(...)` list is cut into batches this long, so no request's URL passes the headers' limit (DEC-138). */
const BATCH = 100;

const batchesOf = <T>(values: readonly T[]): T[][] => {
  const batches: T[][] = [];
  for (let first = 0; first < values.length; first += BATCH)
    batches.push(values.slice(first, first + BATCH));
  return batches;
};

/** A place's depth: the deepest goes first, the market's anchor last. */
const PLACE_RANK: Record<string, number> = { sub_city: 0, city: 1, region: 2, country: 3 };

/** Removes every row that holds the scratch market `code`; answers how many places it removed. */
export async function removeScratchMarketRows(supabase: Db, code: string): Promise<number> {
  if (!userAssignedCodes().includes(code.toUpperCase()))
    throw new Error(`[e2e:l2b] refusing to remove the rows of ${code}`);
  const check = (step: string, answer: Answer) => {
    if (answer.error)
      throw new Error(
        `[e2e:l2b] removing the rows of ${code} failed at ${step}: ${answer.error.message}`,
      );
  };

  // An ad homed in the market, and what names the ad's home: the ad's own children first.
  check("saved ads", await supabase.from("saved_listings").delete().eq("home_country_code", code));
  check(
    "saved searches",
    await supabase.from("saved_searches").delete().eq("home_country_code", code),
  );
  check(
    "contact reveals",
    await supabase.from("contact_reveals").delete().eq("home_country_code", code),
  );
  check("reveal flags", await supabase.from("reveal_flags").delete().eq("home_country_code", code));
  check(
    "certifications",
    await supabase.from("listing_certifications").delete().eq("home_country_code", code),
  );
  check(
    "ad reports",
    await supabase.from("listing_reports").delete().eq("home_country_code", code),
  );
  check(
    "ad revisions",
    await supabase.from("listing_revisions").delete().eq("home_country_code", code),
  );
  check(
    "seller notices",
    await supabase.from("seller_notices").delete().eq("home_country_code", code),
  );
  // A message's or a question's screening job (`screening_jobs`, item kind `message` or `question`,
  // cursor-stage3-b2, cursor-stage3-x1): the job names its item by id alone (no key, no cascade), so it goes
  // with the items it names, before the conversations and the ads take them. Their VERDICTS go with the
  // items themselves, in the statement that deletes them (`screening_verdicts_gone`, INC-1674).
  const messages = await supabase.from("messages").select("id").eq("country_code", code);
  check("reading the messages", messages);
  for (const ids of batchesOf((messages.data ?? []).map((row) => row.id)))
    check(
      "message jobs",
      await supabase.from("screening_jobs").delete().eq("item_kind", "message").in("item_id", ids),
    );
  const questions = await supabase.from("listing_questions").select("id").eq("country_code", code);
  check("reading the questions", questions);
  for (const ids of batchesOf((questions.data ?? []).map((row) => row.id)))
    check(
      "question jobs",
      await supabase.from("screening_jobs").delete().eq("item_kind", "question").in("item_id", ids),
    );
  // A conversation about an ad placed in the market (`conversations.country_code`, DEC-661): its party
  // rows and its messages go with it by cascade, and the ad's own delete would take it as well.
  check("conversations", await supabase.from("conversations").delete().eq("country_code", code));
  check("the ads", await supabase.from("listings").delete().eq("home_country_code", code));
  // A seller's places name the market's places, so they go before them.
  check(
    "seller places",
    await supabase.from("seller_places").delete().eq("home_country_code", code),
  );

  // The market's legal documents with their chain (acceptances and notices by version, versions,
  // documents), by the chain's one home; then what names the market in its legal texts by its code.
  await removeMarketLegalChain(supabase, "l2b", code);
  check(
    "legal acceptances",
    await supabase.from("legal_acceptances").delete().eq("home_country_code", code),
  );
  check(
    "legal notices",
    await supabase.from("legal_notices").delete().eq("home_country_code", code),
  );
  check(
    "legal reviews",
    await supabase.from("legal_reviews").delete().eq("home_country_code", code),
  );

  // The market's protected names, after the handles that name them.
  const names = await supabase.from("protected_names").select("id").eq("country_code", code);
  check("reading the protected names", names);
  for (const ids of batchesOf((names.data ?? []).map((row) => row.id))) {
    check(
      "protected handles",
      await supabase.from("protected_handles").delete().in("name_id", ids),
    );
    check(
      "protected Amharic handles",
      await supabase.from("protected_handles_am").delete().in("name_id", ids),
    );
  }
  check(
    "protected names",
    await supabase.from("protected_names").delete().eq("country_code", code),
  );

  // The market's places, deepest first, each with its translations (the anchor last).
  const places = await supabase.from("locations").select("id, level").eq("country_code", code);
  check("listing the places", places);
  const ordered = [...(places.data ?? [])].sort(
    (a, b) => (PLACE_RANK[a.level] ?? 9) - (PLACE_RANK[b.level] ?? 9),
  );
  for (const place of ordered) {
    check(
      `translations of ${place.level} ${place.id}`,
      await supabase
        .from("entity_translations")
        .delete()
        .eq("entity_type", "location")
        .eq("entity_id", place.id),
    );
    check(
      `place ${place.level} ${place.id}`,
      await supabase.from("locations").delete().eq("id", place.id),
    );
  }

  // The rail order, the roles scoped to the market, and the market's own settings.
  check("rail order", await supabase.from("country_root_order").delete().eq("country_code", code));
  check("scoped roles", await supabase.from("user_roles").delete().eq("scope_country", code));
  check(
    "category exclusions",
    await supabase.from("category_country_exclusions").delete().eq("country_code", code),
  );
  check(
    "level overrides",
    await supabase.from("level_overrides").delete().eq("country_code", code),
  );
  check("package prices", await supabase.from("package_prices").delete().eq("country_code", code));
  check(
    "market settings",
    await supabase.from("market_settings").delete().eq("country_code", code),
  );

  // The screening rows: its appeals (an appeal names the market its ad was homed in), policy codes, dials.
  check(
    "screening appeals",
    await supabase.from("screening_appeals").delete().eq("home_country_code", code),
  );
  check(
    "screening policy codes",
    await supabase.from("screening_policy").delete().eq("country_code", code),
  );
  check(
    "screening dial rows",
    await supabase.from("screening_dials").delete().eq("country_code", code),
  );

  // The market's staff notices (`notices.country_code`, no person): no key holds the market, so the census
  // above never names them, and they would stay until the 180-day prune (INC-1589).
  check("staff notices", await supabase.from("notices").delete().eq("country_code", code));

  // A person homed in the market is the scratch user's helper's to remove first: named, never deleted here.
  const homed = [
    [
      "profiles",
      await supabase.from("profiles").select("user_id").eq("home_country_code", code).limit(1),
    ],
    [
      "user_directory",
      await supabase
        .from("user_directory")
        .select("user_id")
        .eq("home_country_code", code)
        .limit(1),
    ],
    [
      "alias_history",
      await supabase.from("alias_history").select("user_id").eq("home_country_code", code).limit(1),
    ],
  ] as const;
  for (const [table, left] of homed) {
    check(`reading ${table}`, left);
    const person = left.data?.[0]?.user_id;
    if (person !== undefined)
      throw new Error(
        `[e2e:l2b] removing the rows of ${code} failed at ${table}: the user ${person} is still homed in the market (remove the scratch user first)`,
      );
  }
  return ordered.length;
}
