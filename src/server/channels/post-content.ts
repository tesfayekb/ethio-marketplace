import { z } from "zod";

import { adTranslationOf, type PublicListingDoc } from "@/features/ad-page/public-listing";
import { listingUrl } from "@/features/ad-page/address";
import { priceLine, storedUnitNoun } from "@/features/posting/price-line";
import { entityName, type EntityBundle } from "@/i18n/entity";
import { readWithValues, type Translate } from "@/i18n/read-with-values";
import { errorText } from "@/lib/error-text";
import { ownValue } from "@/lib/own-key";
import { signPublicPhotos } from "@/server/media/links";
import type { BotContent } from "@/server/telegram/bot";
import { anonymousClient } from "@/server/supabase/user-client";

/**
 * cursor-stage3-x3 (contract 5, ACT-007) — WHAT A POST OF OUR CHANNELS SAYS. A post is built from
 * the ad's PUBLIC document alone, the one a signed-out visitor reads (`public_listing`), and of it
 * only the keys named here (CF-SCH-1, scripts/conformance/site-channels.ts): its title or checked
 * translation, its price as the card prints it, its place's name, its cover photo and its public
 * address. Never a phone number, a seller's name or a contact.
 *
 * Written in the channel's own language; in a right-to-left language each line begins with the
 * right-to-left mark, so a line that starts with a number still reads from the right.
 */

/** The keys of the document a post may read; every other key is dropped as it is parsed. */
const Doc = z.object({
  public_id: z.string(),
  title: z.string(),
  is_sold: z.boolean(),
  price: z.object({
    mode: z.string(),
    amount: z.number().nullable(),
    currency: z.string().nullable(),
    period: z.string().nullable(),
    bp: z.number().nullable(),
    unit: z.string().nullable(),
    unit_text: z.string().nullable(),
    unit_label: z.object({ en: z.string(), am: z.string().nullable() }).nullable(),
  }),
  photos: z.array(z.object({ id: z.string(), paths: z.unknown() })),
  cover_photo_id: z.string().nullable(),
  places: z.object({
    location_id: z.string().nullable(),
    list: z.array(
      z.object({ id: z.string(), name_en: z.string(), name_am: z.string().nullable() }),
    ),
  }),
  // Checked by the one reader of an ad's translation, adTranslationOf.
  translation: z.custom<PublicListingDoc["translation"]>(() => true).optional(),
});

/** What of the document a post is made from. */
export type PostDoc = {
  publicId: string;
  /** The title the address is built from. */
  title: string;
  /** The title in the channel's language: the ad's checked translation, else the original. */
  shownTitle: string;
  sold: boolean;
  price: z.infer<typeof Doc>["price"];
  cover: { id: string; paths: unknown } | null;
  place: { id: string; nameEn: string; nameAm: string | null } | null;
};

export function postDocOf(answer: unknown, language: string): PostDoc {
  const doc = Doc.parse(answer);
  // adTranslationOf reads the translation alone.
  const translated = adTranslationOf(
    { translation: doc.translation } as PublicListingDoc,
    language,
  );
  const cover = doc.photos.find((photo) => photo.id === doc.cover_photo_id) ?? doc.photos[0];
  const place =
    doc.places.list.find((entry) => entry.id === doc.places.location_id) ?? doc.places.list[0];
  return {
    publicId: doc.public_id,
    title: doc.title,
    shownTitle: translated?.title ?? doc.title,
    sold: doc.is_sold,
    price: doc.price,
    cover: cover === undefined ? null : { id: cover.id, paths: cover.paths },
    place:
      place === undefined ? null : { id: place.id, nameEn: place.name_en, nameAm: place.name_am },
  };
}

/** The ad's public document for one language, or null when a visitor is not shown the ad. */
export async function readPostDoc(publicId: string, language: string): Promise<PostDoc | null> {
  const client = anonymousClient();
  if (client === null) throw new Error("channel-posts: the public client is not configured");
  const { data, error } = await client.rpc("public_listing", {
    p_public_id: publicId,
    p_language: language,
  });
  if (error) throw new Error(`public_listing: ${errorText(error.message)}`);
  return data === null ? null : postDocOf(data, language);
}

/** The cover's link for the service to fetch, or null: a post goes out without a photo. */
export async function postPhotoUrl(cover: PostDoc["cover"]): Promise<string | null> {
  if (cover === null) return null;
  const links = await signPublicPhotos([cover], ["card"]);
  return ownValue(links, cover.id)?.card ?? null;
}

export type PostWords = {
  language: string;
  dir: "ltr" | "rtl";
  words: Readonly<Record<string, string>>;
};

/** The words a post reads: its own, and the price line's. */
export const POST_WORDS = /^(mail\.|price\.|post\.price\.period\.|post\.review\.pricePer$)/;

const RLM = "\u200F";

function lines(said: PostWords, parts: readonly (string | null | undefined)[]): string {
  return parts
    .filter((part): part is string => typeof part === "string" && part.trim() !== "")
    .map((part) => (said.dir === "rtl" ? `${RLM}${part}` : part))
    .join("\n");
}

function translator(said: PostWords): Translate {
  const read = (key: string) => ownValue(said.words, key);
  return {
    t: (key) => read(key) ?? key,
    tv: (key, values) => readWithValues(key, values, said.language, read, read),
  };
}

function priceOf(price: PostDoc["price"], said: PostWords): string {
  const label = price.unit_label;
  const unit = storedUnitNoun(
    price.unit,
    price.unit_text,
    price.unit === null || label === null ? null : { [price.unit]: label },
    said.language,
  );
  return priceLine(
    {
      mode: price.mode,
      amount: price.amount,
      currency: price.currency,
      period: price.period,
      bp: price.bp,
      unit,
    },
    translator(said),
    "",
    said.language,
  );
}

/** The post as it stands now: the sold word first once the ad is sold, then the ad's own lines. */
export function composePost(
  doc: PostDoc,
  said: PostWords,
  names: EntityBundle["map"],
  origin: string,
): BotContent {
  const place =
    doc.place === null
      ? null
      : entityName("location", doc.place, { lang: said.language, map: names });
  const see = ownValue(said.words, "mail.channel.see");
  // A post with a nameless button is never sent: the run fails and gives its rows back.
  if (see === undefined) throw new Error("channel-posts: no word mail.channel.see");
  return {
    text: lines(said, [
      doc.sold ? ownValue(said.words, "mail.channel.sold") : null,
      doc.shownTitle,
      priceOf(doc.price, said),
      place,
    ]),
    button: {
      label: see,
      url: listingUrl(origin, doc.title, doc.publicId),
    },
  };
}

/** What an ad's post says where the service no longer lets the bot delete it: no link, no photo's words. */
export function gonePost(said: PostWords): BotContent {
  return { text: lines(said, [ownValue(said.words, "mail.channel.gone")]), button: null };
}
