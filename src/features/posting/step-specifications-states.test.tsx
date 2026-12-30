import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { beforeEach, expect, it, vi } from "vitest";
import { failureReasonOf } from "@/test/failure-reason";
import { en } from "@/i18n/locales/en";
import { am } from "@/i18n/locales/am";
import { ownValue } from "@/lib/own-key";
import type { AttrDef } from "./posting-service";
import type { AttrOption } from "./attribute-options";
import { i18nStandIn } from "@/test/i18n-stand-in";

const state = vi.hoisted(() => ({
  amharic: false,
  read: vi.fn(),
  options: {} as Record<string, AttrOption[]>,
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn(
      (key: string) => ownValue(state.amharic ? am : en, key),
      state.amharic ? "am" : "en",
    ),
    language: state.amharic ? "am" : "en",
    entities: { map: {}, lang: state.amharic ? "am" : "en" },
  }),
}));
vi.mock("@/i18n/entity", async (original) => ({
  ...(await original<typeof import("@/i18n/entity")>()),
  entityName: (_kind: string, row: { nameEn: string }) => row.nameEn,
}));
vi.mock("./catalog-scope", () => ({ useCatalogScope: () => ({ market: null }) }));
vi.mock("./posting-service", () => ({ readPostingSchemaAnswer: state.read }));
vi.mock("./attribute-options", async (original) => ({
  ...(await original<typeof import("./attribute-options")>()),
  loadAttributeOptions: async (id: string) => ({
    ok: true,
    options: ownValue(state.options, id) ?? [],
  }),
}));
import { StepSpecifications } from "./step-specifications";
// Definition fixture copied from step-specifications-last-answer.test.tsx.
function definition(attrKey: string, attrType: string): AttrDef {
  return {
    attributeId: attrKey,
    attrKey,
    attrType,
    nameEn: attrKey,
    nameAm: null,
    helpTextEn: null,
    helpTextAm: null,
    isRequired: false,
    isFilterable: false,
    unit: null,
    minBound: null,
    maxBound: null,
    decimals: null,
    format: null,
    preset: null,
    maxLength: null,
    optionCount: attrType === "single_select" ? 2 : 0,
    allowOther: false,
    allowedOptions: null,
    defaultValue: null,
    visibleWhen: null,
    cardRank: null,
    factRank: null,
  };
}
function option(
  value: string,
  parent: string | null = null,
  facts: Record<string, unknown> | null = null,
): AttrOption {
  return {
    value,
    labelEn: value,
    labelAm: null,
    parent,
    facts,
    allowed: null,
    bounds: null,
    swatch: null,
  };
}
function schema(definitions: AttrDef[]) {
  state.read.mockResolvedValue({
    schema: { attributes: definitions, category: null, plan: null },
    rateLimited: false,
  });
}
beforeEach(() => {
  state.amharic = false;
  state.read.mockReset();
  state.options = {};
});
it("UFW-12 specifications without a category ask for one uf:S7s3.1", () => {
  render(<StepSpecifications categoryId={null} values={{}} refusals={[]} onChange={vi.fn()} />);
  expect(screen.getByText(en["post.specs.needCategory"])).toBeVisible();
});
it("UFW-13 a failed schema and a rate refusal say so with Retry uf:S7s3.2", async () => {
  state.read.mockResolvedValueOnce({ schema: null, rateLimited: false }).mockResolvedValueOnce({
    schema: { attributes: [], category: null, plan: null },
    rateLimited: false,
  });
  render(
    <StepSpecifications
      categoryId="uf-schema-failed"
      values={{}}
      refusals={[]}
      onChange={vi.fn()}
    />,
  );
  expect(await screen.findByTestId("post-specs-error")).toHaveTextContent(
    en["post.specs.loadFailed"],
  );
  fireEvent.click(await screen.findByRole("button", { name: en["common.retry"] }));
  expect(await screen.findByTestId("post-specs-none")).toHaveTextContent(en["post.specs.none"]);
  expect(state.read).toHaveBeenCalledTimes(2);
  cleanup();
  state.read.mockResolvedValueOnce({ schema: null, rateLimited: true });
  render(
    <StepSpecifications categoryId="uf-schema-rate" values={{}} refusals={[]} onChange={vi.fn()} />,
  );
  expect(await screen.findByTestId("post-specs-error")).toHaveTextContent(
    en["failure.rateLimitedSoon"],
  );
  expect(await failureReasonOf(screen.getByTestId("post-specs-error"))).toBe("rateLimited");
});
it("UFW-14 dependent choices say choose the parent first and none for that parent uf:S7s3.9", async () => {
  schema([definition("make", "single_select"), definition("model", "single_select")]);
  state.options = {
    make: [option("maker1"), option("maker2")],
    model: [option("model1", "maker1")],
  };
  const view = render(
    <StepSpecifications categoryId="uf-dependent" values={{}} refusals={[]} onChange={vi.fn()} />,
  );
  expect(await screen.findByTestId("post-attr-parent-first")).toHaveTextContent(
    en["post.specs.parentFirst"].replace("{parent}", "make"),
  );
  view.rerender(
    <StepSpecifications
      categoryId="uf-dependent"
      values={{ make: "maker2" }}
      refusals={[]}
      onChange={vi.fn()}
    />,
  );
  expect(await screen.findByTestId("post-attr-no-options")).toHaveTextContent(
    en["post.specs.noneForParent"],
  );
});
it("UFW-15 the model fills a detail and Use model value restores the offered answer uf:S7s3.10", async () => {
  schema([definition("model", "single_select"), definition("detail", "text")]);
  state.options = {
    model: [option("m1", null, { detail: "one" }), option("m2", null, { detail: "two" })],
  };
  function Form() {
    const [values, setValues] = useState<Record<string, unknown>>({});
    return (
      <StepSpecifications
        categoryId="uf-model"
        values={values}
        refusals={[]}
        onChange={setValues}
      />
    );
  }
  render(<Form />);
  const model = await screen.findByRole("combobox", { name: (label) => label.startsWith("model") });
  fireEvent.focus(model);
  await waitFor(() => expect(model.querySelector('option[value="m1"]')).not.toBeNull());
  fireEvent.change(model, { target: { value: "m1" } });
  const detail = screen.getByRole("textbox", { name: (label) => label.startsWith("detail") });
  await waitFor(() => expect(detail).toHaveValue("one"));
  expect(screen.getByTestId("post-attr-from-model")).toHaveTextContent(en["post.specs.fromModel"]);
  fireEvent.change(detail, { target: { value: "seller answer" } });
  expect(screen.getByTestId("post-attr-model-differs")).toHaveTextContent(
    en["post.specs.modelDiffers"],
  );
  fireEvent.click(screen.getByRole("button", { name: en["post.specs.useModelValue"] }));
  expect(detail).toHaveValue("one");
});
it("UFW-16 More opens and closes the stored field help uf:S7s3.12", async () => {
  schema([{ ...definition("detail", "text"), helpTextEn: "First sentence. Second sentence." }]);
  render(<StepSpecifications categoryId="uf-help" values={{}} refusals={[]} onChange={vi.fn()} />);
  expect(await screen.findByText("First sentence.")).toBeVisible();
  const more = screen.getByRole("button", { name: en["post.specs.helpMore"] });
  expect(screen.queryByTestId("post-attr-help-rest")).not.toBeInTheDocument();
  fireEvent.click(more);
  expect(screen.getByTestId("post-attr-help-rest")).toHaveTextContent("Second sentence.");
  expect(more).toHaveAttribute("aria-expanded", "true");
  fireEvent.click(more);
  expect(screen.queryByTestId("post-attr-help-rest")).not.toBeInTheDocument();
});
it("UFW-17 the specifications screen uses Amharic catalogue words uf:S7s3.16", async () => {
  state.amharic = true;
  schema([]);
  await act(async () => {
    render(
      <StepSpecifications categoryId="uf-spec-am" values={{}} refusals={[]} onChange={vi.fn()} />,
    );
  });
  expect(screen.getByTestId("post-specs-none")).toHaveTextContent(am["post.specs.none"]);
  if (am["post.specs.none"] !== en["post.specs.none"])
    expect(screen.queryByText(en["post.specs.none"])).not.toBeInTheDocument();
});

