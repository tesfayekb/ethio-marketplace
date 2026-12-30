import type { GuessFacts } from "@/components/shell/location-data";
import { readerFailure } from "@/lib/reader-failure";
import { callRoute, routeFailure } from "@/lib/route-client";

import {
  readLastListingPlaces,
  readSellerPlace,
  sellerPlaceAsLast,
  type LastPlaces,
  type SellerPlace,
} from "./posting-service";

/**
 * WHERE THE SELLER POSTS FROM, READ ONCE FOR THE WHOLE FORM (lane LWM). The form's market
 * (form-market.ts) needs the country of the seller's saved shop or last ad on the category step;
 * the place step needs the same answers for its prefill. Both read them here.
 */
export interface SellerPlaces {
  /** Bundle 4 step 18 — the saved shop or office, or null for none (or a failed read, logged). */
  place: SellerPlace | null;
  /** The saved shop or office first, else the last ad's places (W6b-1 R4). */
  last: LastPlaces | null;
  /** What failed on the way, for the screen that says so; null when every read answered. */
  failure: unknown;
}

export async function readSellerPlaces(listingId: string | null): Promise<SellerPlaces> {
  let place: SellerPlace | null = null;
  let last: LastPlaces | null = null;
  let failure: unknown = null;
  try {
    place = await readSellerPlace();
    if (place !== null) last = await sellerPlaceAsLast(place);
  } catch (error) {
    console.error("[seller-place] read failed", error);
    failure = error;
  }
  // INC-1257 — a failed last-post read is no prefill: one line, the step is never held.
  if (last === null) {
    try {
      last = await readLastListingPlaces(listingId);
    } catch (error) {
      console.error("[client-error] last post places", readerFailure(error).class);
      failure = error;
    }
  }
  return { place, last, failure };
}

/** The connection's guess (`/api/geo`, DEC-068). It throws its failure: each caller says what it does without one. */
export async function readGuess(): Promise<GuessFacts> {
  const answer = await callRoute("/api/geo", { auth: "none" });
  if (answer.kind !== "answered" || !answer.ok || answer.payload === null) {
    throw await routeFailure(answer);
  }
  const payload = answer.payload;
  const num = (key: string) =>
    typeof payload[key] === "number" && Number.isFinite(payload[key]) ? Number(payload[key]) : null;
  return {
    country: typeof payload["country"] === "string" ? payload["country"] : null,
    regionCode: typeof payload["regionCode"] === "string" ? payload["regionCode"] : null,
    city: typeof payload["city"] === "string" ? payload["city"] : null,
    lat: num("lat"),
    lng: num("lng"),
  };
}

/** One answer asked for early and handed over once: a later visit to the place step reads afresh. */
interface HandedOver<T> {
  /** The early ask; a second one after a failure reads again. */
  ask: () => Promise<T>;
  take: () => Promise<T>;
}

function handedOver<T>(
  read: () => Promise<T>,
  failed: (answer: T) => boolean = () => false,
): HandedOver<T> {
  let held: Promise<T> | null = null;
  return {
    ask: () => {
      if (held !== null) return held;
      const asked = read();
      held = asked;
      const drop = () => {
        if (held === asked) held = null;
      };
      asked.then((answer) => {
        if (failed(answer)) drop();
      }, drop);
      return asked;
    },
    take: () => {
      const answer = held ?? read();
      held = null;
      return answer;
    },
  };
}

export interface PlaceSources {
  places: HandedOver<SellerPlaces>;
  guess: HandedOver<GuessFacts>;
}

export function createPlaceSources(listingId: string | null): PlaceSources {
  return {
    places: handedOver(
      () => readSellerPlaces(listingId),
      (answer) => answer.failure !== null,
    ),
    guess: handedOver(readGuess),
  };
}
