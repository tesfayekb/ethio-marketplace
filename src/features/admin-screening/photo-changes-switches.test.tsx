import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import type { GuardFn } from "@/features/auth/mfa/use-step-up";

import { PhotoChanges } from "./photo-changes";

vi.mock("@/i18n", () => ({
  useI18n: () => ({
    ...i18nStandIn(),
    language: "en",
    setLanguage: () => {},
    publicLanguages: [],
  }),
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, params, ...rest }: { children: ReactNode; params: { listingId: string } }) => (
    <a href={`/admin/listings/${params.listingId}`} {...rest}>
      {children}
    </a>
  ),
}));
vi.mock("@/features/posting/use-photo-links", () => ({
  usePhotoLinks: () => ({ p1: { thumb: "https://x.example/p1-thumb.webp" } }),
}));
vi.mock("@/features/admin-listings/listing-photos", () => ({
  ListingPhotos: (props: { listingId: string; mayRemove: boolean; testid: string }) => (
    <div
      data-testid={props.testid}
      data-listing={props.listingId}
      data-may-remove={String(props.mayRemove)}
    />
  ),
}));
const reads = vi.hoisted(() => ({
  rows: [
    {
      id: "c1",
      kind: "added",
      photoId: "p1",
      replacedPhotoId: null,
      codes: ["not_relevant"],
      createdAt: "2026-10-14T09:00:00Z",
      listing: { id: "L1", title: "A used phone", status: "active" },
    },
    {
      id: "c2",
      kind: "removed",
      photoId: "p0",
      replacedPhotoId: null,
      codes: [],
      createdAt: "2026-10-14T09:05:00Z",
      listing: { id: "L1", title: "A used phone", status: "active" },
    },
  ],
  review: vi.fn(),
  enabled: [] as boolean[],
  refetch: vi.fn(),
}));
vi.mock("./use-photo-changes", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./use-photo-changes")>()),
  usePhotoChanges: (enabled: boolean) => {
    reads.enabled.push(enabled);
    return {
      data: reads.rows,
      isLoading: false,
      error: null,
      refetch: reads.refetch,
    };
  },
  reviewPhotoChange: (...args: unknown[]) => reads.review(...args),
}));

function mount(props: { mayRead: boolean; mayMark: boolean }) {
  const guard: GuardFn = (run) => Promise.resolve(run());
  render(
    <QueryClientProvider client={new QueryClient()}>
      <PhotoChanges mayRead={props.mayRead} mayMark={props.mayMark} guard={guard} />
    </QueryClientProvider>,
  );
}

/**
 * INC-1310 (DEC-507) — the photo changes section shows by its read door (admin_photo_changes)
 * and Mark reviewed by its own door (admin_review_photo_change); the page hands each switch in.
 */
describe("PhotoChanges switches (INC-1310)", () => {
  beforeEach(() => {
    reads.enabled.length = 0;
  });

  it("PSW-3 the section is drawn with its read door and absent, its read off, without it", () => {
    mount({ mayRead: true, mayMark: true });
    expect(screen.getByTestId("admin-photo-changes")).toBeInTheDocument();
    expect(reads.enabled.at(-1)).toBe(true);
    document.body.innerHTML = "";
    reads.enabled.length = 0;
    mount({ mayRead: false, mayMark: true });
    expect(screen.queryByTestId("admin-photo-changes")).toBeNull();
    expect(reads.enabled).not.toContain(true);
  });

  it("PSW-4 each row's Mark reviewed is drawn with its own door and absent without it, the rows still drawn", () => {
    mount({ mayRead: true, mayMark: true });
    expect(screen.getAllByRole("button", { name: "admin.screening.changes.review" })).toHaveLength(
      2,
    );
    document.body.innerHTML = "";
    mount({ mayRead: true, mayMark: false });
    expect(screen.getAllByTestId("admin-photo-change")).toHaveLength(2);
    expect(screen.queryByRole("button", { name: "admin.screening.changes.review" })).toBeNull();
  });
});
