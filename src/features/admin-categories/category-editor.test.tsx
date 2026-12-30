import { loadSelectList } from "@/components/select-list-loader";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import type { GuardFn } from "@/features/auth/mfa/use-step-up";

const create = vi.fn((_input: unknown) => Promise.resolve("new-id"));
const markets = vi.fn((_input: unknown) => Promise.resolve());
const update = vi.fn((_input: unknown) => Promise.resolve());
const retire = vi.fn((_input: unknown) => Promise.resolve());
const addPointer = vi.fn((_input: unknown) => Promise.resolve());
const remove = vi.fn((_input: unknown) => Promise.resolve());
const suggest = vi.fn(
  (_input: unknown): Promise<{ icon: string; fallback: boolean }> => new Promise(() => {}),
);
const idle = (mutateAsync: (input: unknown) => Promise<unknown>) => ({
  mutateAsync,
  isPending: false,
});

vi.mock("@/i18n", () => ({
  useI18n: () => ({ ...i18nStandIn(), has: () => false, language: "en" }),
}));
vi.mock("@/lib/use-settling", () => ({ useSettling: () => false }));
vi.mock("./category-image-dialog", () => ({ CategoryImagePanel: () => null }));
vi.mock("./category-images-service", () => ({
  suggestCategoryIcon: (input: unknown) => suggest(input),
}));
vi.mock("@/features/admin/users/use-admin-users", () => ({
  useCountries: () => ({
    data: [
      { code: "AA", nameEn: "Scratch A" },
      { code: "BB", nameEn: "Scratch B" },
    ],
    error: null,
    isLoading: false,
    refetch: vi.fn(),
  }),
}));
vi.mock("./use-categories", () => ({
  ADMIN_CATEGORIES_KEY: ["admin-categories"],
  useCreateCategory: () => idle(create),
  useUpdateCategory: () => idle(update),
  useSetCategoryMarkets: () => idle(markets),
  useReorderCategories: () => idle(() => Promise.resolve()),
  useRetireCategory: () => idle(retire),
  useAddCategoryPointer: () => idle(addPointer),
  useDeleteCategory: () => idle(remove),
  useCategoryPointers: () => ({ isLoading: false, error: null, data: [] }),
  useMoveCategoryPointer: () => idle(() => Promise.resolve()),
  useRemoveCategoryPointer: () => idle(() => Promise.resolve()),
  useSetPrimaryPointer: () => idle(() => Promise.resolve()),
  useSetCategoryWindow: () => idle(() => Promise.resolve()),
}));

import type { CategoryNode } from "./categories-service";
import {
  AddPointerDialog,
  CategoryEditorDialog,
  CategoryCountriesDialog,
  CategoryPathsDialog,
  DeleteCategoryDialog,
  RetireCategoryDialog,
} from "./category-dialogs";

const guard: GuardFn = (action) => Promise.resolve(action());

function node(id: string, extra: Partial<CategoryNode> = {}): CategoryNode {
  return {
    id,
    parentId: null,
    slug: id,
    nameEn: id,
    icon: "Car",
    displayOrder: 7,
    isActive: true,
    isCatchall: false,
    allowListings: true,
    priceEnabled: true,
    expiryDays: null,
    visibleFrom: null,
    visibleUntil: null,
    listingCount: 0,
    markets: { mode: "every" },
    hasImage: false,
    attributeCount: 0,
    cardAttributeCount: 0,
    secondaryParentNames: [],
    depth: 0,
    ...extra,
  };
}

const refusalOf = (field: string) =>
  document.querySelector(`[data-testid="form-field-refusal"][data-field="${field}"]`);

function mountEditor(category: CategoryNode | null) {
  render(
    <CategoryEditorDialog
      mode={category === null ? "create" : "edit"}
      category={category}
      parents={[]}
      guard={guard}
      mayScope
      mayPlace
      openedBy="test"
      onClose={() => {}}
    />,
  );
}

beforeEach(() => {
  for (const fn of [create, update, retire, addPointer, remove, markets]) fn.mockClear();
});

