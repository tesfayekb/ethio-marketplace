import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

const door = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/i18n", () => ({ useI18n: () => ({ ...i18nStandIn() }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: door.rpc } }));
vi.mock("@/lib/refresh-after-write", () => ({ refreshAfterWrite: vi.fn() }));
vi.mock("./use-translations", () => ({
  useLanguages: () => ({ data: [], isLoading: false, error: null }),
  useSetTranslatorLanguages: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

import { ReaderError } from "@/lib/reader-failure";
import { authKey } from "@/lib/query-keys";
import { TranslatorLanguagesCard } from "./translator-card";

describe("a failed call is the typed failure (INC-1256)", () => {
  it("TFS-9 a failed translator scope read fails its query with a ReaderError carrying the database's message and code", async () => {
    const raw = { message: "permissionDenied", code: "42501", details: "d", hint: "h" };
    door.rpc.mockResolvedValue({ data: null, error: raw });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <TranslatorLanguagesCard userId="scratch-user" guard={async (run) => run()} />
      </QueryClientProvider>,
    );
    const key = authKey("admin", "translator-scope", "scratch-user");
    await waitFor(() => expect(client.getQueryState(key)?.status).toBe("error"));
    const thrown = client.getQueryState(key)?.error;
    expect(thrown).toBeInstanceOf(ReaderError);
    expect(thrown).toMatchObject({
      message: raw.message,
      code: raw.code,
      failure: { code: raw.code },
    });
  });
});

describe("an answer out of shape is a failed read (INC-1436)", () => {
  it("TSR-1 a translator scope answer with no row fails its query with a malformed ReaderError, never 'not eligible'", async () => {
    door.rpc.mockResolvedValue({ data: [], error: null });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <TranslatorLanguagesCard userId="scratch-user-2" guard={async (run) => run()} />
      </QueryClientProvider>,
    );
    const key = authKey("admin", "translator-scope", "scratch-user-2");
    await waitFor(() => expect(client.getQueryState(key)?.status).toBe("error"));
    const thrown = client.getQueryState(key)?.error;
    expect(thrown).toBeInstanceOf(ReaderError);
    expect(thrown).toMatchObject({ failure: { class: "malformed" } });
  });
});
