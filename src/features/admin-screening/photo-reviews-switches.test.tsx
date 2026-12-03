import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import type { GuardFn } from "@/features/auth/mfa/use-step-up";

import { PhotoReviews } from "./photo-reviews";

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
  ListingPhotos: () => null,
}));
const reads = vi.hoisted(() => ({ enabled: [] as boolean[] }));
vi.mock("./use-photo-reviews", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./use-photo-reviews")>()),
  usePhotoReviews: (enabled: boolean) => {
    reads.enabled.push(enabled);
    return {
      data: [
        {
          photoId: "p1",
          label: "unsure",
          code: null,
          evidence: null,
          createdAt: "2026-10-14T09:00:00Z",
          listing: { id: "L1", title: "A used phone", status: "active" },
        },
        {
          photoId: "p2",
          label: "unsure",
          code: null,
          evidence: null,
          createdAt: "2026-10-14T09:05:00Z",
          listing: { id: "L1", title: "A used phone", status: "active" },
        },
      ],
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    };
  },
}));

function mount(props: { mayRead: boolean; mayAllow: boolean }) {
  const guard: GuardFn = async <T,>(action: () => T | Promise<T>): Promise<T> => action();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <PhotoReviews mayRead={props.mayRead} mayAllow={props.mayAllow} guard={guard} />
    </QueryClientProvider>,
  );
}

/**
 * INC-1310 (DEC-507) — the photo reviews section shows by its read door (admin_photo_reviews)
 * and its Allow by its own door (admin_allow_listing_photo); the page hands each switch in.
 */
describe("PhotoReviews switches (INC-1310)", () => {
  beforeEach(() => {
    reads.enabled.length = 0;
  });

  it("PSW-1 the section is drawn with its read door and absent, its read off, without it", () => {
    mount({ mayRead: true, mayAllow: true });
    expect(screen.getByTestId("admin-photo-reviews")).toBeInTheDocument();
    expect(reads.enabled.at(-1)).toBe(true);
    document.body.innerHTML = "";
    reads.enabled.length = 0;
    mount({ mayRead: false, mayAllow: true });
    expect(screen.queryByTestId("admin-photo-reviews")).toBeNull();
    expect(reads.enabled).not.toContain(true);
  });

  it("PSW-2 each row's Allow is drawn with its own door and absent without it, the rows still drawn", () => {
    mount({ mayRead: true, mayAllow: true });
    expect(screen.getAllByRole("button", { name: "admin.listings.photos.allow" })).toHaveLength(2);
    document.body.innerHTML = "";
    mount({ mayRead: true, mayAllow: false });
    expect(screen.getAllByTestId("admin-photo-review")).toHaveLength(2);
    expect(screen.queryByRole("button", { name: "admin.listings.photos.allow" })).toBeNull();
  });
});