describe("the categories console's forms on the one Field (L4, DEC-339)", () => {
  it("KFC-1 a blank name is refused under the name; the gate stays closed and nothing is sent", async () => {
    mountEditor(null);
    fireEvent.click(await waitFor(() => screen.getByTestId("category-create-submit")));
    await waitFor(() => expect(refusalOf("category-create-name")).not.toBeNull());
    expect(refusalOf("category-create-name")?.textContent).toBe("post.refusal.required");
    expect(screen.getByTestId("category-create-name")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByTestId("category-create-name")).toHaveAttribute(
      "aria-describedby",
      "category-create-name-refusal",
    );
    expect(screen.queryByTestId("category-dialog-error")).toBeNull();
    expect(create).not.toHaveBeenCalled();
  });

  it("KFC-2 once the name is given the gate opens, the refusal goes and the create is sent", async () => {
    mountEditor(null);
    fireEvent.click(await waitFor(() => screen.getByTestId("category-create-submit")));
    await waitFor(() => expect(refusalOf("category-create-name")).not.toBeNull());
    fireEvent.change(screen.getByTestId("category-create-name"), { target: { value: "Cars" } });
    await waitFor(() => expect(refusalOf("category-create-name")).toBeNull());
    fireEvent.click(screen.getByTestId("category-create-submit"));
    await waitFor(() => expect(create).toHaveBeenCalledTimes(1));
    expect(create.mock.calls[0]?.[0]).toMatchObject({ nameEn: "Cars", expiryDays: null });
  });

  it("KFC-3 an expiry that is not a whole number of at least 1 is refused under it; 30 is sent", async () => {
    mountEditor(node("cat-a"));
    const expiry = await waitFor(() => screen.getByTestId("category-edit-expiry"));
    for (const raw of ["0", "1.5", "abc", "-3"]) {
      fireEvent.change(expiry, { target: { value: raw } });
      fireEvent.click(screen.getByTestId("category-edit-submit"));
      await waitFor(() =>
        expect(refusalOf("category-edit-expiry")?.textContent).toBe("post.refusal.badType"),
      );
      expect(expiry).toHaveAttribute("aria-invalid", "true");
    }
    expect(update).not.toHaveBeenCalled();
    fireEvent.change(expiry, { target: { value: "30" } });
    fireEvent.click(screen.getByTestId("category-edit-submit"));
    await waitFor(() => expect(update).toHaveBeenCalledTimes(1));
    expect(update.mock.calls[0]?.[0]).toMatchObject({ expiryDays: 30, displayOrder: 7 });
    expect(refusalOf("category-edit-expiry")).toBeNull();
  });

  it("KFC-4 the order box shows the stored order, read-only, inside the Field", async () => {
    mountEditor(node("cat-a", { displayOrder: 12 }));
    const order = await waitFor(() => screen.getByTestId("category-edit-order"));
    expect(order).toHaveValue("12");
    expect(order).toHaveAttribute("readonly");
    expect(order.closest('[data-form-field][data-field="category-edit-order"]')).not.toBeNull();
  });

  it("KFC-5 a blank delete confirmation is the gate's; a wrong one stays the dialog's own words", async () => {
    render(
      <DeleteCategoryDialog
        category={node("old-cat", { isActive: false })}
        guard={guard}
        openedBy="test"
        onClose={() => {}}
      />,
    );
    fireEvent.click(await waitFor(() => screen.getByTestId("category-delete-submit")));
    await waitFor(() => expect(refusalOf("category-delete-slug")).not.toBeNull());
    expect(screen.queryByTestId("category-dialog-error")).toBeNull();
    fireEvent.change(screen.getByTestId("category-delete-slug"), { target: { value: "nope" } });
    fireEvent.click(screen.getByTestId("category-delete-submit"));
    await waitFor(() =>
      expect(screen.getByTestId("category-dialog-error")).toHaveTextContent(
        "admin.categories.delete.mismatch",
      ),
    );
    expect(refusalOf("category-delete-slug")).toBeNull();
    expect(remove).not.toHaveBeenCalled();
  });

  it("KFC-6 a blank retire target, pointer parent or path parent is refused at its field; nothing is sent", async () => {
    const a = node("cat-a", { listingCount: 3 });
    const { unmount } = render(
      <RetireCategoryDialog
        category={a}
        targets={[a, node("cat-b")]}
        guard={guard}
        openedBy="test"
        onClose={() => {}}
      />,
    );
    fireEvent.click(await waitFor(() => screen.getByTestId("category-retire-submit")));
    await waitFor(() => expect(refusalOf("category-retire-target")).not.toBeNull());
    unmount();

    const second = render(
      <AddPointerDialog
        category={a}
        parents={[node("cat-b")]}
        guard={guard}
        openedBy="test"
        onClose={() => {}}
      />,
    );
    fireEvent.click(await waitFor(() => screen.getByTestId("category-pointer-submit")));
    await waitFor(() => expect(refusalOf("category-pointer-parent")).not.toBeNull());
    second.unmount();

    render(
      <CategoryPathsDialog
        category={a}
        parents={[node("cat-b")]}
        guard={guard}
        openedBy="test"
        onClose={() => {}}
      />,
    );
    fireEvent.click(await waitFor(() => screen.getByTestId("category-paths-add-submit")));
    await waitFor(() => expect(refusalOf("category-paths-add")).not.toBeNull());
    expect(screen.queryByTestId("category-dialog-error")).toBeNull();
    expect(retire).not.toHaveBeenCalled();
    expect(addPointer).not.toHaveBeenCalled();
  });
});

/** Chooses a scope in the one control, as a person does. */
async function chooseScope(id: string, mode: string, ...codes: string[]) {
  fireEvent.change(await waitFor(() => screen.getByTestId(`${id}-mode`)), {
    target: { value: mode },
  });
  if (codes.length === 0) return;
  fireEvent.click(screen.getByTestId(`${id}-codes`));
  for (const code of codes) fireEvent.click(screen.getByTestId(`${id}-codes-${code}`));
}

