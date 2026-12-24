import { describe, expect, it } from "vitest";

import {
  NAMES_SHOWN,
  entityItemOf,
  nameCatalogueOf,
  nameNote,
  type CategoryFact,
  type LinkFact,
  type PlaceFact,
  type QuestionFact,
} from "./name-context";

/**
 * Lane LRT, item 1 — the note a name carries to the translator: whole English facts, the most
 * useful first, inside the route's limit; and the one maker of a name item.
 */
const MAX = 500;

const roast: QuestionFact = {
  id: "q-roast",
  nameEn: "Roast Level",
  helpTextEn: "How dark the beans\nwere roasted.",
  unit: null,
  options: [
    { value: "light", labelEn: "Light" },
    { value: "medium", labelEn: "Medium" },
    { value: "dark", labelEn: "Dark" },
    { value: "old", labelEn: "Retired", active: false },
  ],
};
const weight: QuestionFact = {
  id: "q-weight",
  nameEn: "Net Weight",
  helpTextEn: null,
  unit: "kg",
  options: [],
};

const category = (
  id: string,
  nameEn: string,
  parentId: string | null,
  displayOrder: number,
  secondaryParentNames: string[] = [],
): CategoryFact => ({ id, nameEn, parentId, displayOrder, secondaryParentNames });

const categories = [
  category("c-food", "Food & Drinks", null, 1),
  category("c-home", "Home", null, 2),
  category("c-coffee", "Coffee", "c-food", 1, ["Gifts"]),
  category("c-tea", "Tea", "c-food", 2),
  category("c-beans", "Coffee Beans", "c-coffee", 1),
  category("c-ground", "Ground Coffee", "c-coffee", 2),
];

const links: LinkFact[] = [
  { attributeId: "q-roast", categoryId: "c-coffee", nameEn: "Coffee" },
  { attributeId: "q-roast", categoryId: "c-beans", nameEn: "Coffee Beans" },
  { attributeId: "q-weight", categoryId: "c-coffee", nameEn: "Coffee" },
];

const place = (id: string, nameEn: string, level: string, parentId: string | null): PlaceFact => ({
  id,
  nameEn,
  level,
  parentId,
});

const catalogue = nameCatalogueOf({
  attributes: [roast, weight],
  links,
  categories,
  places: [
    place("p-ke", "Kenya", "country", null),
    place("p-nbo", "Nairobi County", "region", "p-ke"),
    place("p-west", "Westlands", "city", "p-nbo"),
  ],
});

