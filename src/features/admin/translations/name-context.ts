import {
  entityRowKey,
  type AiEntityItem,
  type EntityTranslationRow,
  type EntityType,
} from "./translations-service";

/**
 * Lane LRT, item 1 — WHAT THE TRANSLATOR IS TOLD ABOUT A NAME.
 *
 * A category, a place, a question (an attribute) or one of its answers reaches the translator as a
 * word or two; alone, "Roast Level" can be read as the grade of a snack. This builder writes the
 * note that travels with it (`context` of the route's item): where the name stands in the
 * catalogue, in English alone, from the catalogue's own English names — no word of a market or a
 * language is written here (K4), and a place's kind is the row's own value.
 *
 * The note is whole facts joined by "; ", the most useful first. A fact that would take the note
 * past the route's limit is left out whole: nothing is cut, never inside a word. A list names five
 * and then says how many more.
 *
 * `entityItemOf` is THE ONE MAKER of a name item (name-context.census.test.ts judges): the bulk
 * run and a row's button both send what it made. Pure: it reads no service; name-catalogue.ts
 * reads the lists and hands them in.
 */

/** A question as the note needs it (the attributes reader's row fits). */
export interface QuestionFact {
  id: string;
  nameEn: string;
  helpTextEn: string | null;
  unit: string | null;
  options: readonly { value: string; labelEn: string; active?: boolean }[];
}

/** Which category asks which question (the attribute-categories reader's row fits). */
export interface LinkFact {
  attributeId: string;
  categoryId: string;
  /** The category's English name. */
  nameEn: string;
}

/** A category as the note needs it (the categories reader's row fits). */
export interface CategoryFact {
  id: string;
  parentId: string | null;
  nameEn: string;
  displayOrder: number;
  secondaryParentNames: readonly string[];
}

/** A place as the note needs it (the locations reader's row fits). */
export interface PlaceFact {
  id: string;
  parentId: string | null;
  level: string;
  nameEn: string;
}

/** The lists read for a press; a list the kinds in hand do not need is absent. */
export interface NameParts {
  attributes?: readonly QuestionFact[] | undefined;
  links?: readonly LinkFact[] | undefined;
  categories?: readonly CategoryFact[] | undefined;
  places?: readonly PlaceFact[] | undefined;
}

/** The lists indexed once, so a run of thousands of names looks each fact up by id. */
export interface NameCatalogue {
  questions: ReadonlyMap<string, QuestionFact>;
  /** question id → the names of the categories that ask it, in the reader's order. */
  askedIn: ReadonlyMap<string, readonly string[]>;
  /** category id → the ids of the questions it asks, in the reader's order. */
  asks: ReadonlyMap<string, readonly string[]>;
  categories: ReadonlyMap<string, CategoryFact>;
  /** parent id ("" for the top) → its categories, in their display order. */
  under: ReadonlyMap<string, readonly CategoryFact[]>;
  places: ReadonlyMap<string, PlaceFact>;
}

/** How many names a list says before it counts the rest. */
export const NAMES_SHOWN = 5;

const TOP = "";

function pushTo<Value>(map: Map<string, Value[]>, key: string, value: Value): void {
  const list = map.get(key);
  if (list === undefined) map.set(key, [value]);
  else list.push(value);
}

export function nameCatalogueOf(parts: NameParts): NameCatalogue {
  const questions = new Map<string, QuestionFact>();
  for (const question of parts.attributes ?? []) questions.set(question.id, question);

  const askedIn = new Map<string, string[]>();
  const asks = new Map<string, string[]>();
  for (const link of parts.links ?? []) {
    pushTo(askedIn, link.attributeId, link.nameEn);
    pushTo(asks, link.categoryId, link.attributeId);
  }

  const categories = new Map<string, CategoryFact>();
  const under = new Map<string, CategoryFact[]>();
  const ordered = [...(parts.categories ?? [])].sort(
    (a, b) => a.displayOrder - b.displayOrder || (a.nameEn < b.nameEn ? -1 : 1),
  );
  for (const category of ordered) {
    categories.set(category.id, category);
    pushTo(under, category.parentId ?? TOP, category);
  }

  const places = new Map<string, PlaceFact>();
  for (const place of parts.places ?? []) places.set(place.id, place);

  return { questions, askedIn, asks, categories, under, places };
}

/** One line of white space, so a help text written on several lines stays one fact. */
function clean(text: string | null | undefined): string {
  return (text ?? "").replace(/\s+/g, " ").trim();
}

/** `A, B, C, D, E and 2 more`; "" for no name. */
function listed(names: readonly string[]): string {
  const real = names.map(clean).filter((name) => name !== "");
  if (real.length === 0) return "";
  const shown = real.slice(0, NAMES_SHOWN).join(", ");
  const rest = real.length - NAMES_SHOWN;
  return rest > 0 ? `${shown} and ${rest} more` : shown;
}

