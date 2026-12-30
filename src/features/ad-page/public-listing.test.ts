import { describe, expect, it } from "vitest";
import { priceLine } from "@/features/posting/price-line";
import { en } from "@/i18n/locales/en";
import { i18nStandIn } from "@/test/i18n-stand-in";
import {
  adPageLevelName,
  adPageView,
  adTranslationOf,
  withAdTranslation,
  type PublicListingDoc,
} from "./public-listing";

function document(): PublicListingDoc {
  return {
    public_id: "abcdefghjk",
    title: "Ad",
    description: "Description",
    status: "active",
    is_sold: false,
    sold_at: null,
    sold_word: null,
    reserved: false,
    published_at: null,
    expires_at: null,
    renewed_at: null,
    tier: "regular",
    photos_soon: false,
    video_url: null,
    country: "ET",
    price: {
      mode: "fixed",
      amount: 100,
      currency: "ETB",
      period: "once",
      bp: null,
      negotiable: false,
      unit: "piece",
      unit_text: null,
      unit_label: { en: "Per Piece", am: "በቁራጭ" },
      was: null,
      drop_at: null,
    },
    category: {
      id: "leaf",
      slug: "leaf",
      name_en: "Leaf",
      name_am: null,
      capabilities: [],
      illustration_url: null,
      deal: { basis: [], size: [], quantity: [], terms: [] },
      path: [],
    },
    attributes: {},
    definitions: [],
    photos: [],
    cover_photo_id: null,
    places: {
      location_id: null,
      coverage: [],
      list: [],
      pin: { lat: 8.99, lng: 38.76, precision: "approx", zoom: 14 },
      directions: null,
      street_address: null,
    },
    seller: { alias: "seller", business_name: null, previous_alias: null, member_since: null },
    contact_channels: [],
    counts: { views: 0, shares: 0, saves: 0 },
    viewer: { owner: false, saved: false },
  };
}

describe("ad page view mapping", () => {
  it("AV-1 price basis is the unit's noun: other text, the label without its own preposition, English fallback or null (INC-2048)", () => {
    const doc = document();
    doc.price.unit = "other";
    doc.price.unit_text = "basket";
    expect(adPageView(doc, "am").basisLabel).toBe("basket");
    doc.price.unit = "per_piece";
    expect(adPageView(doc, "am").basisLabel).toBe("ቁራጭ");
    expect(adPageView(doc, "en").basisLabel).toBe("Piece");
    doc.price.unit_label = { en: "Per Piece", am: "" };
    expect(adPageView(doc, "am").basisLabel).toBe("Piece");
    doc.price.unit_label = { en: "Whole lot", am: null };
    expect(adPageView(doc, "en").basisLabel).toBeNull();
    doc.price.unit_label = null;
    expect(adPageView(doc, "am").basisLabel).toBeNull();
  });
  it("AV-1b a third language with no label of its own reads the English (catalogText)", () => {
    const doc = document();
    doc.price.unit = "per_piece";
    expect(adPageView(doc, "om").basisLabel).toBe("Piece");
  });
  it("AV-1c the ad page's price line says the unit once, as the card does (INC-2048)", () => {
    const doc = document();
    doc.price.unit = "hourly";
    doc.price.unit_label = { en: "Per Hour", am: "በሰዓት" };
    const words = i18nStandIn(en);
    const line = (language: string) =>
      priceLine(
        {
          mode: "fixed",
          amount: 200,
          currency: "ETB",
          period: "hour",
          bp: null,
          unit: adPageView(doc, language).basisLabel ?? null,
        },
        words,
        "—",
        language,
      );
    expect(line("en")).toBe("200 ETB per Hour");
    expect(line("en")).not.toMatch(/per per/i);
  });
  it("AV-2 contact preferences carry shown channel names and no values", () => {
    const doc = document();
    doc.contact_channels = ["phone", "telegram"];
    expect(adPageView(doc, "en").contactPref).toEqual({
      phone: { show: true },
      telegram: { show: true },
    });
    doc.contact_channels = [];
    expect(adPageView(doc, "en").contactPref).toEqual({});
  });
  it("AV-2b a preferred channel travels with the shown channels; Messages, an absent key and a channel that is not shown carry no key (DEC-722)", () => {
    const doc = document();
    doc.contact_channels = ["phone", "telegram"];
    doc.preferred = "telegram";
    expect(adPageView(doc, "en").contactPref).toEqual({
      phone: { show: true },
      telegram: { show: true },
      preferred: "telegram",
    });
    doc.preferred = "messages";
    expect(adPageView(doc, "en").contactPref).not.toHaveProperty("preferred");
    doc.preferred = "whatsapp";
    expect(adPageView(doc, "en").contactPref).not.toHaveProperty("preferred");
  });
  it("AV-3 sold outranks reserved and reduced; plain has no ribbon", () => {
    const doc = document();
    expect(adPageView(doc, "en").ribbon).toBeNull();
    doc.price.was = 120;
    expect(adPageView(doc, "en").ribbon).toBe("feed.priceReduced");
    doc.reserved = true;
    expect(adPageView(doc, "en").ribbon).toBe("feed.reserved");
    doc.sold_word = "sold";
    expect(adPageView(doc, "en").ribbon).toBe("feed.ribbon.sold");
  });
  it("AV-4 embedded single and multiple choices retain their definition and option labels", () => {
    const doc = document();
    doc.attributes = { fuel: "petrol", features: ["aircon", "camera"] };
    doc.definitions = [
      {
        attribute_id: "fuel-id",
        attr_key: "fuel",
        attr_type: "single_select",
        name_en: "Fuel",
        name_am: "ነዳጅ",
        options: [{ value: "petrol", label_en: "Petrol", label_am: "ቤንዚን" }],
      },
      {
        attribute_id: "features-id",
        attr_key: "features",
        attr_type: "multi_select",
        name_en: "Features",
        name_am: "ባህሪያት",
        options: [
          { value: "aircon", label_en: "Air conditioning", label_am: "ማቀዝቀዣ" },
          { value: "camera", label_en: "Camera", label_am: "ካሜራ" },
        ],
      },
    ];
    const view = adPageView(doc, "am");
    expect(
      view.definitions.map(({ attrType, nameEn, nameAm }) => ({ attrType, nameEn, nameAm })),
    ).toEqual([
      { attrType: "single_select", nameEn: "Fuel", nameAm: "ነዳጅ" },
      { attrType: "multi_select", nameEn: "Features", nameAm: "ባህሪያት" },
    ]);
    expect(
      view.attributeOptions["fuel"]?.map(({ value, labelEn, labelAm }) => ({
        value,
        labelEn,
        labelAm,
      })),
    ).toEqual([{ value: "petrol", labelEn: "Petrol", labelAm: "ቤንዚን" }]);
    expect(
      view.attributeOptions["features"]?.map(({ value, labelEn, labelAm }) => ({
        value,
        labelEn,
        labelAm,
      })),
    ).toEqual([
      { value: "aircon", labelEn: "Air conditioning", labelAm: "ማቀዝቀዣ" },
      { value: "camera", labelEn: "Camera", labelAm: "ካሜራ" },
    ]);
    expect(view.attributes).toEqual({ fuel: "petrol", features: ["aircon", "camera"] });
  });
  it("AV-5 a null shown pin maps to no pin and leaves the rest unchanged", () => {
    const doc = document();
    const before = adPageView(doc, "en");
    doc.places.pin = null;
    expect(adPageView(doc, "en")).toEqual({
      ...before,
      pin: null,
      pinZoom: null,
    });
  });
  it("AV-6 a number definition without answered options keeps an empty list under its key", () => {
    const doc = document();
    doc.attributes = { mileage: 12000 };
    doc.definitions = [
      {
        attribute_id: "mileage-id",
        attr_key: "mileage",
        attr_type: "number",
        name_en: "Mileage",
        name_am: null,
      },
    ];
    expect(adPageView(doc, "en").attributeOptions).toEqual({ mileage: [] });
  });
});

