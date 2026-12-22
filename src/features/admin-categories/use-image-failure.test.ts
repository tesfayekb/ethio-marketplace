// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

vi.mock("@/i18n", () => ({
  useI18n: () => ({ ...i18nStandIn(), has: () => false }),
}));

import { CategoryImageError } from "./category-images-service";
import { useImageFailure } from "./use-image-failure";

describe("the picture surface's failure line (F1-4a)", () => {
  it("CIG-2 a door's refusal reads the family's words, a code without words names the step alone", () => {
    const { result } = renderHook(() => useImageFailure());
    const line = (error: unknown) => {
      act(() => result.current.fail(error));
      return result.current.message;
    };
    const stage = (name: string) => ` (admin.categories.image.stageLabel ${name})`;
    expect(line(new CategoryImageError("rateLimited", 0, "persist"))).toBe(
      "admin.error.rateLimited",
    );
    expect(line(new CategoryImageError("permissionDenied", 0, "persist"))).toBe(
      `admin.categories.error.imageFailed${stage("persist")}`,
    );
    expect(line({ message: "acceptNoImage", code: "P0D01", details: "", hint: "" })).toBe(
      "admin.categories.error.acceptNoImage",
    );
    expect(line(new Error("Failed to fetch"))).toBe("admin.categories.error.imageFailed");
  });

  it("CIG-3 a route or storage step never draws its own raw text: a code with words reads them, anything else names the step alone", () => {
    const { result } = renderHook(() => useImageFailure());
    const line = (error: unknown) => {
      act(() => result.current.fail(error));
      return result.current.message;
    };
    const stage = (name: string) => ` (admin.categories.image.stageLabel ${name})`;
    expect(line(new CategoryImageError("rateLimited", 429, "model-call"))).toBe(
      "admin.error.rateLimited",
    );
    for (const [message, step] of [
      ["storage upload failed: x", "upload"],
      ["network error", "model-call"],
      ["route returned no image", "model-call"],
      ["client-timeout", "client-timeout"],
    ] as const) {
      expect([message, line(new CategoryImageError(message, 0, step))]).toEqual([
        message,
        `admin.categories.error.imageFailed${stage(step)}`,
      ]);
    }
  });

  it("CIG-4 INC-1274 an ended sign-in is said as ended, never as a step's failure", () => {
    const { result } = renderHook(() => useImageFailure());
    for (const error of [
      new CategoryImageError("notSignedIn", 401, "auth"),
      new CategoryImageError("notSignedIn", 401, "model-call"),
    ]) {
      act(() => result.current.fail(error));
      expect(result.current.message).toBe("session.expired");
    }
  });

  it("RRD-7 a persist step's code is named by the step alone; a sentence keeps its words", () => {
    const { result } = renderHook(() => useImageFailure());
    const line = (error: unknown) => {
      act(() => result.current.fail(error));
      return result.current.message;
    };
    const stage = " (admin.categories.image.stageLabel persist)";
    expect(line(new CategoryImageError("someCode:a, b", 0, "persist"))).toBe(
      `admin.categories.error.imageFailed${stage}`,
    );
    expect(line(new CategoryImageError("Some sentence: x", 0, "persist"))).toBe(
      `admin.categories.error.imageFailed${stage}: Some sentence: x`,
    );
  });
});

it("AIOFF-3 picture generation switched off says its own words, not the step's general line (INC-1373) uf:A18.17", () => {
  const { result } = renderHook(() => useImageFailure());
  act(() => result.current.fail(new CategoryImageError("featureOff", 409, "switched-off")));
  expect(result.current.message).toBe("admin.categories.error.imageFeatureOff");
});
