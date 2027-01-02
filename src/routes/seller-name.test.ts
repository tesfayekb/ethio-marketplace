import { isNotFound, isRedirect } from "@tanstack/react-router";
import { expect, it, vi } from "vitest";

const sellerExists = vi.fn();
vi.mock("@/server/seller-page", () => ({
  sellerExists: (...args: unknown[]) => sellerExists(...args),
}));

// The server function is its handler: the loader's own reading of the answer is what is judged.
vi.mock("@tanstack/react-start", async (original) => ({
  ...(await original<typeof import("@tanstack/react-start")>()),
  createServerFn: () => ({ validator: () => ({ handler: (run: unknown) => run }) }),
}));

type Loader = (ctx: { params: { name: string } }) => Promise<unknown>;
async function load(name: string): Promise<unknown> {
  const { Route } = (await import("./$name")) as { Route: { options: unknown } };
  const loader = (Route.options as { loader: Loader }).loader;
  try {
    return await loader({ params: { name } });
  } catch (thrown) {
    return thrown;
  }
}

it.each(["a/b", "a\\b", "a%2Fb", "A%2fb", "a%5Cb", "Abc%2F", "%E0%A4%A"])(
  "SNAME-1 a name holding a path separator, or an escape that does not decode, is not found before any redirect (%s, INC-1117)",
  async (name) => {
    sellerExists.mockClear();
    const answer = await load(name);
    expect(isNotFound(answer)).toBe(true);
    expect(sellerExists).not.toHaveBeenCalled();
  },
);

it("SNAME-2 an upper-case name still moves (301) to its lower-cased address on this site", async () => {
  const answer = await load("Scratch_Seller");
  expect(isRedirect(answer)).toBe(true);
  const redirect = answer as { options: { href?: string; statusCode?: number } };
  expect(redirect.options.href).toBe("/scratch_seller");
  expect(redirect.options.statusCode).toBe(301);
});

it("SFD-4 an answer that is neither yes nor no is a failed read, never 'not found'; a clear no is not found", async () => {
  for (const answered of [[], { crawl: "malformed" }, null, "true"]) {
    sellerExists.mockResolvedValueOnce(answered);
    const thrown = await load("scratch_seller");
    expect(isNotFound(thrown), JSON.stringify(answered)).toBe(false);
    expect(thrown).toBeInstanceOf(Error);
  }
  sellerExists.mockResolvedValueOnce(false);
  expect(isNotFound(await load("scratch_seller"))).toBe(true);
  sellerExists.mockResolvedValueOnce(true);
  expect(await load("scratch_seller")).toEqual({ name: "scratch_seller" });
});
