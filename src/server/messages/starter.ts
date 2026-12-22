import { z } from "zod";

import { shapeEntityBundle } from "@/i18n/bundle";
import { shippedCatalogues } from "@/i18n/compiled-catalog";
import type { EntityBundleMap } from "@/i18n/entity";
import type { StarterKey } from "@/lib/schemas/messages";
import { uuid } from "@/lib/schemas/primitives";
import type { Admin } from "@/server/jobs/job-core";
import { log } from "@/server/log";
import { wordsReader } from "@/server/mail/mail-words";
import { anonymousClient } from "@/server/supabase/user-client";

import { ANSWER_WORD, composeAnswer, type AnswerFacts, type Place } from "./auto-answer";

/**
 * cursor-stage3-x1b (contract 3, INC-1698) — THE STARTER'S ANSWER, READ AND
 * STORED. The send core calls this once the buyer's first message is stored.
 *
 * The facts come from the ad page's own public read (`public_listing`, as a
 * visitor), so the answer can say nothing the ad does not publish; the schema
 * below takes no pin, street or directions from it. The words and the place
 * names are the ad's market's language over the base language. The answer is
 * stored by `message_starter_answer`, which stores it once per starter.
 *
 * A failed read or an answer out of shape THROWS: the send core logs it and the
 * buyer's message stands. A refusal of the store is logged by its code.
 */

const PlaceRow = z.object({
  id: uuid,
  name_en: z.string(),
  name_am: z.string().nullable(),
  level: z.string(),
});

const PublicAd = z.object({
  status: z.string(),
  sold_word: z.enum(["sold", "rented", "filled"]).nullable(),
  reserved: z.boolean(),
  price: z.object({ negotiable: z.boolean() }),
  places: z.object({
    location_id: uuid.nullable(),
    list: z.array(PlaceRow.extend({ path: z.array(PlaceRow).optional() })),
  }),
});

const ConversationMarket = z.object({ country_code: z.string() });
const MarketLanguage = z.object({ default_language: z.string().nullable() }).nullable();
const StarterAnswer = z.object({ ok: z.boolean(), code: z.string().optional() });
const Bundle = z.record(z.string(), z.unknown());

const toPlace = (row: z.infer<typeof PlaceRow>): Place => ({
  id: row.id,
  nameEn: row.name_en,
  nameAm: row.name_am,
});

/** The city and area of the ad's primary place: a sub city is an area of its city. */
function placesOf(ad: z.infer<typeof PublicAd>): Pick<AnswerFacts, "city" | "area"> {
  const { list, location_id: primaryId } = ad.places;
  const primary = list.find((row) => row.id === primaryId) ?? list[0];
  if (primary === undefined) return { city: null, area: null };
  if (primary.level !== "sub_city") return { city: toPlace(primary), area: null };
  const city = primary.path?.find((row) => row.level === "city");
  return { city: city === undefined ? null : toPlace(city), area: toPlace(primary) };
}

function visitorClient() {
  const visitor = anonymousClient();
  if (visitor === null) throw new Error("starter: the server has no public client");
  return visitor;
}

async function factsOf(listing: string): Promise<AnswerFacts | null> {
  const { data, error } = await visitorClient().rpc("public_listing", { p_public_id: listing });
  if (error) throw new Error(`public_listing: ${error.message}`);
  if (data === null) return null;
  const ad = PublicAd.safeParse(data);
  if (!ad.success) throw new Error("public_listing: answer out of shape");
  return {
    status: ad.data.status,
    soldWord: ad.data.sold_word,
    reserved: ad.data.reserved,
    negotiable: ad.data.price.negotiable,
    ...placesOf(ad.data),
  };
}

/** The default language of the conversation's market; null is the base language. */
async function marketLanguageOf(service: Admin, conversation: string): Promise<string | null> {
  const found = await service
    .from("conversations")
    .select("country_code")
    .eq("id", conversation)
    .maybeSingle();
  if (found.error) throw new Error(`conversations: ${found.error.message}`);
  const place = ConversationMarket.safeParse(found.data);
  if (!place.success) throw new Error("conversations: answer out of shape");
  const market = await service
    .from("markets")
    .select("default_language")
    .eq("country_code", place.data.country_code)
    .maybeSingle();
  if (market.error) throw new Error(`markets: ${market.error.message}`);
  const row = MarketLanguage.safeParse(market.data);
  if (!row.success) throw new Error("markets: answer out of shape");
  return row.data?.default_language ?? null;
}

/**
 * The approved names in one language, through the entity bundle's door. An empty
 * bundle is the usual answer for the base language, whose names are the places'
 * own columns, so each place keeps those (D3, as on the screens).
 */
async function namesIn(language: string): Promise<EntityBundleMap> {
  const { data, error } = await visitorClient().rpc("get_entity_bundle", { p_lang: language });
  if (error) throw new Error(`get_entity_bundle: ${error.message}`);
  const answer = Bundle.safeParse(data);
  if (!answer.success) throw new Error("get_entity_bundle: answer out of shape");
  return shapeEntityBundle(answer.data).bundle ?? {};
}

export type StarterCall = {
  /** The conversation the buyer's first message opened. */
  conversation: string;
  /** The public id of its ad. */
  listing: string;
  starter: StarterKey;
};

export async function answerStarter(service: Admin, call: StarterCall): Promise<void> {
  const facts = await factsOf(call.listing);
  if (facts === null) {
    log.warn("[starter] no answer: the ad is not public");
    return;
  }
  const marketLanguage = await marketLanguageOf(service, call.conversation);
  const reader = wordsReader(service, shippedCatalogues, ANSWER_WORD);
  const { code, words } =
    marketLanguage === null ? await reader.base() : await reader.language(marketLanguage);
  const names = call.starter === "where_is_it" ? await namesIn(code) : {};
  const entities = { lang: code, map: names };
  const text = composeAnswer(call.starter, facts, words, entities);
  if (text === null) {
    log.warn(`[starter] no answer: nothing to say for ${call.starter} in ${code}`);
    return;
  }
  const { data, error } = await service.rpc("message_starter_answer", {
    p_conversation: call.conversation,
    p_starter: call.starter,
    p_answer: text,
  });
  if (error) throw new Error(`message_starter_answer: ${error.message}`);
  const answer = StarterAnswer.safeParse(data);
  if (!answer.success) throw new Error("message_starter_answer: answer out of shape");
  if (!answer.data.ok) log.warn(`[starter] refused: ${answer.data.code ?? "no code"}`);
}