it("KFC-7 a new category's countries are sent after it, as the one scope", async () => {
  mountEditor(null);
  fireEvent.change(await waitFor(() => screen.getByTestId("category-create-name")), {
    target: { value: "Scratch category" },
  });
  await chooseScope("category-create-markets", "except", "AA");
  fireEvent.click(screen.getByTestId("category-create-submit"));
  await waitFor(() =>
    expect(markets).toHaveBeenCalledWith({
      id: "new-id",
      markets: { mode: "except", codes: ["AA"] },
    }),
  );
});
it("KFC-7b the create form draws Countries and Position only for the doors they chain (INC-1310)", async () => {
  const draw = (mayScope: boolean, mayPlace: boolean) =>
    render(
      <CategoryEditorDialog
        mode="create"
        category={null}
        parents={[]}
        guard={guard}
        mayScope={mayScope}
        mayPlace={mayPlace}
        openedBy="test"
        onClose={() => {}}
      />,
    );
  const first = draw(false, false);
  await waitFor(() => screen.getByTestId("category-create-name"));
  expect(screen.queryByTestId("category-create-markets")).toBeNull();
  expect(screen.queryByTestId("category-create-position")).toBeNull();
  first.unmount();
  draw(true, true);
  await waitFor(() => screen.getByTestId("category-create-name"));
  expect(screen.getByTestId("category-create-markets")).toBeTruthy();
  expect(screen.getByTestId("category-create-position")).toBeTruthy();
});
/** The countries dialog over one stored scope. */
function mountCountries(stored: CategoryNode["markets"]) {
  render(
    <CategoryCountriesDialog
      category={node("cat-a", { markets: stored })}
      guard={guard}
      openedBy="test"
      onClose={() => {}}
    />,
  );
}

it("KFC-8 the countries dialog opens on the stored scope and sends the whole of the new one", async () => {
  mountCountries({ mode: "except", codes: ["AA"] });
  expect(await waitFor(() => screen.getByTestId("category-markets-mode"))).toHaveValue("except");
  fireEvent.click(screen.getByTestId("category-markets-codes"));
  expect(screen.getByTestId("category-markets-codes-AA")).toHaveAttribute("aria-selected", "true");
  fireEvent.click(screen.getByTestId("category-markets-codes-BB"));
  fireEvent.click(screen.getByTestId("category-exclusions-submit"));
  await waitFor(() =>
    expect(markets).toHaveBeenCalledWith({
      id: "cat-a",
      markets: { mode: "except", codes: ["AA", "BB"] },
    }),
  );
});

it("KFC-9 a category kept for one country can also be listed in another, and opened to all again", async () => {
  mountCountries({ mode: "every" });
  await chooseScope("category-markets", "only", "AA");
  fireEvent.click(screen.getByTestId("category-markets-also"));
  expect(screen.queryByTestId("category-markets-also-AA")).toBeNull();
  fireEvent.click(screen.getByTestId("category-markets-also-BB"));
  fireEvent.click(screen.getByTestId("category-exclusions-submit"));
  await waitFor(() =>
    expect(markets).toHaveBeenLastCalledWith({
      id: "cat-a",
      markets: { mode: "only", codes: ["AA"], also: ["BB"] },
    }),
  );
  await chooseScope("category-markets", "every");
  fireEvent.click(screen.getByTestId("category-exclusions-submit"));
  await waitFor(() =>
    expect(markets).toHaveBeenLastCalledWith({ id: "cat-a", markets: { mode: "every" } }),
  );
});

it("KFC-10 a choice between countries that names none is refused under the list; nothing is sent", async () => {
  mountCountries({ mode: "every" });
  await chooseScope("category-markets", "only");
  fireEvent.click(screen.getByTestId("category-exclusions-submit"));
  await waitFor(() => expect(refusalOf("category-markets-codes")).not.toBeNull());
  expect(refusalOf("category-markets-codes")?.textContent).toBe("post.refusal.required");
  expect(markets).not.toHaveBeenCalled();
});

it("KFC-11 a scope the door refuses is said in the countries' own words, not the window's", async () => {
  markets.mockRejectedValueOnce(new Error("badValue:market_scope"));
  mountCountries({ mode: "except", codes: ["AA"] });
  fireEvent.click(await waitFor(() => screen.getByTestId("category-exclusions-submit")));
  await waitFor(() =>
    expect(screen.getByTestId("category-dialog-error")).toHaveTextContent(
      "admin.markets.error.refused",
    ),
  );
});

// The existing choice assertions run after the intent-fetched module has arrived.
beforeEach(async () => {
  await loadSelectList();
});

it("AIOFF-2 the icon suggestion switched off says its own words under the icon field (INC-1373) uf:A18.16", async () => {
  suggest.mockRejectedValueOnce(new Error("featureOff"));
  mountEditor(null);
  const name = await waitFor(() => screen.getByTestId("category-create-name"));
  fireEvent.change(name, { target: { value: "Cars" } });
  fireEvent.blur(name);
  await waitFor(() => expect(suggest).toHaveBeenCalledTimes(1), { timeout: 2000 });
  await waitFor(() =>
    expect(refusalOf("category-create-icon")?.textContent).toBe(
      "admin.categories.error.iconFeatureOff",
    ),
  );
});