/** `label: value`, or null when there is no value to say. */
function fact(label: string, value: string): string | null {
  return value === "" ? null : `${label}: ${value}`;
}

const OPTION_FIELD = "option:";
/** The field that holds a question's own name; a category's and a place's is `name`. */
const QUESTION_NAME_FIELD = "label";
const NAME_FIELD = "name";

function questionFacts(
  question: QuestionFact,
  field: string,
  catalogue: NameCatalogue,
): (string | null)[] {
  const asked = fact("asked in", listed(catalogue.askedIn.get(question.id) ?? []));
  const answers = question.options.filter((option) => option.active !== false);
  if (field.startsWith(OPTION_FIELD)) {
    const value = field.slice(OPTION_FIELD.length);
    return [
      fact("an answer to the question", clean(question.nameEn)),
      asked,
      fact(
        "other answers",
        listed(answers.filter((option) => option.value !== value).map((option) => option.labelEn)),
      ),
    ];
  }
  if (field !== QUESTION_NAME_FIELD)
    return [fact(`the field ${field} of the question`, clean(question.nameEn)), asked];
  return [
    asked,
    fact("help", clean(question.helpTextEn)),
    fact("answers", listed(answers.map((option) => option.labelEn))),
    fact("unit", clean(question.unit)),
  ];
}

function categoryFacts(
  category: CategoryFact,
  field: string,
  catalogue: NameCatalogue,
): (string | null)[] {
  const parent =
    category.parentId === null ? undefined : catalogue.categories.get(category.parentId);
  const beside = (catalogue.under.get(category.parentId ?? TOP) ?? []).filter(
    (other) => other.id !== category.id,
  );
  const asked = (catalogue.asks.get(category.id) ?? []).map(
    (id) => catalogue.questions.get(id)?.nameEn ?? "",
  );
  return [
    field === NAME_FIELD
      ? null
      : fact(`the field ${field} of the category`, clean(category.nameEn)),
    fact("under", clean(parent?.nameEn)),
    fact("also under", listed(category.secondaryParentNames)),
    fact("contains", listed((catalogue.under.get(category.id) ?? []).map((child) => child.nameEn))),
    fact("asks", listed(asked)),
    fact("beside", listed(beside.map((other) => other.nameEn))),
  ];
}

function placeFacts(place: PlaceFact, field: string, catalogue: NameCatalogue): (string | null)[] {
  const within: string[] = [];
  const seen = new Set<string>([place.id]);
  let parent = place.parentId === null ? undefined : catalogue.places.get(place.parentId);
  while (parent !== undefined && !seen.has(parent.id)) {
    seen.add(parent.id);
    within.push(clean(parent.nameEn));
    parent = parent.parentId === null ? undefined : catalogue.places.get(parent.parentId);
  }
  return [
    field === NAME_FIELD ? null : fact(`the field ${field} of the place`, clean(place.nameEn)),
    fact("kind", clean(place.level)),
    fact("in", within.filter((name) => name !== "").join(", ")),
  ];
}

function factsOf(
  address: { type: EntityType; id: string; field: string },
  catalogue: NameCatalogue,
): (string | null)[] {
  if (address.type === "attribute") {
    const question = catalogue.questions.get(address.id);
    return question === undefined ? [] : questionFacts(question, address.field, catalogue);
  }
  if (address.type === "category") {
    const category = catalogue.categories.get(address.id);
    return category === undefined ? [] : categoryFacts(category, address.field, catalogue);
  }
  const place = catalogue.places.get(address.id);
  return place === undefined ? [] : placeFacts(place, address.field, catalogue);
}

/**
 * The note of one name: its facts in order, each added only while the note stays inside `max`
 * characters. "" for a name the catalogue does not hold (made after the lists were read).
 */
export function nameNote(
  address: { type: EntityType; id: string; field: string },
  catalogue: NameCatalogue,
  max: number,
): string {
  let note = "";
  for (const next of factsOf(address, catalogue)) {
    if (next === null) continue;
    const longer = note === "" ? next : `${note}; ${next}`;
    if (longer.length <= max) note = longer;
  }
  return note;
}

/** The ONE maker of a name item: its key carries its field, its note is the builder's. */
export function entityItemOf(
  row: Pick<EntityTranslationRow, "entityType" | "entityId" | "field" | "sourceValue">,
  catalogue: NameCatalogue,
  max: number,
): AiEntityItem {
  const context = nameNote(
    { type: row.entityType, id: row.entityId, field: row.field },
    catalogue,
    max,
  );
  return {
    key: entityRowKey(row.entityType, row.entityId, row.field),
    source: row.sourceValue ?? "",
    type: row.entityType,
    id: row.entityId,
    field: row.field,
    ...(context === "" ? {} : { context }),
  } as AiEntityItem;
}
