import { LoadingState } from "@/components/ui/loading-state";
import { collatorFor } from "@/lib/reader-locale";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import { readAreaCookie, useOpenMarkets } from "@/components/shell/location-data";
import { Check } from "lucide-react";

import { useI18n } from "@/i18n";
import { entityName } from "@/i18n/entity";
import { ReaderError, readerFailure, type ReaderFailure } from "@/lib/reader-failure";
import type { MessageKey } from "@/i18n";

import { Field } from "./field";
import { controlClass } from "@/components/forms/control-class";
import { PhoneNumberField } from "./phone-number-field";
import {
  CHANNELS,
  channelOf,
  PREFERRED_MESSAGES,
  preferredOf,
  sameChannels,
  withPreferred,
  type Channel,
  type Preferred,
} from "./same-channels";
import { StepWhoPreferred } from "./step-who-preferred";
import { loadPhoneLib, type PhoneLib } from "./phone-parse";
import { ALIAS_RULE_REASON, NON_LATIN_RE, aliasRuleLocal } from "./alias-rules";
import {
  changeHomeCountry,
  checkAlias as checkAliasDoor,
  readCountries,
  readLastListingContact,
  readSellerIdentity,
  readSellerLine,
  saveIdentity,
  suggestAliases,
  type CountryRow,
  type SellerIdentity,
  type SellerLineFacts,
} from "./posting-service";
import { draftRefusalText, fill, refusalFor } from "./refusal-text";
import type { Refusal } from "./types";
import { checkChannel, normalizeTelegram } from "./validate";
import { dateFormatter } from "@/lib/format";
import { logOnDemandFailure, refreshPage } from "@/lib/on-demand-failure";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { FailureNotice } from "@/components/shell/failure-notice";

/**
 * U6-C2b — STEP 7: WHO IS SELLING, AND HOW A BUYER REACHES THEM (spec §4 B2).
 *
 * FOUR DECISIONS CARRY THIS SCREEN.
 *
 *  1 A SELLER IS ASKED ONCE. The identity lives on the PROFILE, not on the
 *    listing: a seller who has posted before sees what is stored and CONFIRMS it,
 *    with one "change these" for the rare correction. Nothing is re-typed.
 *  2 THE ALIAS IS THE DOOR'S ANSWER, NOT THE SCREEN'S. The shape
 *    (`^[a-z0-9_]{3,30}$`) is mirrored here so a plainly wrong alias costs no
 *    round trip, but whether an alias is FREE — case-insensitively, against the
 *    reserved list — is known only to `save_posting_identity` (F3). The check is
 *    debounced and the door is idempotent, so asking is also claiming: an alias
 *    that comes back accepted is the seller's from that moment.
 *  3 MESSAGES CANNOT BE SWITCHED OFF. `listing_contact_refusals` requires it: a
 *    listing nobody can be reached about is not a listing. The toggle is shown as
 *    a fact, disabled, so the rule is visible rather than mysterious.
 *  4 A CHANNEL IS TWO ANSWERS. A number is not a permission: every channel has a
 *    value AND a "show it" switch, and the door refuses `showNeedsValue` if the
 *    switch is on with nothing behind it. A shown handle is validated by the door
 *    (`+2519…`, `@handle`), which this screen mirrors in the hint only.
 *
 * THE CHANNELS BELONG TO THE LISTING (`listings.contact_pref`, saved with the
 * draft); the ALIAS, TYPE, BUSINESS NAME and HOME COUNTRY belong to the PROFILE
 * and are committed to the identity route as each one settles — the door takes any
 * subset and leaves the fields it was not given alone.
 */

const ALIAS_DEBOUNCE_MS = 350;
const CHANNEL_LABELS: Record<Channel, MessageKey> = {
  phone: "post.who.channel.phone",
  phone2: "post.who.channel.phone2",
  telegram: "post.who.channel.telegram",
  whatsapp: "post.who.channel.whatsapp",
};

/** Bundle 2 Q1 — the number hints name no country's number (new keys, D5). */
const CHANNEL_HINTS: Record<Channel, MessageKey> = {
  phone: "post.who.channel.numberHint",
  phone2: "post.who.channel.numberHint",
  // Walk fix 7 — one shape, "@handle", said in the hint (new key, D5).
  telegram: "post.who.channel.telegramHintV2",
  whatsapp: "post.who.channel.numberHint",
};

const smallButtonClass =
  "inline-flex min-h-11 items-center rounded-md border border-input px-3 text-sm font-medium " +
  "text-foreground hover:bg-accent";

/** INC-430 — the identity refusals a control on this step shows at its own place. */
const SHOWN_FIELD =
  /^(?:alias|seller_type|business_name|first_name|last_name|home_country_code|contact_pref\.(?:phone|phone2|telegram|whatsapp))$/;

type AliasState = "idle" | "checking" | "ok" | "refused";

/** A door timestamp as a day in the reader's language; the raw value if unreadable. */
function formatDay(value: string, lang: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : dateFormatter("day", lang).format(date);
}

/**
 * U6-C1-R2 — what a named or dated refusal fills in: the name an alias
 * imitates, so the seller can tell a coincidence from a rejection, or the day
 * a change opens again.
 */
function refusalValuesOf(
  refusal: Refusal | null,
  lang: string,
): Record<string, string> | undefined {
  if (refusal === null) return undefined;
  if (refusal.reason === "aliasImitatesBrand") return { name: refusal.detail ?? "" };
  if (refusal.reason === "aliasTooSoon" || refusal.reason === "countryTooSoon")
    return { date: formatDay(refusal.detail ?? "", lang) };
  return undefined;
}

/** Bundle 2 Q3 — whether a draft's contact already holds a channel value. */
function hasChannelValue(pref: Record<string, unknown>): boolean {
  return CHANNELS.some((channel) => channelOf(pref, channel).value !== "");
}

