import { useCallback, useContext, useEffect, useState } from "react";

import { readAreaCookie, useOpenMarkets } from "@/components/shell/location-data";
import { CategoryMarketContext } from "@/features/categories/category-tree";
import { readerFailure } from "@/lib/reader-failure";

import type { PlaceSources } from "./place-sources";
import { readPlaceFacts, readSellerIdentity } from "./posting-service";

/**
 * THE FORM'S MARKET, ONE FUNCTION (lane LWM; the operator, 23 Dec: "if a user posts an ad, everything
 * they should see should be from what they are advertising to"). Every list the form offers and every
 * {country} it writes follow this one answer, for every step.
 */
export interface PostingMarketSources {
  /** The country of the ad's own first place: it outranks everything. */
  place: string | null;
  /** The country the seller chose on the category step. */
  chosen: string | null;
  /** The country of the place an invite named (D119). */
  invite: string | null;
  /** The country of the seller's saved shop, else of the last ad's places. */
  last: string | null;
  /** The area saved on the site. */
  area: string | null;
  /** The connection's guess. */
  guess: string | null;
  /** The seller's CONFIRMED home country, last. */
  home: string | null;
}

export interface PostingMarket {
  /** The country the words name, or null (they say "your country"). */
  country: string | null;
  /** The market whose lists the form offers, or null for every market's. */
  market: string | null;
}

/**
 * The first source that names a country decides. The ad's own place counts as it stands; every other
 * source must be an open market, except that DEC-094's two (the area and the confirmed home) still
 * name a country in the words when their market is not open.
 */
export function postingMarket(
  sources: PostingMarketSources,
  open: readonly string[],
): PostingMarket {
  const named = (code: string | null): code is string => code !== null && code !== "";
  if (named(sources.place)) return { country: sources.place, market: sources.place };
  const order = [
    sources.chosen,
    sources.invite,
    sources.last,
    sources.area,
    sources.guess,
    sources.home,
  ].map((code) => code?.toUpperCase() ?? null);
  const market = order.find((code): code is string => named(code) && open.includes(code)) ?? null;
  const words = [sources.area, sources.home].find(named) ?? null;
  return { country: market ?? words, market };
}

/** The choice of the category step, kept in this browser with the draft it was made for. */
const CHOSEN_KEY = "ethio.post.market";
const CHOSEN_SHAPE = /^([0-9a-f-]{36}):([A-Z]{2})$/;

export function keptMarket(listingId: string | null): string | null {
  if (listingId === null) return null;
  try {
    const kept = CHOSEN_SHAPE.exec(window.localStorage.getItem(CHOSEN_KEY) ?? "");
    return kept !== null && kept[1] === listingId ? (kept[2] ?? null) : null;
  } catch {
    // Storage that refuses (a private window) is not an error: the choice lasts for the visit.
    return null;
  }
}

function keepMarket(listingId: string, code: string): void {
  try {
    window.localStorage.setItem(CHOSEN_KEY, `${listingId}:${code}`);
  } catch {
    // As above.
  }
}

export interface FormMarket {
  /** The country the words name. */
  country: string | null;
  /** The market of the lists: null for every market's, undefined while nothing is known yet. */
  market: string | null | undefined;
  /** False while a source is still read: until then the lists are the page's own market's. */
  settled: boolean;
  /** The ad's own place decides, so the category step offers no other country. */
  fixed: boolean;
  /** What the seller chose on the category step, or null. */
  chosen: string | null;
  choose: (code: string) => void;
  /** A source that could not be read (the country may be another than the one named); null otherwise. */
  failure: unknown;
  /** Reads the failed source again. */
  retry: () => void;
}

type Pending<T> = T | undefined;

/**
 * The form's market, for the wizard. A source is read only when no source before it has decided, so
 * an ad with a place reads none of them; while they are read the lists on screen are the page's own
 * market's, so the category step never waits for its first list.
 */
