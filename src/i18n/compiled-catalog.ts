import { logOnDemandFailure } from "@/lib/on-demand-failure";
import { loadOnce } from "@/lib/load-once";

import { enBase } from "./locales/en-base";
import type { Messages } from "./types";

/**
 * D234 S3 (INC-897) — each compiled layer is fetched once per visit
 * (src/lib/load-once.ts); the provider answers a failed download (INC-107,
 * INC-816) and reports it to the shell's one notice, which offers to refresh the
 * page — asking again cannot help, the browser keeps the failure (INC-911, INC-918).
 *
 * INC-107 — A MISSING COMPILED LAYER IS EMPTY, NOT FATAL.
 *
 * The compiled catalogs are a SEED, not the language registry: a language the
 * operator publishes in the console may legitimately exist in the DATABASE
 * only, with no file here. The registry is therefore a partial map keyed by
 * code, and a lookup miss means "the compiled layer for this language is `{}`"
 * — the chain becomes compiled.en ▸ {} ▸ DB[lang], never a throw.
 */
const AM_BASE = loadOnce(() => import("./locales/am-base").then((m) => m.amBase));
const loaders: Partial<Record<string, () => Promise<Partial<Messages>>>> = {
  am: () => AM_BASE.load(),
};

/**
 * DEC-231, generalised by DEC-258 (Foundations turn 30) — THE STRINGS LAYERS.
 * A string only some screens show rides apart from the first paint: the routes
 * that show it declare its layer (`staticData: { strings: [...] }`), and the
 * shell's gate (StringsLayerGate) loads the declared layers before those
 * routes draw. A compiled layer is a PART of Messages; a language without one
 * has none to load. The order is the census's preference: a key every one of
 * whose pages loads both layers lives in the first
 * (scripts/conformance/strings-layers.ts).
 *
 * P-1c (D313) — `guide`: the admin blocks' Guide texts (`<block>.guide.*`),
 * asked for by the Guide sheet itself on its first open (BlockGuide through
 * StringsLayerGate's `layers`), never by a route, so they ride no page's first
 * download; CF-GUIDE-1 (scripts/conformance/admin-guides.ts) judges its keys.
 *
 * lovable-lx2 part 2b (decision D) — `mail`: the words of the mails the server sends
 * (`mail.*`, src/i18n/locales/en-mail.ts). It is a layer so that `shippedCatalogues`, and with
 * it the mail's reader (src/server/mail/mail-words.ts) and Sync keys, read it; NO route and no
 * gate may declare it, so no page downloads it (scripts/conformance/strings-layers.ts judges;
 * src/i18n/mail-words.census.test.ts proves both).
 */
export const STRINGS_LAYERS = ["admin", "member", "guide", "mail"] as const;
export type StringsLayer = (typeof STRINGS_LAYERS)[number];

const EN_ADMIN = loadOnce(() => import("./locales/en-admin").then((m) => m.enAdmin));
const AM_ADMIN = loadOnce(() => import("./locales/am-admin").then((m) => m.amAdmin));
const EN_MEMBER = loadOnce(() => import("./locales/en-member").then((m) => m.enMember));
const AM_MEMBER = loadOnce(() => import("./locales/am-member").then((m) => m.amMember));
const EN_GUIDE = loadOnce(() => import("./locales/en-guide").then((m) => m.enGuide));
const AM_GUIDE = loadOnce(() => import("./locales/am-guide").then((m) => m.amGuide));
const EN_MAIL = loadOnce(() => import("./locales/en-mail").then((m) => m.enMail));
const AM_MAIL = loadOnce(() => import("./locales/am-mail").then((m) => m.amMail));
const layerLoaders: Record<
  StringsLayer,
  Partial<Record<string, () => Promise<Partial<Messages>>>>
> = {
  admin: { en: () => EN_ADMIN.load(), am: () => AM_ADMIN.load() },
  member: { en: () => EN_MEMBER.load(), am: () => AM_MEMBER.load() },
  guide: { en: () => EN_GUIDE.load(), am: () => AM_GUIDE.load() },
  mail: { en: () => EN_MAIL.load(), am: () => AM_MAIL.load() },
};