it("AV-7 the buyer's mapping says buyer and carries no value", () => {
  const doc = document();
  doc.contact_channels = ["phone", "telegram"];
  const view = adPageView(doc, "en");
  expect(view.actor).toBe("buyer");
  expect(Object.values(view.contactPref)).toEqual([{ show: true }, { show: true }]);
});

it("AV-11 the document's level key travels into the view, any key (P-2 (c) c2a); its look only when the level object names that key", () => {
  const doc = document();
  expect(adPageView(doc, "en").tier).toBe(doc.tier);
  expect(adPageView(doc, "en").look).toBeNull();
  doc.tier = "lvl-fourth";
  expect(adPageView(doc, "en").tier).toBe("lvl-fourth");
  doc.level = { key: "lvl-fourth", placement: "top", badge: true };
  expect(adPageView(doc, "en").look).toEqual({ placement: "top", badge: true });
  doc.level = { key: "lvl-other", placement: "top", badge: true };
  expect(adPageView(doc, "en").look).toBeNull();
  doc.tier = "";
  expect(adPageView(doc, "en").tier).toBeNull();
  expect(adPageView(doc, "en").look).toBeNull();
});

it("AV-12 the flag's word is the document's own level name, by the reader's language; NULL names answer no word (ruling 6 §3)", () => {
  const doc = document();
  doc.tier = "lvl-a";
  expect(adPageLevelName(doc, "en")).toBeNull();
  doc.level = { key: "lvl-a", placement: "top", badge: true, name_en: "Level A", name_am: "ደረጃ ሀ" };
  expect(adPageLevelName(doc, "en")).toBe("Level A");
  expect(adPageLevelName(doc, "am")).toBe("ደረጃ ሀ");
  doc.level = { key: "lvl-a", placement: "top", badge: true, name_en: "Level A", name_am: null };
  expect(adPageLevelName(doc, "am")).toBe("Level A");
  doc.level = { key: "lvl-a", placement: "top", badge: true, name_en: null, name_am: null };
  expect(adPageLevelName(doc, "en")).toBeNull();
  expect(adPageLevelName(doc, "am")).toBeNull();
  doc.level = { key: "lvl-a", placement: "top", badge: true };
  expect(adPageLevelName(doc, "en")).toBeNull();
  doc.level = { key: "lvl-other", placement: "top", badge: true, name_en: "Other", name_am: null };
  expect(adPageLevelName(doc, "en")).toBeNull();
});