export function StepWho({
  listingId = null,
  contactPref,
  refusals,
  onChange,
  itemCountry = null,
  nextTried = 0,
  onBlocked,
  onMissing,
  saveRef,
  categoryId = null,
}: {
  listingId?: string | null;
  contactPref: Record<string, unknown>;
  refusals: Refusal[];
  onChange: (contactPref: Record<string, unknown>, immediate: boolean) => void;
  /** B3 — the country of the place marked "the item or service is here", if known. */
  itemCountry?: string | null;
  /** Rulings 3 — how many times Next was refused here; > 0 shows the refusals at their controls. */
  nextTried?: number;
  /** Rulings 3 — whether Next must refuse on this step (unconfirmed country, unread phone). */
  /**
   * Rulings 4 item 4 — Next must not judge before the identity is read:
   * "pending" while the read is outstanding, then "blocked" or "open".
   */
  onBlocked?: (gate: "pending" | "blocked" | "open") => void;
  onMissing?: (fields: string[]) => void;
  /**
   * Bundle 3 step 19 — checking is not claiming: the wizard calls this before it
   * leaves the step, and a checked name is claimed only then. False keeps the step.
   */
  saveRef?: { current: (() => Promise<boolean>) | null };
  /** Walk fix 2 (M4) — the draft's category, so suggestions can use its word. */
  categoryId?: string | null;
}) {
  const { t, tv, entities, language } = useI18n();
  const markets = useOpenMarkets();

  const [identity, setIdentity] = useState<SellerIdentity | null>(null);
  const [identityFailed, setIdentityFailed] = useState(false);
  const [identityFailure, setIdentityFailure] = useState<ReaderFailure | null>(null);
  // DEC-464 — Retry reads the identity again.
  const [identityAttempt, setIdentityAttempt] = useState(0);
  /** A stored identity is CONFIRMED, not re-asked, until the seller opens it. */
  const [editing, setEditing] = useState(false);

  const [alias, setAlias] = useState("");
  const [aliasState, setAliasState] = useState<AliasState>("idle");
  /** The check door's (or the mirror's) refusal for the typed name; nothing is saved. */
  const [aliasCheckRefusal, setAliasCheckRefusal] = useState<Refusal | null>(null);
  /** Step 21 — three free names, offered after every refusal. */
  const [suggestions, setSuggestions] = useState<string[]>([]);
  /** INC-1305 — the last ask for names failed: its typed failure, drawn with Retry. */
  const [suggestFailure, setSuggestFailure] = useState<unknown>(null);
  const [sellerType, setSellerType] = useState("person");
  const [businessName, setBusinessName] = useState("");
  /** D17 — the account's own name, apart from the public alias. */
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [country, setCountry] = useState("");
  const [countryLocked, setCountryLocked] = useState(false);
  /** Refusals the identity door named, kept apart from the draft's own. */
  const [identityRefusals, setIdentityRefusals] = useState<Refusal[]>([]);
  /** INC-430 — a refused save no control here can show (rate, draft, network). */
  const [saveFailed, setSaveFailed] = useState(false);
  /** Cursor 8c-3a ruling 1 — the first refusal of that save no control shows, drawn in the family's words. */
  const [saveRefusal, setSaveRefusal] = useState<Refusal | null>(null);
  /** Walk fix 3 — the change rule's dates, from `my_seller_line()` (M4). */
  const [lineFacts, setLineFacts] = useState<SellerLineFacts | null>(null);
  /** Walk fix 6 — every country in the table; open markets lead the list. */
  const [allCountries, setAllCountries] = useState<CountryRow[]>([]);
  /** Walk fix 5 — the confirmed box opens for a change; choosing only selects. */
  const [countryChanging, setCountryChanging] = useState(false);
  /** Walk fix 5 — the "Confirm this country" dialog; only Confirm saves. */
  const [countryConfirming, setCountryConfirming] = useState(false);
  const [countryChangeRefusal, setCountryChangeRefusal] = useState<Refusal | null>(null);

  /** Step 11 — the phone library, loaded when this step opens; a failure offers a refresh (INC-911). */
  const [phoneLib, setPhoneLib] = useState<PhoneLib | null>(null);
  const [phoneLibFailed, setPhoneLibFailed] = useState(false);
  const loadLib = useCallback(() => {
    setPhoneLibFailed(false);
    loadPhoneLib().then(
      (lib) => {
        if (aliveRef.current) setPhoneLib(lib);
      },
      (error: unknown) => {
        // INC-911 — the in-place say-so logs the line every on-demand failure logs.
        logOnDemandFailure("the phone library", error);
        if (aliveRef.current) setPhoneLibFailed(true);
      },
    );
  }, []);
  useEffect(() => {
    loadLib();
  }, [loadLib]);

  const aliveRef = useRef(true);
  const aliasTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const checkedAliasRef = useRef("");
  /** INC-427 (b) — what the alias box holds now, for the check's answer to compare. */
  const aliasBoxRef = useRef("");

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      if (aliasTimerRef.current) clearTimeout(aliasTimerRef.current);
    };
  }, []);

  /** The stored identity, read once as the owner. */
  useEffect(() => {
    let cancelled = false;
    void readSellerIdentity()
      .then((found) => {
        if (cancelled) return;
        if (found === null) {
          setIdentityFailed(true);
          return;
        }
        setIdentity(found);
        profileContactRef.current = found.contactPrefs;
        setAlias(found.alias ?? "");
        aliasBoxRef.current = found.alias ?? "";
        checkedAliasRef.current = found.alias ?? "";
        setSellerType(found.sellerType ?? "person");
        setBusinessName(found.businessName ?? "");
        setFirstName(found.firstName ?? "");
        setLastName(found.lastName ?? "");
        // A confirmed home country cannot be changed here (`countryAlreadyConfirmed`);
        // an unset one is FILLED IN from the seller's own saved area and confirmed.
        // Bundle 3 step 12 — only a CONFIRMED country locks; a guessed one is
        // offered and the seller confirms it (publish_listing requires that).
        if (found.homeCountryCode !== null && found.homeCountryConfirmed) {
          setCountry(found.homeCountryCode);
          setCountryLocked(true);
        } else if (found.homeCountryCode !== null) {
          setCountry(found.homeCountryCode);
        } else {
          setCountry(readAreaCookie()?.country ?? "");
        }
        setEditing(found.alias === null);
      })
      .catch((error: unknown) => {
        console.error("[post-who] identity read failed", error);
        if (cancelled) return;
        setIdentityFailure(readerFailure(error));
        setIdentityFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [identityAttempt]);

  /**
   * INC-1278 — the two reads beside it, each said when it failed and read again by its own Retry, so
   * nothing typed on the step is read over.
   */
  const [lineFailure, setLineFailure] = useState<unknown>(null);
  const [lineAttempt, setLineAttempt] = useState(0);
  useEffect(() => {
    let cancelled = false;
    setLineFailure(null);
    // Walk fix 3 — the change rule's dates, for the state line under the name.
    readSellerLine().then(
      (facts) => {
        if (!cancelled) setLineFacts(facts);
      },
      (error: unknown) => {
        if (!cancelled) setLineFailure(error);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [lineAttempt]);
  const [countriesFailure, setCountriesFailure] = useState<unknown>(null);
  const [countriesAttempt, setCountriesAttempt] = useState(0);
  useEffect(() => {
    let cancelled = false;
    setCountriesFailure(null);
    // Walk fix 6 — every country in the table, not only the open markets.
    readCountries().then(
      (rows) => {
        if (!cancelled) setAllCountries(rows);
      },
      (error: unknown) => {
        if (!cancelled) setCountriesFailure(error);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [countriesAttempt]);

  /**
   * Bundle 2 step 15 (Q3) — a new post opens with the channels of the seller's
   * last post (values and show switches, editable), written to the draft when
   * the step first opens so a seller who changes nothing publishes with them.
   * A draft that already holds a channel value is never overwritten.
   */
  const [carriedContact, setCarriedContact] = useState(false);
  /** Bundle 2 Q2 — "Add another phone" reveals the second phone row. */
  const [phone2Open, setPhone2Open] = useState(false);
  /** B4 — the first phone's country, so the second phone opens on it. */
  const [firstPhoneIso, setFirstPhoneIso] = useState("");
  /**
   * B3 — an empty box's country: the item's place, else the seller's home
   * country, else the posting market (`country` already holds home ▸ market).
   */
  const defaultIso = itemCountry ?? country;
  const carryAskedRef = useRef(false);
  const contactRef = useRef(contactPref);
  /** Bundle 4 step 23 — the channels the profile holds, as last read or saved. */
  const profileContactRef = useRef<Record<string, unknown>>({});
  contactRef.current = contactPref;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  useEffect(() => {
    if (carryAskedRef.current || (identity === null && !identityFailed)) return;
    carryAskedRef.current = true;
    if (hasChannelValue(contactRef.current)) return;
    let cancelled = false;
    const apply = (source: Record<string, unknown>) => {
      const next: Record<string, unknown> = { ...contactRef.current, messages: true };
      for (const channel of CHANNELS) {
        const entry = channelOf(source, channel);
        if (entry.value !== "") next[channel] = entry;
      }
      onChangeRef.current(next, true);
      setCarriedContact(true);
    };
    /**
     * Bundle 4 step 23 (INC-424) — the contact details live on the profile and
     * open the step; the last post's channels remain the fallback.
     */
    if (identity !== null && hasChannelValue(identity.contactPrefs)) {
      apply(identity.contactPrefs);
      return;
    }
    readLastListingContact(listingId)
      .then((last) => {
        if (cancelled || last === null || !hasChannelValue(last)) return;
        if (hasChannelValue(contactRef.current)) return;
        apply(last);
      })
      .catch((error: unknown) => {
        console.error("[post-who] last post's contact read failed", error);
      });
    return () => {
      cancelled = true;
    };
  }, [listingId, identity, identityFailed]);

  const commit = useCallback(async (body: Parameters<typeof saveIdentity>[0]) => {
    const answer = await saveIdentity(body);
    if (!aliveRef.current) return answer;
    setIdentityRefusals(answer.ok ? [] : answer.refusals);
    const failed = !answer.ok && !answer.refusals.some((entry) => SHOWN_FIELD.test(entry.field));
    setSaveFailed(failed);
    setSaveRefusal(failed && !answer.ok ? (answer.refusals[0] ?? null) : null);
    return answer;
  }, []);

  /**
   * Walk fix 5 — choosing only SELECTS. The confirm button opens the "Confirm
   * this country" dialog; only its Confirm saves, through `change_home_country`
   * (M4), which confirms a first country or changes a confirmed one inside the
   * 30-day rule and refuses `countryTooSoon` with the next date.
   */
  const doConfirmCountry = useCallback(async () => {
    const answer = await changeHomeCountry(country);
    if (!aliveRef.current) return;
    setCountryConfirming(false);
    if (answer.ok) {
      setCountryLocked(true);
      setCountryChanging(false);
      setCountryChangeRefusal(null);
      return;
    }
    setCountryChangeRefusal(
      answer.refusals[0] ?? { field: "home_country_code", reason: "badValue" },
    );
  }, [country]);

  /** Step 21 — after a refusal, three free names from the seller's own names. */
  const suggestSeqRef = useRef(0);
  const offerSuggestions = useCallback(() => {
    // Only the latest ask may answer: an earlier, slower one never overwrites it.
    const seq = ++suggestSeqRef.current;
    void suggestAliases({
      ...(sellerType === "business"
        ? { businessName }
        : { firstName: firstName.trim() || null, lastName: lastName.trim() || null }),
      categoryId,
    }).then(
      (list) => {
        if (!aliveRef.current || seq !== suggestSeqRef.current) return;
        setSuggestFailure(null);
        setSuggestions(list.slice(0, 3));
      },
      (error: unknown) => {
        if (!aliveRef.current || seq !== suggestSeqRef.current) return;
        setSuggestions([]);
        setSuggestFailure(error);
      },
    );
  }, [sellerType, businessName, firstName, lastName, categoryId]);

  /**
   * Bundle 4 step 21 (INC-422) — with an empty public-name box, three names are
   * asked for when the step opens and when a name box is left changed; never
   * on a keystroke (each ask counts under alias_check).
   */
  const askedNamesRef = useRef<string | null>(null);
  const askSuggestionsOnLeave = useCallback(() => {
    if (aliasBoxRef.current.trim() !== "") return;
    const names = [sellerType, businessName.trim(), firstName.trim(), lastName.trim()].join("|");
    if (names === askedNamesRef.current) return;
    askedNamesRef.current = names;
    offerSuggestions();
  }, [sellerType, businessName, firstName, lastName, offerSuggestions]);
  const openAskedRef = useRef(false);
  useEffect(() => {
    if (openAskedRef.current || identity === null) return;
    openAskedRef.current = true;
    askSuggestionsOnLeave();
  }, [identity, askSuggestionsOnLeave]);

  /**
   * The live check (bundle 3 step 19): the mirror's rules a–c first, then the
   * check door, which writes nothing. The name is claimed when the step is saved.
   */
  const checkAlias = useCallback(
    (next: string) => {
      if (aliasTimerRef.current) clearTimeout(aliasTimerRef.current);
      setAliasCheckRefusal(null);
      if (next === "") {
        setAliasState("idle");
        return;
      }
      if (next === checkedAliasRef.current) {
        setAliasState("ok");
        return;
      }
      /**
       * Walk fix 4 — a non-Latin name is answered HERE, in the seller's
       * language, in place of the general shape message; no suggestions call
       * is made for a name the door could never take.
       */
      if (NON_LATIN_RE.test(next)) {
        setAliasCheckRefusal({ field: "alias", reason: "aliasLatinOnly" });
        setAliasState("refused");
        setSuggestions([]);
        return;
      }
      const local = aliasRuleLocal(next);
      if (local !== null) {
        setAliasCheckRefusal({ field: "alias", reason: ALIAS_RULE_REASON[local] });
        setAliasState("refused");
        offerSuggestions();
        return;
      }
      setAliasState("checking");
      aliasTimerRef.current = setTimeout(() => {
        void (async () => {
          const answer = await checkAliasDoor(next);
          if (!aliveRef.current) return;
          // INC-427 (b) — an answer counts only for the name still in the box.
          if (aliasBoxRef.current.trim().toLowerCase() !== next) return;
          if (answer.ok) {
            setAliasState("ok");
            return;
          }
          setAliasCheckRefusal(answer.refusals[0] ?? { field: "alias", reason: "badValue" });
          setAliasState("refused");
          offerSuggestions();
        })();
      }, ALIAS_DEBOUNCE_MS);
    },
    [offerSuggestions],
  );

  /** Bundle 3 step 19 — the claim: a checked, changed name is saved as the step is left. */
  useEffect(() => {
    if (!saveRef) return;
    saveRef.current = async () => {
      const next = alias.trim().toLowerCase();
      /**
       * Bundle 4 step 22 (INC-423) — a seller is named: a public name always;
       * a person also a first and a last name; a business its business name.
       * Next refuses at the empty box, as the door does at publish.
       */
      const missing: Refusal[] = [];
      if (sellerType === "business") {
        if (businessName.trim() === "")
          missing.push({ field: "business_name", reason: "required" });
      } else {
        if (firstName.trim() === "") missing.push({ field: "first_name", reason: "required" });
        if (lastName.trim() === "") missing.push({ field: "last_name", reason: "required" });
      }
      if (next === "") missing.push({ field: "alias", reason: "required" });
      if (missing.length > 0) {
        setEditing(true);
        setIdentityRefusals(missing);
        if (next === "") {
          setAliasCheckRefusal({ field: "alias", reason: "required" });
          setAliasState("refused");
          offerSuggestions();
        }
        return false;
      }
      if (next !== "" && next !== checkedAliasRef.current) {
        if (aliasState !== "ok") {
          if (aliasState !== "refused") checkAlias(next);
          return false;
        }
      }
      /**
       * Bundle 4 step 23 (INC-424, ruling item 3) — the contact details live on
       * the profile. ONE identity call carries what differs from the profile:
       * the claimed name, the channels, or both; nothing differing makes no call.
       * A refusal lands on its own control (`alias` / `contact_pref.<channel>`).
       */
      const nameChanged = next !== "" && next !== checkedAliasRef.current;
      const pref = contactRef.current;
      const channelsChanged = !sameChannels(pref, profileContactRef.current);
      if (!nameChanged && !channelsChanged) return true;
      const answer = await commit({
        ...(nameChanged ? { alias: next } : {}),
        ...(channelsChanged ? { contactPref: pref } : {}),
      });
      if (!aliveRef.current) return answer.ok;
      if (!answer.ok) {
        if (nameChanged && refusalFor(answer.refusals, "alias") !== null) {
          setAliasCheckRefusal(refusalFor(answer.refusals, "alias"));
          setAliasState("refused");
          offerSuggestions();
        }
        return false;
      }
      if (nameChanged) checkedAliasRef.current = next;
      if (channelsChanged) profileContactRef.current = pref;
      return true;
    };
    return () => {
      saveRef.current = null;
    };
  }, [
    saveRef,
    alias,
    aliasState,
    commit,
    checkAlias,
    offerSuggestions,
    sellerType,
    businessName,
    firstName,
    lastName,
  ]);

  const setChannel = (channel: Channel, patch: { show?: boolean; value?: string }) => {
    // Read the latest pref, so two phones read in the same tick never clobber each other.
    const base = contactRef.current;
    const current = channelOf(base, channel);
    const next = { ...current, ...patch };
    const changed = { ...base, messages: true, [channel]: next };
    // DEC-722 — the contact put first goes back to Messages once buyers no longer see it.
    const lost = preferredOf(base) === channel && (!next.show || next.value.trim() === "");
    const pref = lost ? withPreferred(changed, PREFERRED_MESSAGES) : changed;
    if (lost) setPreferredReset(true);
    contactRef.current = pref;
    onChange(pref, patch.show !== undefined || lost);
  };
  /** DEC-722 — whether the step set the preferred contact back to Messages. */
  const [preferredReset, setPreferredReset] = useState(false);
  const choosePreferred = (choice: Preferred) => {
    const pref = withPreferred({ ...contactRef.current, messages: true }, choice);
    contactRef.current = pref;
    setPreferredReset(false);
    onChange(pref, true);
  };

  /** INC-407 — phone boxes holding text the library has not read yet. */
  const [pendingPhones, setPendingPhones] = useState<readonly Channel[]>([]);
  const setPhonePending = useCallback((channel: Channel, pending: boolean) => {
    setPendingPhones((prev) =>
      prev.includes(channel) === pending
        ? prev
        : pending
          ? [...prev, channel]
          : prev.filter((entry) => entry !== channel),
    );
  }, []);
  const unreadPhone = phoneLibFailed && pendingPhones.length > 0;
  const blocked = !countryLocked || unreadPhone;
  const identityPending = identity === null && !identityFailed;
  const missing = useMemo(() => {
    if (identityPending) return [];
    const fields: string[] = [];
    if (sellerType === "business") {
      if (businessName.trim() === "") fields.push("business_name");
    } else {
      if (firstName.trim() === "") fields.push("first_name");
      if (lastName.trim() === "") fields.push("last_name");
    }
    if (alias.trim() === "") fields.push("alias");
    for (const channel of CHANNELS) {
      const entry = channelOf(contactPref, channel);
      if (entry.show && entry.value.trim() === "") fields.push(`contact_pref.${channel}`);
    }
    if (!countryLocked) fields.push("home_country_code");
    return fields;
  }, [
    identityPending,
    sellerType,
    businessName,
    firstName,
    lastName,
    alias,
    contactPref,
    countryLocked,
  ]);
  // INC-1353 — reported inside the commit that draws the step, as Field does (field.tsx).
  useLayoutEffect(() => {
    onMissing?.(missing);
  }, [onMissing, missing]);
  useEffect(() => {
    if (
      !identityPending &&
      missing.some((field) => ["first_name", "last_name", "business_name", "alias"].includes(field))
    )
      setEditing(true);
  }, [identityPending, missing]);
  const gate = identityPending ? "pending" : blocked ? "blocked" : "open";
  const onBlockedRef = useRef(onBlocked);
  onBlockedRef.current = onBlocked;
  useEffect(() => {
    onBlockedRef.current?.(gate);
  }, [gate]);
  const showRequired = nextTried > 0;

  const aliasRefusal = refusalFor(refusals, "alias") ?? refusalFor(identityRefusals, "alias");
  const shownAliasRefusal = aliasCheckRefusal ?? aliasRefusal;
  const typeRefusal = refusalFor(identityRefusals, "seller_type");
  const businessRefusal =
    sellerType === "business"
      ? (refusalFor(refusals, "business_name") ?? refusalFor(identityRefusals, "business_name"))
      : null;
  const firstRefusal =
    sellerType === "person"
      ? (refusalFor(refusals, "first_name") ?? refusalFor(identityRefusals, "first_name"))
      : null;
  const lastRefusal =
    sellerType === "person"
      ? (refusalFor(refusals, "last_name") ?? refusalFor(identityRefusals, "last_name"))
      : null;
  const countryRefusal =
    refusalFor(identityRefusals, "home_country_code") ?? refusalFor(refusals, "home_country_code");
  /** A change the dialog was refused, else the door's word, else Next's mark while unchosen. */
  const shownCountryRefusal: Refusal | null =
    countryChangeRefusal ??
    countryRefusal ??
    (showRequired && !countryLocked ? { field: "home_country_code", reason: "required" } : null);
  /** The door names a channel refusal on the channel's own key. */
  const draftRefusalOf = (field: string) => refusalFor(refusals, field);
  /** What this screen saw on blur, in the doors' own words (U6-C1-R3a). */
  const [local, setLocal] = useState<Refusal[]>([]);
  const messagesRefusal = refusalFor(refusals, "messages") ?? refusalFor(refusals, "contact_pref");

  /**
   * Walk fix 6 — every country in the table: the open markets first, in their
   * own order, then every other country A–Z by the shown name.
   */
  const countries = useMemo(() => {
    const marketCodes = new Set(markets.markets.map((market) => market.code));
    const rest = allCountries
      .filter((row) => !marketCodes.has(row.code))
      .sort((a, b) => collatorFor(language).compare(a.nameEn, b.nameEn));
    return [
      ...markets.markets.map((market) => ({
        code: market.code,
        nameEn: market.nameEn,
        anchorId: market.anchorId,
      })),
      ...rest.map((row) => ({ code: row.code, nameEn: row.nameEn, anchorId: null })),
    ];
  }, [markets.markets, allCountries, language]);
  const openMarketCodes = useMemo(() => markets.markets.map((market) => market.code), [markets]);
  /** The shown name of the picked country, for the confirm dialog. */
  const countryName = useMemo(() => {
    const found = countries.find((entry) => entry.code === country);
    if (found === undefined) return country;
    return found.anchorId === null
      ? found.nameEn
      : entityName(
          "location",
          { id: found.anchorId, nameEn: found.nameEn, nameAm: null },
          entities,
        );
  }, [countries, country, entities]);

  /** What this screen sees when a channel box is left (U6-C1-R3a). */
  const leaveChannel = (channel: Channel, value: string, show: boolean) => {
    const field = `contact_pref.${channel}`;
    const found = checkChannel(channel, value, show, field);
    setLocal((prev) => [
      ...prev.filter((entry) => entry.field !== field),
      ...(found === null ? [] : [found]),
    ]);
  };

  return (
    <div className="space-y-5" data-testid="post-who">
      <p className="text-sm text-muted-foreground">{t("post.who.why")}</p>

      {identityFailed && (
        <FailureNotice
          error={identityFailure ? new ReaderError(identityFailure) : null}
          testid="post-who-read-failed"
          subject={t("post.who.readFailed")}
          onRetry={() => {
            setIdentityFailed(false);
            setIdentityFailure(null);
            setIdentityAttempt((n) => n + 1);
          }}
        />
      )}
      {lineFailure !== null ? (
        <FailureNotice
          error={lineFailure}
          testid="post-who-line-failed"
          subject={t("post.review.sellerLineError")}
          size="line"
          onRetry={() => setLineAttempt((n) => n + 1)}
        />
      ) : null}
      {countriesFailure !== null ? (
        <FailureNotice
          error={countriesFailure}
          testid="post-who-countries-failed"
          subject={t("post.who.countriesError")}
          size="line"
          onRetry={() => setCountriesAttempt((n) => n + 1)}
        />
      ) : null}

      {/* ------------------------- the stored identity ------------------------ */}
      {identity !== null && identity.alias !== null && !editing && (
        <div className="space-y-2 rounded-md border border-border p-3" data-testid="post-who-saved">
          <p className="text-sm text-foreground" data-testid="post-who-saved-alias">
            {identity.alias}
          </p>
          <p className="text-xs text-muted-foreground">{t("post.who.savedHint")}</p>
          <Button
            bare
            type="button"
            data-testid="post-who-edit"
            className={smallButtonClass}
            onClick={() => setEditing(true)}
          >
            {t("post.who.edit")}
          </Button>
        </div>
      )}

      {/* INC-427 (a) — no identity box is drawn while the stored identity is
          being read: the read's answer would overwrite what was typed. The
          read-failed path keeps its boxes. */}
      {identityPending && (
        <LoadingState
          label={t("post.who.identityLoading")}
          className="text-sm text-muted-foreground"
          testid="post-who-identity-loading"
        />
      )}

      {(editing || identityFailed) && (
        <>
          {/* ------------------------- person or business ---------------------- */}
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-foreground">
              {t("post.who.typeLabel")}
            </legend>
            {(["person", "business"] as const).map((value) => (
              <Field
                key={value}
                id={`post-who-type-${value}`}
                label={value === "person" ? t("post.who.typePerson") : t("post.who.typeBusiness")}
                required={false}
                refusal={null}
                layout="choice"
              >
                {(field) => (
                  <input
                    type="radio"
                    {...field}
                    name="post-who-type"
                    data-testid={`post-who-type-${value}`}
                    checked={sellerType === value}
                    onChange={() => {
                      setSellerType(value);
                      void commit({
                        sellerType: value,
                        ...(value === "business" && businessName !== "" ? { businessName } : {}),
                      });
                    }}
                  />
                )}
              </Field>
            ))}
            {typeRefusal !== null && (
              <p className="text-sm text-destructive" data-testid="post-who-type-refusal">
                {draftRefusalText(typeRefusal, t, language)}
              </p>
            )}
          </fieldset>

          {sellerType === "business" && (
            <Field
              id="post-who-business"
              label={t("post.who.businessLabel")}
              required={true}
              refusal={businessRefusal}
              refusalTestId="post-who-business-refusal"
            >
              {(field) => (
                <input
                  {...field}
                  data-testid="post-who-business"
                  className={controlClass(businessRefusal !== null, businessName.trim() === "")}
                  value={businessName}
                  onChange={(event) => setBusinessName(event.target.value)}
                  onBlur={() => {
                    void commit({ sellerType: "business", businessName });
                    askSuggestionsOnLeave();
                  }}
                />
              )}
            </Field>
          )}
          {/*
           * D17 / M-MAINT-2 A — THE SELLER'S OWN NAME, now that the columns exist
           * (`profiles.first_name`/`last_name`, mark 20260920000000) and the door
           * takes them (`save_posting_identity`'s `p_first_name`/`p_last_name`).
           *
           * IT IS NOT THE PUBLIC NAME. The alias is what a buyer reads; these two
           * belong to the account, and the hint says so plainly rather than
           * leaving a seller to guess what a marketplace will publish about them.
           * A PERSON must give them (the door refuses `nameRequired`); a BUSINESS
           * is known by its business name, so for a business they are optional and
           * the hint changes to say it.
           */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2" data-testid="post-who-names">
            <Field
              id="post-who-first"
              label={t("post.who.firstNameLabel")}
              required={sellerType === "person"}
              refusal={firstRefusal}
              refusalTestId="post-who-first-refusal"
            >
              {(field) => (
                <input
                  {...field}
                  data-testid="post-who-first"
                  className={controlClass(
                    firstRefusal !== null,
                    sellerType === "person" && firstName.trim() === "",
                  )}
                  value={firstName}
                  autoComplete="given-name"
                  onChange={(event) => setFirstName(event.target.value)}
                  onBlur={() => {
                    void commit({ firstName });
                    askSuggestionsOnLeave();
                  }}
                />
              )}
            </Field>
            <Field
              id="post-who-last"
              label={t("post.who.lastNameLabel")}
              required={sellerType === "person"}
              refusal={lastRefusal}
              refusalTestId="post-who-last-refusal"
            >
              {(field) => (
                <input
                  {...field}
                  data-testid="post-who-last"
                  className={controlClass(
                    lastRefusal !== null,
                    sellerType === "person" && lastName.trim() === "",
                  )}
                  value={lastName}
                  autoComplete="family-name"
                  onChange={(event) => setLastName(event.target.value)}
                  onBlur={() => {
                    void commit({ lastName });
                    askSuggestionsOnLeave();
                  }}
                />
              )}
            </Field>
            <p
              className="text-xs text-muted-foreground md:col-span-2"
              data-testid="post-who-name-hint"
            >
              {sellerType === "business" ? t("post.who.nameBusinessHint") : t("post.who.nameHint")}
            </p>
          </div>

          {/* --------------------------- the alias ---------------------------- */}
          <div className="space-y-1">
            {/* Walk fix 4 — the Latin line IS the refusal for a non-Latin name,
                shown in place of the general shape message. */}
            <Field
              id="post-who-alias"
              label={t("post.who.aliasLabel")}
              required={true}
              refusal={shownAliasRefusal}
              refusalValues={refusalValuesOf(shownAliasRefusal, language)}
              refusalTestId={
                shownAliasRefusal?.reason === "aliasLatinOnly"
                  ? "post-who-alias-latin"
                  : "post-who-alias-refusal"
              }
              hint={
                <>
                  <p className="text-xs text-muted-foreground">{t("post.who.aliasRules")}</p>
                  {aliasState === "checking" && (
                    <p
                      className="text-xs text-muted-foreground"
                      data-testid="post-who-alias-checking"
                    >
                      {t("post.who.aliasChecking")}
                    </p>
                  )}
                  {aliasState === "ok" && (
                    <p className="text-xs text-foreground" data-testid="post-who-alias-ok">
                      {t("post.who.aliasAvailable")}
                    </p>
                  )}
                </>
              }
            >
              {(field) => (
                <>
                  <p
                    className="text-xs text-muted-foreground"
                    data-testid="post-who-alias-buyer-line"
                  >
                    {t("post.who.aliasBuyerLine")}
                  </p>
                  <input
                    {...field}
                    data-testid="post-who-alias"
                    className={controlClass(shownAliasRefusal !== null, alias.trim() === "")}
                    value={alias}
                    inputMode="text"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    onChange={(event) => {
                      const next = event.target.value.toLowerCase();
                      setAlias(next);
                      aliasBoxRef.current = next;
                      checkAlias(next);
                    }}
                    // Turn 8 item 6 — a saved name is offered nothing until the box is
                    // cleared; leaving it empty asks once (the names guard holds repeats).
                    onBlur={askSuggestionsOnLeave}
                  />
                </>
              )}
            </Field>
            {/* Walk fix 3 — ONE STATE LINE under the name box: the change rule
                in one of four states, from `my_seller_line()` (M4). */}
            <p className="text-xs text-muted-foreground" data-testid="post-who-alias-change-rule">
              {identity !== null && identity.alias === null
                ? t("post.who.aliasChangeFirst")
                : lineFacts !== null &&
                    lineFacts.correctionUntil !== null &&
                    new Date(lineFacts.correctionUntil).getTime() > Date.now()
                  ? tv("post.who.aliasCorrectionWindow", {
                      when: dateFormatter("dayTime", language).format(
                        new Date(lineFacts.correctionUntil),
                      ),
                    })
                  : lineFacts !== null && lineFacts.nextChangeAt !== null
                    ? tv("post.who.aliasNextChange", {
                        date: formatDay(lineFacts.nextChangeAt, language),
                      })
                    : t("post.who.aliasChangeRule")}
            </p>
            {/* THE SUGGESTION: a business's own name, or the account's name — the
                seller's to take in one tap, never written for them. */}
            {(aliasState === "refused" || alias.trim() === "") && suggestions.length > 0 && (
              <div
                className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
                data-testid="post-who-alias-suggestions"
              >
                <span>{t("post.who.aliasSuggestions")}</span>
                {suggestions.map((name) => (
                  <Button
                    bare
                    key={name}
                    type="button"
                    data-testid="post-who-alias-suggestion"
                    data-name={name}
                    className={smallButtonClass}
                    onClick={() => {
                      setAlias(name);
                      aliasBoxRef.current = name;
                      checkAlias(name);
                    }}
                  >
                    {name}
                  </Button>
                ))}
              </div>
            )}
            {(aliasState === "refused" || alias.trim() === "") && suggestFailure !== null && (
              <FailureNotice
                error={suggestFailure}
                testid="post-who-alias-suggestions-failed"
                size="line"
                subject={t("post.who.aliasSuggestions")}
                onRetry={offerSuggestions}
              />
            )}
          </div>
        </>
      )}

      {/* ---------------------------- the channels --------------------------- */}
      <div className="space-y-3">
        <p className="text-sm font-medium text-foreground">{t("post.who.channelsLabel")}</p>
        {/* Bundle 3 step 10 — messages: one highlighted box, always on. */}
        <div
          className="space-y-1 rounded-md border-2 border-primary p-3"
          data-testid="post-who-channel-messages"
        >
          <p className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Check aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
            <span>{t("post.who.channel.messages")}</span>
            <span className="ms-auto rounded-sm bg-primary px-2 py-0.5 text-xs text-primary-foreground">
              {t("post.who.messagesOnBadge")}
            </span>
          </p>
          <p className="text-xs text-muted-foreground">{t("post.who.messagesEveryBuyer")}</p>
          <p className="text-xs text-muted-foreground">{t("post.who.messagesCannotOff")}</p>
        </div>
        <p className="text-sm font-medium text-foreground">{t("post.who.optionalHeading")}</p>
        <p className="text-xs text-muted-foreground">{t("post.who.optionalLine")}</p>
        {phoneLibFailed && (
          <p
            className="flex flex-wrap items-center gap-2 text-sm text-destructive"
            data-testid="post-who-phone-lib-failed"
          >
            <span>{t("post.who.phoneLibFailed")}</span>
            {/* INC-911 — the browser keeps a failed download for the page's life: a refresh, not a retry. */}
            <Button
              type="button"
              variant="outline"
              size="touch"
              data-testid="post-who-phone-lib-refresh"
              onClick={refreshPage}
            >
              {t("common.refreshPage")}
            </Button>
          </p>
        )}
        {carriedContact && (
          <p className="text-sm text-muted-foreground" data-testid="post-who-contact-carried">
            {t("post.who.contactFromLastPost")}
          </p>
        )}
        {messagesRefusal !== null && (
          <p className="text-sm text-destructive" data-testid="post-who-messages-refusal">
            {draftRefusalText(messagesRefusal, t, language)}
          </p>
        )}

        {CHANNELS.map((channel) => {
          const current = channelOf(contactPref, channel);
          if (channel === "phone2" && !phone2Open && current.value === "" && !current.show) {
            return (
              <Button
                bare
                key={channel}
                type="button"
                className={smallButtonClass}
                data-testid="post-who-add-phone2"
                onClick={() => setPhone2Open(true)}
              >
                {t("post.who.addPhone2")}
              </Button>
            );
          }
          /**
           * U6-C1-R3a / STEP 8 — the door's refusal first, then what this screen
           * saw on blur (same shapes, same words). The identity route now asks
           * `listing_contact_refusals` BEFORE saving, so a phone of "number" is
           * refused there too and lands on this same control (`contact_pref.phone`).
           */
          const refusal =
            draftRefusalOf(channel) ??
            draftRefusalOf(`contact_pref.${channel}`) ??
            refusalFor(identityRefusals, `contact_pref.${channel}`) ??
            local.find((entry) => entry.field === `contact_pref.${channel}`) ??
            null;
          return (
            <div key={channel} className="space-y-1" data-testid={`post-who-channel-${channel}`}>
              {/* U6-C1-R2 — ONE ROW PER CHANNEL: the number and the permission sit
                  side by side, so whether a buyer will see it is visible at a
                  glance rather than a switch further down the screen.
                  B2 — the group keeps the number box at least 160 px; when the row
                  cannot also hold the switch, the switch wraps to its own line. */}
              <Field
                id={`post-who-value-${channel}`}
                label={t(CHANNEL_LABELS[channel])}
                required={false}
                refusal={refusal}
                refusalTestId={`post-who-refusal-${channel}`}
                hint={
                  <>
                    <p className="text-xs text-muted-foreground">{t(CHANNEL_HINTS[channel])}</p>
                    {showRequired && phoneLibFailed && pendingPhones.includes(channel) && (
                      <p
                        className="flex flex-wrap items-center gap-2 text-sm text-destructive"
                        data-testid={`post-who-unread-${channel}`}
                      >
                        <span>{t("post.who.phoneLibFailed")}</span>
                        <Button type="button" variant="outline" size="touch" onClick={refreshPage}>
                          {t("common.refreshPage")}
                        </Button>
                      </p>
                    )}
                  </>
                }
              >
                {(field) => (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {channel === "telegram" ? (
                      /* Walk fix 7 — one shape, "@handle", as wide as the phone
                         boxes; a pasted t.me/ link or bare handle is normalized as
                         typed, and the box judges it as typed. */
                      <input
                        {...field}
                        data-testid={`post-who-value-${channel}`}
                        className={`${controlClass(refusal !== null, current.show && current.value.trim() === "")} min-w-[16.5rem] grow basis-0`}
                        value={current.value}
                        inputMode="text"
                        onBlur={(event) => leaveChannel(channel, event.target.value, current.show)}
                        onChange={(event) => {
                          const next = normalizeTelegram(event.target.value);
                          setChannel(channel, { value: next });
                          leaveChannel(channel, next, current.show);
                        }}
                      />
                    ) : (
                      /* Bundle 2 Q1 — a country picker in front of the number. */
                      <PhoneNumberField
                        id={field.id}
                        describedBy={field["aria-describedby"]}
                        testId={`post-who-value-${channel}`}
                        value={current.value}
                        defaultIso={
                          channel === "phone2" && firstPhoneIso !== "" ? firstPhoneIso : defaultIso
                        }
                        openMarkets={openMarketCodes}
                        onValue={(next) => setChannel(channel, { value: next })}
                        onLeave={(next) => leaveChannel(channel, next, current.show)}
                        onCountry={channel === "phone" ? setFirstPhoneIso : undefined}
                        lib={phoneLib}
                        refused={refusal !== null}
                        requiredEmpty={current.show && current.value.trim() === ""}
                        onPending={(pending) => setPhonePending(channel, pending)}
                      />
                    )}
                    <label className="flex min-h-11 shrink-0 items-center gap-2 text-xs text-foreground">
                      <input
                        type="checkbox"
                        data-testid={`post-who-show-${channel}`}
                        checked={current.show}
                        onChange={(event) => setChannel(channel, { show: event.target.checked })}
                      />
                      <span>{t("post.who.showToSignedIn")}</span>
                    </label>
                  </div>
                )}
              </Field>
            </div>
          );
        })}
        <StepWhoPreferred
          contactPref={contactPref}
          reset={preferredReset}
          refusal={
            draftRefusalOf("contact_pref.preferred") ??
            refusalFor(identityRefusals, "contact_pref.preferred")
          }
          onChoose={choosePreferred}
        />
      </div>

      {/* --------------------------- the home country ------------------------- */}
      {/*
       * Walk fix 5 — the confirmed box shows the country and a CHANGE button;
       * choosing from the list only SELECTS; the confirm button opens the
       * dialog, and only the dialog's Confirm saves. The line "Confirmed.
       * Contact support to change it." is gone: a change is possible here,
       * inside the 30-day rule the door enforces.
       */}
      <Field
        id="post-who-country"
        label={t("post.who.countryLabel")}
        required={true}
        marked={!countryLocked}
        refusal={shownCountryRefusal}
        refusalValues={refusalValuesOf(shownCountryRefusal, language)}
        refusalTestId="post-who-country-refusal"
        hint={
          countryLocked ? undefined : (
            <>
              <p className="text-xs text-muted-foreground">{t("post.who.countryWhereHint")}</p>
              {countryRefusal === null && !showRequired && (
                <p
                  className="text-sm text-muted-foreground"
                  data-testid="post-who-country-required"
                >
                  {t("post.who.countryRequired")}
                </p>
              )}
            </>
          )
        }
      >
        {(field) => (
          <>
            <NativeSelect
              look="form"
              {...field}
              data-testid="post-who-country"
              className={controlClass(
                countryRefusal !== null || (showRequired && !countryLocked),
                !countryLocked,
              )}
              value={country}
              disabled={identityPending || markets.isLoading || (countryLocked && !countryChanging)}
              onChange={(event) => {
                // Rulings 3 item 3 — choosing only selects; the dialog confirms.
                setCountry(event.target.value);
                setCountryChangeRefusal(null);
              }}
            >
              <option value="">{t("post.who.countryNone")}</option>
              {countries.map((market) => (
                <option key={market.code} value={market.code}>
                  {market.anchorId === null
                    ? market.nameEn
                    : entityName(
                        "location",
                        { id: market.anchorId, nameEn: market.nameEn, nameAm: null },
                        entities,
                      )}
                </option>
              ))}
            </NativeSelect>
            {countryLocked && !countryChanging && (
              <Button
                bare
                type="button"
                data-testid="post-who-country-change"
                className={smallButtonClass}
                onClick={() => {
                  setCountryChanging(true);
                  setCountryChangeRefusal(null);
                }}
              >
                {t("post.who.countryChange")}
              </Button>
            )}
            {(!countryLocked || countryChanging) && country !== "" && !countryConfirming && (
              <Button
                bare
                type="button"
                data-testid="post-who-country-confirm"
                className="min-h-11 rounded-md border border-input px-3 text-sm font-medium text-foreground"
                onClick={() => setCountryConfirming(true)}
              >
                {t("post.who.countryConfirm")}
              </Button>
            )}
            {countryConfirming && (
              <div
                className="space-y-2 rounded-md border border-border p-3"
                data-testid="post-who-country-dialog"
              >
                <p className="text-sm text-foreground">
                  {tv("post.who.countryConfirmTitle", { country: countryName })}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    bare
                    type="button"
                    data-testid="post-who-country-yes"
                    className="min-h-11 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground"
                    onClick={() => void doConfirmCountry()}
                  >
                    {t("post.who.countryConfirmYes")}
                  </Button>
                  <Button
                    bare
                    type="button"
                    data-testid="post-who-country-go"
                    className={smallButtonClass}
                    onClick={() => setCountryConfirming(false)}
                  >
                    {t("post.who.countryConfirmGo")}
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Field>
      {saveFailed && (
        <p className="text-sm text-destructive" role="alert" data-testid="post-who-save-failed">
          {saveRefusal === null
            ? t("post.who.saveFailed")
            : draftRefusalText(saveRefusal, t, language)}
        </p>
      )}
    </div>
  );
}

export default StepWho;