/**
 * P-1c turn (d) (roadmap line 7's debt, CF-LOC-1) — THE SHIPPED CATALOGUES, ON
 * DEMAND. A screen that needs the whole shipped text of both languages at once
 * (the Translations console's Sync keys) asks here, on the click, and never
 * imports a locale module into its first download. The joins are built from
 * the very loaders above — the first paint (en-base, the provider's own
 * import), the language's base and each layer in STRINGS_LAYERS order, the
 * same composition as src/i18n/locales/en.ts and am.ts (compiled-layer-loader
 * CLL-4 proves them equal) — so no new chunk exists and no page carries a byte
 * before the click (importing en.ts here would make the bundler split en-base
 * out of the entry's provider chunk: +0.1 KiB on every page, measured).
 * A failed download rejects; the caller answers it through the on-demand
 * mechanism (reportOnDemandFailure) and its own error line.
 */
const NONE: Partial<Messages> = {};
async function shippedJoin(code: string): Promise<Readonly<Record<string, string>>> {
  const base: Partial<Messages> =
    code === "en" ? enBase : await (compiledCatalogLoader(code)?.() ?? Promise.resolve(NONE));
  const layers = await Promise.all(
    STRINGS_LAYERS.map((layer) => compiledLayerLoader(layer, code)?.() ?? Promise.resolve(NONE)),
  );
  const whole: Record<string, string> = {};
  for (const part of [base, ...layers]) {
    for (const [key, text] of Object.entries(part)) {
      if (typeof text === "string") whole[key] = text;
    }
  }
  return whole;
}
const SHIPPED = loadOnce(async (): Promise<ShippedCatalogues> => {
  const [en, am] = await Promise.all([shippedJoin("en"), shippedJoin("am")]);
  return { en, am };
});
export type ShippedCatalogues = {
  en: Readonly<Record<string, string>>;
  am: Readonly<Record<string, string>>;
};
export function shippedCatalogues(): Promise<ShippedCatalogues> {
  return SHIPPED.load();
}

/** A layer name read from outside (a route's declaration joined into a key). */
export function isStringsLayer(value: string): value is StringsLayer {
  return (STRINGS_LAYERS as readonly string[]).includes(value);
}

/**
 * Part H1 — the loader for a language code, read from the map's OWN keys only.
 * The code arrives from outside (the URL, storage); a code that names a member
 * every object inherits ("constructor", "toString") answers undefined, like any
 * code without a compiled catalog.
 */
export function compiledCatalogLoader(
  code: string,
): (() => Promise<Partial<Messages>>) | undefined {
  return Object.prototype.hasOwnProperty.call(loaders, code) ? loaders[code] : undefined;
}

/** A layer's loader for a language, under the same own-key law as compiledCatalogLoader. */
export function compiledLayerLoader(
  layer: StringsLayer,
  code: string,
): (() => Promise<Partial<Messages>>) | undefined {
  const loaders = layerLoaders[layer];
  return Object.prototype.hasOwnProperty.call(loaders, code) ? loaders[code] : undefined;
}

/**
 * DEC-258 — start downloading the layers a route is about to show, for the
 * given languages (the root's beforeLoad, on a navigation or a link's
 * preload), so the gate seldom waits. Only a head start: the provider's load
 * reports and retries a failure.
 */
export function warmStringsLayers(layers: readonly StringsLayer[], codes: readonly string[]): void {
  for (const layer of layers) {
    for (const code of new Set(codes)) {
      compiledLayerLoader(layer, code)?.().catch((error: unknown) => {
        logOnDemandFailure(`the ${layer} strings for ${code}`, error);
      });
    }
  }
}

/**
 * INC-816 (bundle 22 turn 24; every layer since DEC-258) — which parts of a
 * layer apply after a load, and the layer's state. `en` is the English part
 * loaded this run or kept from an earlier run (null when none was ever
 * loaded); `lang` is the language's own part (null when it failed or the
 * language has none). With the English part in hand the layer is ready — a
 * failed language part leaves the layer's text in English, never blank.
 * Without it the base applies alone and the state is failed, unless it was
 * already ready.
 */
export function layerOutcome(input: {
  en: Partial<Messages> | null;
  lang: Partial<Messages> | null;
  wasReady: boolean;
}): {
  en: Partial<Messages> | null;
  lang: Partial<Messages> | null;
  state: "ready" | "failed";
} {
  if (input.en === null) {
    return { en: null, lang: null, state: input.wasReady ? "ready" : "failed" };
  }
  return { en: input.en, lang: input.lang, state: "ready" };
}