const reports = vi.hoisted(() => ({ report: vi.fn() }));
vi.mock("@/lib/error-report", () => ({ reportBrowserFailure: reports.report }));

it("NRP-10 the details step's notice reports a schema read's server failure once, and neither a network failure nor a rate refusal (LS2)", async () => {
  const { loadFailureReader } = await import("@/components/shell/failure-reason");
  const { readFailed } = await import("@/lib/reader-failure");
  await loadFailureReader();
  reports.report.mockClear();
  const server = readFailed("posting schema: an answer that does not parse");
  state.read.mockResolvedValueOnce({ schema: null, rateLimited: false, failure: server });
  render(
    <StepSpecifications categoryId="nrp-server" values={{}} refusals={[]} onChange={vi.fn()} />,
  );
  expect(await screen.findByTestId("post-specs-error")).toBeVisible();
  await waitFor(() => expect(reports.report).toHaveBeenCalledTimes(1));
  expect(reports.report.mock.calls[0]?.[0]).toMatchObject({ kind: "notice", error: server });
  cleanup();
  for (const read of [
    { schema: null, rateLimited: false, failure: readFailed(new TypeError("Failed to fetch")) },
    { schema: null, rateLimited: true },
  ]) {
    reports.report.mockClear();
    state.read.mockResolvedValueOnce(read);
    render(
      <StepSpecifications categoryId="nrp-quiet" values={{}} refusals={[]} onChange={vi.fn()} />,
    );
    expect(await screen.findByTestId("post-specs-error")).toBeVisible();
    await loadFailureReader();
    expect(reports.report).not.toHaveBeenCalled();
    cleanup();
  }
});
it("SEB-7 the answers box's move focuses the first answer's control; a refusal still focuses its own", async () => {
  const { focusField, focusFirstRefusal } = await import("./field-refusals");
  schema([definition("seb-first", "text"), definition("seb-second", "text")]);
  render(
    <StepSpecifications categoryId="seb-answers" values={{}} refusals={[]} onChange={vi.fn()} />,
  );
  const controls = await screen.findAllByTestId("post-attr-control");
  focusField("box:answers");
  expect(document.activeElement).toBe(controls[0]);
  expect(controls[0]).toHaveAttribute("id", "post-attr-seb-first");
  focusFirstRefusal([{ field: "seb-second", reason: "required" }], 3, ["seb-second"]);
  expect(document.activeElement).toBe(controls[1]);
});