describe("the note of a name (lane LRT)", () => {
  it("NCX-1 a question says the categories that ask it, its help text, its answers and its unit, in that order", () => {
    expect(nameNote({ type: "attribute", id: "q-roast", field: "label" }, catalogue, MAX)).toBe(
      "asked in: Coffee, Coffee Beans; help: How dark the beans were roasted.; answers: Light, Medium, Dark",
    );
    expect(nameNote({ type: "attribute", id: "q-weight", field: "label" }, catalogue, MAX)).toBe(
      "asked in: Coffee; unit: kg",
    );
  });

  it("NCX-2 an answer says its question, that question's categories and the answers beside it", () => {
    expect(
      nameNote({ type: "attribute", id: "q-roast", field: "option:medium" }, catalogue, MAX),
    ).toBe(
      "an answer to the question: Roast Level; asked in: Coffee, Coffee Beans; other answers: Light, Dark",
    );
  });

  it("NCX-3 a category says its parent, its other parents, the names under it, the questions it asks and the names beside it", () => {
    expect(nameNote({ type: "category", id: "c-coffee", field: "name" }, catalogue, MAX)).toBe(
      "under: Food & Drinks; also under: Gifts; contains: Coffee Beans, Ground Coffee; asks: Roast Level, Net Weight; beside: Tea",
    );
    // A top category has no parent to say; the names beside it are the other top ones.
    expect(nameNote({ type: "category", id: "c-food", field: "name" }, catalogue, MAX)).toBe(
      "contains: Coffee, Tea; beside: Home",
    );
  });

  it("NCX-4 a place says its kind, the row's own value, and what it lies in, nearest first", () => {
    expect(nameNote({ type: "location", id: "p-west", field: "name" }, catalogue, MAX)).toBe(
      "kind: city; in: Nairobi County, Kenya",
    );
    expect(nameNote({ type: "location", id: "p-ke", field: "name" }, catalogue, MAX)).toBe(
      "kind: country",
    );
  });

  it("NCX-5 a field that is neither the name nor an answer says which field of which question, category or place it is", () => {
    expect(nameNote({ type: "attribute", id: "q-roast", field: "help_text" }, catalogue, MAX)).toBe(
      "the field help_text of the question: Roast Level; asked in: Coffee, Coffee Beans",
    );
    expect(
      nameNote({ type: "category", id: "c-tea", field: "description" }, catalogue, MAX),
    ).toMatch(/^the field description of the category: Tea; under: Food & Drinks/);
    expect(nameNote({ type: "location", id: "p-nbo", field: "alias" }, catalogue, MAX)).toBe(
      "the field alias of the place: Nairobi County; kind: region; in: Kenya",
    );
  });

  it("NCX-6 a fact that does not fit is left out whole: the note stays inside the limit and ends at a whole fact, and a later, shorter fact still travels", () => {
    const whole =
      "asked in: Coffee, Coffee Beans; help: How dark the beans were roasted.; answers: Light, Medium, Dark";
    const first = "asked in: Coffee, Coffee Beans";
    const withoutHelp = `${first}; answers: Light, Medium, Dark`;
    const withoutAnswers = `${first}; help: How dark the beans were roasted.`;
    // One character short of the whole: the last fact is dropped whole.
    expect(
      nameNote({ type: "attribute", id: "q-roast", field: "label" }, catalogue, whole.length - 1),
    ).toBe(withoutAnswers);
    // Room for the answers but not for the longer help text: the help is dropped whole and the
    // shorter fact after it still travels.
    expect(
      nameNote({ type: "attribute", id: "q-roast", field: "label" }, catalogue, withoutHelp.length),
    ).toBe(withoutHelp);
    expect(
      nameNote({ type: "attribute", id: "q-roast", field: "label" }, catalogue, first.length),
    ).toBe(first);
    // The first fact no longer fits; the one short fact that does is the whole note.
    expect(
      nameNote({ type: "attribute", id: "q-roast", field: "label" }, catalogue, first.length - 1),
    ).toBe("answers: Light, Medium, Dark");
    expect(nameNote({ type: "attribute", id: "q-roast", field: "label" }, catalogue, 10)).toBe("");
    for (let max = 0; max <= whole.length; max += 1) {
      const note = nameNote({ type: "attribute", id: "q-roast", field: "label" }, catalogue, max);
      expect(note.length).toBeLessThanOrEqual(max);
      // Every part of the note is one of the whole facts: nothing was cut.
      for (const part of note === "" ? [] : note.split("; "))
        expect(whole.split("; ")).toContain(part);
    }
  });

  it("NCX-7 a list names five and then counts the rest", () => {
    const many = Array.from({ length: NAMES_SHOWN + 3 }, (_, i) =>
      category(`c-${i}`, `Shelf ${i}`, "c-root", i),
    );
    const wide = nameCatalogueOf({
      categories: [category("c-root", "Root", null, 0), ...many],
      links: many.map((item) => ({
        attributeId: "q-roast",
        categoryId: item.id,
        nameEn: item.nameEn,
      })),
      attributes: [roast],
    });
    expect(nameNote({ type: "category", id: "c-root", field: "name" }, wide, MAX)).toBe(
      "contains: Shelf 0, Shelf 1, Shelf 2, Shelf 3, Shelf 4 and 3 more",
    );
    expect(nameNote({ type: "attribute", id: "q-roast", field: "label" }, wide, MAX)).toMatch(
      /^asked in: Shelf 0, Shelf 1, Shelf 2, Shelf 3, Shelf 4 and 3 more; /,
    );
    const five = nameCatalogueOf({
      categories: [category("c-root", "Root", null, 0), ...many.slice(0, 5)],
    });
    expect(nameNote({ type: "category", id: "c-root", field: "name" }, five, MAX)).toBe(
      "contains: Shelf 0, Shelf 1, Shelf 2, Shelf 3, Shelf 4",
    );
  });

  it("NCX-8 two answers of one question get two keys, each with its field, its address and its own note", () => {
    const row = (field: string, sourceValue: string) => ({
      entityType: "attribute" as const,
      entityId: "q-roast",
      field,
      sourceValue,
    });
    const light = entityItemOf(row("option:light", "Light"), catalogue, MAX);
    const dark = entityItemOf(row("option:dark", "Dark"), catalogue, MAX);
    expect(light).toEqual({
      key: "attribute:q-roast:option:light",
      source: "Light",
      type: "attribute",
      id: "q-roast",
      field: "option:light",
      context:
        "an answer to the question: Roast Level; asked in: Coffee, Coffee Beans; other answers: Medium, Dark",
    });
    expect(dark.key).toBe("attribute:q-roast:option:dark");
    expect(dark.key).not.toBe(light.key);
    expect(dark.context).toContain("other answers: Light, Medium");
  });

  it("NCX-9 rows of a second market and language give the same English shape: the note is the catalogue's English names and the place's own kind", () => {
    const other = nameCatalogueOf({
      places: [
        place("p-ng", "Nigeria", "country", null),
        place("p-la", "Lagos", "state", "p-ng"),
        place("p-ik", "Ikeja", "local government area", "p-la"),
      ],
      categories: [category("c-a", "Vehicles", null, 1), category("c-b", "Cars", "c-a", 1)],
    });
    expect(nameNote({ type: "location", id: "p-ik", field: "name" }, other, MAX)).toBe(
      "kind: local government area; in: Lagos, Nigeria",
    );
    expect(nameNote({ type: "category", id: "c-b", field: "name" }, other, MAX)).toBe(
      "under: Vehicles",
    );
    // The note does not depend on the language asked for: the builder is given none.
    expect(nameNote.length).toBe(3);
  });

  it("NCX-10 a name the catalogue does not hold travels with no note, never an empty one", () => {
    const item = entityItemOf(
      { entityType: "category", entityId: "c-new", field: "name", sourceValue: "New" },
      catalogue,
      MAX,
    );
    expect(item).toEqual({
      key: "category:c-new:name",
      source: "New",
      type: "category",
      id: "c-new",
      field: "name",
    });
    expect(item).not.toHaveProperty("context");
  });
});