it("AV-9 the coverage places' names travel into the view in the document's order (INC-940)", () => {
  const doc = document();
  doc.places.coverage = ["b", "a"];
  doc.places.list = [
    {
      id: "b",
      name_en: "Bole",
      name_am: null,
      level: "subcity",
      slug: "bole",
      country_code: "ET",
      position: 0,
      map_visible: true,
    },
    {
      id: "a",
      name_en: "Addis Ababa",
      name_am: null,
      level: "city",
      slug: "addis-ababa",
      country_code: "ET",
      position: 1,
      map_visible: true,
    },
  ];
  expect(adPageView(doc, "en").placeList).toEqual([
    { id: "b", nameEn: "Bole" },
    { id: "a", nameEn: "Addis Ababa" },
  ]);
});

it("AV-10 a place's path travels into the view, country first (INC-949)", () => {
  const doc = document();
  doc.places.list = [
    {
      id: "b",
      name_en: "Bole",
      name_am: null,
      level: "sub_city",
      slug: "bole",
      country_code: "ET",
      position: 1,
      map_visible: true,
      path: [
        { id: "et", name_en: "Ethiopia", name_am: null, level: "country", slug: "et" },
        { id: "a", name_en: "Addis Ababa", name_am: null, level: "city", slug: "addis-ababa" },
      ],
    },
  ];
  expect(adPageView(doc, "en").placeList).toEqual([
    {
      id: "b",
      nameEn: "Bole",
      path: [
        { id: "et", nameEn: "Ethiopia" },
        { id: "a", nameEn: "Addis Ababa" },
      ],
    },
  ]);
});

it("AV-8 a definition's fact_rank and is_filterable travel into the view", () => {
  const doc = document();
  doc.definitions = [
    { attr_key: "distance", attr_type: "number", fact_rank: 2, is_filterable: true },
  ];
  expect(adPageView(doc, "en").definitions[0]).toMatchObject({ factRank: 2, isFilterable: true });
  doc.definitions = [{ attr_key: "distance", attr_type: "number" }];
  expect(adPageView(doc, "en").definitions[0]).toMatchObject({
    factRank: null,
    isFilterable: false,
  });
});

describe("Stage 2 C2 — the ad's translation (screen law 10)", () => {
  const translated = (translation: PublicListingDoc["translation"]) => ({
    ...document(),
    attributes: { note: "Pickup only", size: 3, colour: "red" },
    translation,
  });
  const WORDS = {
    language: "am",
    title: "ማስታወቂያ",
    description: "መግለጫ",
    answers: { note: "ራስዎ ይውሰዱ" },
  };

  it("AVT-1 a translation into the page's language is read; any other language, or none, draws the original", () => {
    expect(adTranslationOf(translated(WORDS), "am")).toEqual({
      language: "am",
      title: "ማስታወቂያ",
      description: "መግለጫ",
      answers: { note: "ራስዎ ይውሰዱ" },
    });
    expect(adTranslationOf(translated(WORDS), "AM")?.title).toBe("ማስታወቂያ");
    expect(adTranslationOf(translated(WORDS), "en")).toBeNull();
    expect(adTranslationOf(translated(null), "am")).toBeNull();
    expect(adTranslationOf(document(), "am")).toBeNull();
  });

  it("AVT-2 a malformed translation is never drawn", () => {
    for (const bad of [
      "words",
      [WORDS],
      { ...WORDS, title: "" },
      { ...WORDS, title: 7 },
      { ...WORDS, description: 7 },
      { ...WORDS, answers: ["ራስዎ ይውሰዱ"] },
      { ...WORDS, answers: { note: 7 } },
      { ...WORDS, language: null },
    ]) {
      expect(adTranslationOf(translated(bad as PublicListingDoc["translation"]), "am")).toBeNull();
    }
    expect(
      adTranslationOf(translated({ ...WORDS, description: null, answers: null }), "am"),
    ).toEqual({
      language: "am",
      title: "ማስታወቂያ",
      description: null,
      answers: {},
    });
  });

  it("AVT-3 the translated document replaces the title, the description it holds and the written answers only", () => {
    const doc = translated(WORDS);
    const words = adTranslationOf(doc, "am");
    if (words === null) throw new Error("translation missing");
    const shown = withAdTranslation(doc, {
      ...words,
      answers: { ...words.answers, size: "ሦስት", missing: "የለም" },
    });
    expect(shown.title).toBe("ማስታወቂያ");
    expect(shown.description).toBe("መግለጫ");
    expect(shown.attributes).toEqual({ note: "ራስዎ ይውሰዱ", size: 3, colour: "red" });
    expect(shown.price).toBe(doc.price);
    expect(doc.title).toBe("Ad");
    expect(withAdTranslation(doc, { ...words, description: null }).description).toBe("Description");
  });
});