export function useFormMarket(input: {
  /** The draft, the session and the place's country have answered. */
  ready: boolean;
  place: string | null;
  listingId: string | null;
  invitePlaceId: string | null;
  /** A new ad: an ad being edited takes no invite and no last ad. */
  fresh: boolean;
  sources: PlaceSources;
}): FormMarket {
  const { ready, place, listingId, invitePlaceId, fresh, sources } = input;
  const page = useContext(CategoryMarketContext);
  const { markets, isLoading: marketsLoading } = useOpenMarkets();
  const open = markets.map((market) => market.code);
  const isOpen = (code: Pending<string | null>) =>
    typeof code === "string" && open.includes(code.toUpperCase());

  const [pick, setPick] = useState<string | null>(null);
  const chosen = pick ?? keptMarket(listingId);
  const choose = useCallback((code: string) => setPick(code), []);
  useEffect(() => {
    if (pick !== null && listingId !== null) keepMarket(listingId, pick);
  }, [pick, listingId]);

  const area = readAreaCookie()?.country ?? null;
  const [invite, setInvite] = useState<Pending<string | null>>(undefined);
  const [last, setLast] = useState<Pending<string | null>>(undefined);
  const [guess, setGuess] = useState<Pending<string | null>>(undefined);
  const [home, setHome] = useState<Pending<string | null>>(undefined);

  /** What failed last; the source then counts as naming no country, and the step says so. */
  const [failure, setFailure] = useState<unknown>(null);
  const retry = useCallback(() => {
    setFailure(null);
    setLast(undefined);
    setGuess(undefined);
    setHome(undefined);
  }, []);

  const judged = ready && !marketsLoading;
  // Each step of the chain is read once the one before it has answered without deciding.
  const afterPlace = judged && place === null && !isOpen(chosen);
  const needInvite = afterPlace && fresh && invitePlaceId !== null;
  const afterInvite = afterPlace && (!needInvite || (invite !== undefined && !isOpen(invite)));
  const needLast = afterInvite && fresh;
  const afterLast = afterInvite && (!needLast || (last !== undefined && !isOpen(last)));
  const afterArea = afterLast && !isOpen(area);
  const needGuess = afterArea && typeof page !== "string";
  const guessed = typeof page === "string" ? page : guess;
  const afterGuess = afterArea && guessed !== undefined && !isOpen(guessed);
  // DEC-094 — the saved area names the country in the words even where its market is not open.
  const needHome = afterGuess && area === null;
  const settled =
    judged &&
    (!afterGuess || !needHome || home !== undefined) &&
    (!needInvite || invite !== undefined) &&
    (!needLast || last !== undefined) &&
    (!needGuess || guess !== undefined);

  useEffect(() => {
    if (!needInvite || invite !== undefined || invitePlaceId === null) return;
    let cancelled = false;
    void readPlaceFacts([invitePlaceId]).then((facts) => {
      if (cancelled) return;
      const found = facts?.find((fact) => fact.id === invitePlaceId && fact.active);
      setInvite(found?.country ?? null);
    });
    return () => {
      cancelled = true;
    };
  }, [needInvite, invite, invitePlaceId]);
  useEffect(() => {
    if (!needLast || last !== undefined) return;
    let cancelled = false;
    void sources.places.ask().then((found) => {
      if (cancelled) return;
      if (found.failure !== null) setFailure(found.failure);
      setLast(found.last?.country ?? null);
    });
    return () => {
      cancelled = true;
    };
  }, [needLast, last, sources]);
  useEffect(() => {
    if (!needGuess || guess !== undefined) return;
    let cancelled = false;
    sources.guess.ask().then(
      (found) => {
        if (!cancelled) setGuess(found.country);
      },
      (error: unknown) => {
        console.error("[client-error] place guess", readerFailure(error).class);
        if (cancelled) return;
        setFailure(error);
        setGuess(null);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [needGuess, guess, sources]);
  /**
   * PW-129/PW-134 — the identity is read only when nothing else names a country, so a draft whose
   * place names one makes no identity read of its own (the contact step's stays the only one).
   */
  useEffect(() => {
    if (!needHome || home !== undefined) return;
    let cancelled = false;
    void readSellerIdentity()
      .then((identity) => {
        if (cancelled) return;
        setHome(identity?.homeCountryConfirmed === true ? identity.homeCountryCode : null);
      })
      .catch((error: unknown) => {
        console.error("[client-error] seller identity", readerFailure(error).class);
        if (cancelled) return;
        setFailure(error);
        setHome(null);
      });
    return () => {
      cancelled = true;
    };
  }, [needHome, home]);

  const answer = postingMarket(
    {
      place,
      chosen,
      invite: invite ?? null,
      last: last ?? null,
      area,
      guess: guessed ?? null,
      home: home ?? null,
    },
    open,
  );
  return {
    country: answer.country,
    market: place !== null || settled ? answer.market : isOpen(chosen) ? chosen : page,
    settled: place !== null || settled,
    fixed: place !== null,
    chosen,
    choose,
    failure: place === null && !isOpen(chosen) ? failure : null,
    retry,
  };
}
